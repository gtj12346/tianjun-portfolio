import FFT from './vendor/fft.js';
import classifyChord, { TEMPLATES } from './vendor/chord.js';
import { PitchDetector } from './vendor/pitchy.js';

const FRAME = 2048;
const TUNING = [64, 59, 55, 50, 45, 40];
const NOTE_NAMES = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const midiFromHz = frequency => 69 + 12 * Math.log2(frequency / 440);

function resample(samples, rate) {
  const target = Math.min(11025, rate);
  if (target === rate) return {signal: samples, rate};
  const ratio = rate / target;
  const signal = new Float32Array(Math.ceil(samples.length / ratio));
  for (let i = 0; i < signal.length; i++) {
    const from = i * ratio;
    const to = Math.min(samples.length, (i + 1) * ratio);
    let sum = 0;
    for (let j = Math.floor(from); j < to; j++) {
      sum += samples[j] * (Math.min(to, j + 1) - Math.max(from, j));
    }
    signal[i] = sum / (to - from);
  }
  return {signal, rate: target};
}

function frameFeatures(signal, rate, detailed, onProgress) {
  const step = detailed ? 128 : 224;
  const dt = step / rate;
  const n = Math.ceil(signal.length / step);
  const pulse = new Float32Array(n);
  const bassPulse = new Float32Array(n);
  const chroma = new Float32Array(n * 12);
  const loudness = new Float32Array(n);
  const pitch = new Uint8Array(n);
  const clarity = new Float32Array(n);
  const tonality = new Float32Array(n);
  const fft = new FFT(FRAME);
  const hann = Float32Array.from({length: FRAME}, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / FRAME));
  const frame = new Float32Array(FRAME);
  const output = new Float32Array(2 * FRAME);
  const bins = new Float32Array(FRAME / 2);
  const previous = new Float32Array(bins.length);
  const spectrum = new Float32Array(109);
  const detector = PitchDetector.forFloat32Array(1024);
  detector.minVolumeDecibels = -68;
  const pitchInput = new Float32Array(1024);
  const highPassed = new Float32Array(signal.length);
  const alpha = Math.exp(-2 * Math.PI * 120 / rate);
  let low = 0;
  for (let i = 0; i < signal.length; i++) {
    low = alpha * low + (1 - alpha) * signal[i];
    highPassed[i] = signal[i] - low;
  }
  for (let t = 0; t < n; t++) {
    const center = t * step;
    let power = 0;
    for (let i = 0; i < FRAME; i++) {
      const j = center + i - FRAME / 2;
      const value = j < 0 || j >= signal.length ? 0 : signal[j];
      frame[i] = value * hann[i];
      power += frame[i] * frame[i];
    }
    loudness[t] = Math.sqrt(power / FRAME);
    fft.realTransform(output, frame);
    let flux = 0, bassFlux = 0;
    for (let k = 1; k < bins.length; k++) {
      const amplitude = Math.sqrt(output[2*k] ** 2 + output[2*k+1] ** 2);
      bins[k] = amplitude;
      const logAmplitude = Math.log1p(3 * amplitude);
      const change = Math.max(0, logAmplitude - previous[k]);
      flux += change;
      if (k * rate / FRAME < 190) bassFlux += change;
      previous[k] = logAmplitude;
    }
    pulse[t] = flux;
    bassPulse[t] = bassFlux;
    spectrum.fill(0);
    let maxPeak = 0;
    let peakSum = 0;
    for (let k = Math.max(2, Math.floor(52 * FRAME / rate)); k < bins.length - 1; k++) {
      const a = bins[k];
      if (a < 0.016 || a <= bins[k-1] || a < bins[k+1]) continue;
      const left = Math.log(bins[k-1] + 1e-8);
      const mid = Math.log(a);
      const right = Math.log(bins[k+1] + 1e-8);
      const shift = clamp(0.5 * (left-right)/(left - 2*mid + right || -1), -0.5, 0.5);
      const frequency = (k + shift) * rate / FRAME;
      const note = midiFromHz(frequency);
      const index = Math.round(note);
      if (index < 28 || index >= spectrum.length) continue;
      const tuningWeight = 1 - 0.8 * Math.abs(note-index);
      spectrum[index] += a * tuningWeight;
      if (index < 89) {
        peakSum += a;
        maxPeak = Math.max(a, maxPeak);
      }
    }
    for (let j = 28; j < 99; j++) {
      // Discount octave/fifth partials before folding notes into pitch classes.
      const fundamental = Math.max(0, spectrum[j] - 0.73*(spectrum[j-12] || 0)
        - 0.44*(spectrum[j-19] || 0) - 0.2*(spectrum[j-28] || 0));
      const weight = j < 53 ? 1.35 : j < 75 ? 1 : 0.42;
      chroma[t*12 + j%12] += weight * fundamental;
    }
    tonality[t] = maxPeak / Math.max(peakSum, 1e-8);
    if (loudness[t] > 0.0007) {
      const begin = center - 512;
      if (begin >= 0 && begin + 1024 <= signal.length) {
        pitchInput.set(highPassed.subarray(begin, begin + 1024));
      } else {
        pitchInput.fill(0);
        const from = Math.max(0,begin);
        pitchInput.set(highPassed.subarray(from, Math.min(signal.length, begin+1024)), from-begin);
      }
      const [hz, quality] = detector.findPitch(pitchInput, rate);
      if (hz >= 78 && hz < 1340 && quality >= 0.65) {
        const fractional = midiFromHz(hz);
        const note = Math.round(fractional);
        if (note >= 40 && note <= 88 && Math.abs(note - fractional) < 0.46) {
          pitch[t] = note;
          clarity[t] = quality;
        }
      }
    }
    if (t % 70 === 0) onProgress(0.03+0.77*t/n);
  }
  return {chroma, pulse, bassPulse, dt, loudness, pitch, clarity, tonality, n};
}

function normalisedOnsets(values, dt) {
  const prefix = new Float64Array(values.length + 1);
  for (let i = 0; i < values.length; i++) prefix[i+1] = prefix[i] + values[i];
  const width = Math.ceil(0.5 / dt);
  return Float32Array.from(values, (v,i) => {
    const left = Math.max(0,i-width), right = Math.min(values.length,i+width+1);
    const mean = (prefix[right]-prefix[left]) / (right-left);
    return Math.min(6, Math.max(0,(v - mean*0.52) / (mean+0.25)));
  });
}

function estimateTempo(envelope, dt) {
  const maxLag = Math.ceil(60 / (55*dt)) * 3 + 3;
  const corr = new Float64Array(maxLag);
  for (let lag = 1; lag < maxLag && lag < envelope.length; lag++) {
    let cross = 0;
    for (let i = lag; i < envelope.length; i++) cross += envelope[i] * envelope[i-lag];
    corr[lag] = cross / Math.max(1, envelope.length-lag);
  }
  const at = lag => {
    const i = Math.floor(lag), fraction = lag - i;
    return (1-fraction)*(corr[i]||0) + fraction*(corr[i+1]||0);
  };
  let best = 100, bestScore = -Infinity;
  for (let bpm = 56; bpm <= 187; bpm += 0.25) {
    const lag = 60/(bpm*dt);
    const prior = Math.exp(-0.10 * Math.log2(bpm/106) ** 2);
    const score = (at(lag)+0.42*at(2*lag)+0.20*at(3*lag)) * prior;
    if (score > bestScore) { bestScore = score; best = bpm; }
  }
  return bestScore > 0.0001 ? best : 100;
}

function steadyBeats(onset, bass, dt, estimatedBpm) {
  // Fold transients over candidate periods. A pronounced recurring phase is
  // stronger evidence of a steady grid than an isolated syncopated accent.
  const slots = 32;
  let best = null;
  const bpmStep = clamp(12 / (onset.length*dt), 0.045, 0.12);
  for (let bpm = estimatedBpm-1.7; bpm <= estimatedBpm+1.7; bpm += bpmStep) {
    const period = 60 / (bpm*dt);
    const bins = new Float64Array(slots), counts = new Float64Array(slots);
    for (let i = 0; i < onset.length; i++) {
      const position = i/period*slots;
      const lower = Math.floor(position), f = position-lower;
      const energy = 0.8*onset[i]+0.2*bass[i];
      bins[lower%slots] += energy*(1-f);
      bins[(lower+1)%slots] += energy*f;
      counts[lower%slots] += 1-f;
      counts[(lower+1)%slots] += f;
    }
    for (let j=0; j<slots; j++) bins[j] /= counts[j]||1;
    const mean = bins.reduce((a,b)=>a+b,0)/slots;
    for (let j=0; j<slots; j++) {
      const strength = (0.25*bins[(j+slots-1)%slots] + 0.5*bins[j] + 0.25*bins[(j+1)%slots])/(mean+0.01);
      if (!best || strength > best.strength) best = {strength,period,phase:j*period/slots,bpm};
    }
  }
  if (!best || best.strength < 1.55 || onset.length < best.period*9) return null;
  // Preserve both independent tempo estimates when the available recording
  // contains only a few bars: its phase peak is broad and easily displaced.
  const autocorrelationWeight = Math.min(0.58, 14 / (onset.length*dt));
  const bpm = best.bpm*(1-autocorrelationWeight)+estimatedBpm*autocorrelationWeight;
  const period = 60/(bpm*dt);
  const phase = ((best.phase+0.5*onset.length*(1-period/best.period))%period+period)%period;
  const beats = [];
  for (let t = phase; t < onset.length-0.5; t += period) beats.push(Math.round(t));
  return {beats, bpm};
}

function localPeriods(onset, dt, bpm) {
  const stride = Math.round(3 / dt);
  const radius = Math.round(4.5 / dt);
  const anchors = [];
  const globalPeriod = 60/(bpm*dt);
  for (let i=0; i < onset.length+stride; i+=stride) {
    const left = Math.max(0, i-radius), right = Math.min(onset.length, i+radius);
    let period = globalPeriod;
    if (right-left > 5*globalPeriod) {
      let localBpm = estimateTempo(onset.subarray(left, right),dt);
      // Avoid switching metrical level between adjacent windows.
      while (localBpm > bpm*1.42) localBpm /= 2;
      while (localBpm < bpm/1.42) localBpm *= 2;
      period = 60/(localBpm*dt);
    }
    anchors.push(period);
  }
  return {anchors, stride};
}

function beatGrid(features, duration) {
  const {dt, n, chroma, loudness} = features;
  const onset = normalisedOnsets(features.pulse, dt);
  const bass = normalisedOnsets(features.bassPulse, dt);
  let bpm = estimateTempo(onset, dt);
  const lag = 60 / (bpm*dt);
  // Dynamic-programming beat tracker. Flexible inter-beat intervals allow gradual
  // tempo changes in a performance without resetting the song's timeline.
  const score = new Float64Array(n);
  const parent = new Int32Array(n).fill(-1);
  const {anchors, stride} = localPeriods(onset,dt,bpm);
  const proposal = steadyBeats(onset,bass,dt,bpm);
  let steadySupport = 0;
  if (proposal) {
    const period = 60/(proposal.bpm*dt), phase = proposal.beats[0];
    for (let a=0; a<anchors.length; a++) {
      const midpoint = Math.min(n-1,a*stride);
      const left = Math.max(0, Math.round(midpoint-6*period));
      const right = Math.min(n,Math.round(midpoint+6*period));
      let near = 0, all = 0, nearCount = 0;
      for (let j=left; j<right; j++) {
        const energy = 0.8*onset[j]+0.2*bass[j];
        const cycles = (j-phase)/period;
        if (Math.abs(cycles-Math.round(cycles)) < 0.085) { near+=energy; nearCount++; }
        all+=energy;
      }
      const contrast = (near/(nearCount||1))/(all/(right-left)+0.01);
      if (contrast > 1.65 || all/(right-left) < 0.025) {
        steadySupport++;
      }
    }
  }
  const delayCosts = new Map();
  for (let i = 0; i < n; i++) {
    const block = Math.floor(i/stride), mix = i/stride - block;
    const target = Math.round(4*(anchors[block]*(1-mix)+anchors[block+1]*mix))/4;
    if (!delayCosts.has(target)) {
      const delays = [];
      for (let k=Math.ceil(0.74*target); k<=1.34*target; k++) {
        delays.push([k,38*Math.log(k/target)**2]);
      }
      delayCosts.set(target,delays);
    }
    let high = 0;
    for (const [delay,cost] of delayCosts.get(target)) {
      const j = i - delay;
      if (j < 0) break;
      const candidate = 0.97*score[j] - cost;
      if (candidate > high) { high = candidate; parent[i] = j; }
    }
    score[i] = high + 0.15 + 0.8*onset[i] + 0.2*bass[i];
  }
  let last = n-1;
  for (let i = Math.max(0, n-1-Math.round(lag)); i < n; i++) if (score[i] > score[last]) last = i;
  let beats = [];
  for (let i = last; i !== -1; i = parent[i]) beats.push(i);
  beats.reverse();
  // Require the entire performance to support the same tempo. A strong
  // periodic first verse alone must not force the bridge onto a fixed grid.
  const steady = steadySupport >= anchors.length*0.88 ? proposal : null;
  if (steady) {
    beats = steady.beats;
    bpm = steady.bpm;
    // Flux for a downbeat at time zero can peak just before the first sample.
    if (beats.length && beats[0] > lag*0.78) beats.unshift(0);
  }
  const accent = beats.map(frame => {
    const width = Math.max(2,Math.round(lag/2));
    const before = new Float64Array(12), after = new Float64Array(12);
    for (let j = Math.max(0, frame-width); j < Math.min(n,frame+width); j++) {
      const side = j < frame ? before : after;
      for (let pc = 0; pc < 12; pc++) side[pc] += chroma[12*j+pc];
    }
    let change = 0, a = 0, b = 0;
    for (let pc = 0; pc < 12; pc++) {a += before[pc]; b += after[pc];}
    for (let pc = 0; pc < 12; pc++) change += Math.abs(before[pc]/(a || 1) - after[pc]/(b || 1));
    return 2.0*change + 0.40*bass[frame] + 0.15*onset[frame];
  });
  const firstAudible = Math.max(0,loudness.findIndex(x => x > 0.002));
  const firstBeat = Math.max(0, beats.findIndex(i => i >= firstAudible-0.3*lag));
  let meter = 4, phase = firstBeat%4, strength = -Infinity;
  for (const m of [4,3]) {
    const means = Array(m).fill(0), counts = Array(m).fill(0);
    accent.forEach((value, i) => {
      if (i >= firstBeat) { means[i%m] += value; counts[i%m]++; }
    });
    for (let p = 0; p < m; p++) means[p] /= counts[p] || 1;
    const mean = means.reduce((a,b) => a+b,0)/m;
    for (let p = 0; p < m; p++) {
      const preference = (m === 4 ? 0.15 : 0) + (p === firstBeat%m ? 0.14 : 0);
      const salience = (means[p]-mean)/(mean+0.15) + preference;
      if (salience > strength) { strength = salience; meter = m; phase = p; }
    }
  }
  const boundaries = [0];
  for (let i = phase; i < beats.length; i += meter) {
    // Spectral flux starts to rise shortly before a physical note onset.
    const t = beats[i]*dt + 0.035;
    if (t > 0.36*60/bpm && t < duration - 0.32*60/bpm) boundaries.push(t);
  }
  boundaries.push(duration);
  const bars = boundaries.slice(1).map((end,i) => ({start:boundaries[i],end}));
  return {bpm:Math.round(bpm), meter, offset:Math.min(duration, beats[phase] ? beats[phase]*dt + 0.035 : 0), bars};
}

function locateAttack(time, signal, rate) {
  // A centred 1024-sample pitch detector can see the next pluck before its
  // attack. Locate the nearest increase in short-window energy on the PCM.
  const center = Math.round(time*rate);
  const width = Math.max(4,Math.round(rate*0.012));
  const step = Math.max(1,Math.round(0.002*rate));
  let best = time, bestScore = 0.57;
  for (let i=Math.max(0,center-2*width); i<Math.min(signal.length,center+4*width); i+=step) {
    let before = 0, after = 0;
    for (let j=0; j<width; j++) {
      const left = signal[i-j-1] || 0, right = signal[i+j] || 0;
      before += left*left;
      after += right*right;
    }
    const contrast = (after-before)/(after+before+1e-6);
    const score = contrast-0.04*Math.abs(i-center)/width;
    if (score > bestScore) {bestScore=score; best=i/rate;}
  }
  return best;
}

function extractNotes(f, signal, rate) {
  const {pitch, clarity, tonality, loudness, dt, n} = f;
  // Permit a one-frame dropout during a decaying pluck.
  for (let i = 1; i < n-1; i++) {
    if (pitch[i-1] && pitch[i-1] === pitch[i+1] && pitch[i] !== pitch[i-1]) {
      pitch[i] = pitch[i-1];
      clarity[i] = Math.min(clarity[i-1],clarity[i+1]);
    }
  }
  const notes = [];
  for (let i = 0; i < n;) {
    const start = i++;
    while (i < n && pitch[i] === pitch[start]) i++;
    const span = i - start;
    if (!pitch[start] || span*dt < 0.083) continue;
    let confidence = 0, isolation = 0, maximum = 0, late = 0, lateCount = 0;
    for (let t = start; t < i; t++) {
      confidence += clarity[t];
      isolation += tonality[t];
      maximum = Math.max(maximum,loudness[t]);
      if (t-start >= span*0.65) { late += loudness[t]; lateCount++; }
    }
    const q = confidence/span;
    if (q < 0.77 || maximum < 0.0014) continue;
    notes.push({time:locateAttack(Math.max(0,(start-0.25)*dt),signal,rate),end:i*dt,midi:pitch[start],
      confidence:q,isolation:isolation/span,decay:maximum/((late/(lateCount||1)) || maximum)});
  }
  return notes;
}

function fingering(notes, shift) {
  // Pick one playable standard-tuning position for each pitch. The path cost
  // discourages hand leaps across a phrase and mildly favours the lower frets.
  const layers = [];
  for (const note of notes) {
    const choices = [];
    for (let s = 0; s < 6; s++) {
      const fret = note.midi - TUNING[s];
      if (fret < 0 || fret > 24) continue;
      const bias = 0.13*fret;
      const node = {string:s+1, fret, cost:Infinity, parent:null};
      const prev = layers.at(-1);
      if (!prev) node.cost = bias;
      else for (const prior of prev) {
        const movement = (fret && prior.fret) ? Math.abs(fret-prior.fret) : 0.8;
        const cost = prior.cost+bias+0.65*movement+0.45*Math.abs(s+1-prior.string);
        if (cost < node.cost) {node.cost=cost; node.parent=prior;}
      }
      choices.push(node);
    }
    layers.push(choices);
  }
  if (!layers.length) return [];
  let node = layers.at(-1).reduce((best,current) => current.cost < best.cost ? current : best);
  const result = Array(notes.length);
  for (let i = notes.length-1; i >= 0; i--) {
    result[i] = {time:notes[i].time+shift, string:node.string, fret:node.fret};
    node = node.parent;
  }
  return result;
}

function chordName(root, quality) {
  return NOTE_NAMES[root] + (quality === 'min' ? 'm' : '');
}

function beatChord(f, start, end) {
  const first = clamp(Math.ceil(start/f.dt),0,f.n);
  const last = clamp(Math.ceil(end/f.dt),first,f.n);
  if (end-start < 0.24 || last-first < 7) return null;
  const vector = new Float64Array(12);
  for (let t=first; t<last; t++) {
    for (let pc=0; pc<12; pc++) vector[pc]+=f.chroma[12*t+pc];
  }
  const match = classifyChord(vector,{minConfidence:0.80});
  if (match.root < 0) return null;
  const root=match.root, third=(root+(match.quality==='min' ? 3 : 4))%12, fifth=(root+7)%12;
  const tones=[vector[root],vector[third],vector[fifth]];
  const bestSum=tones[0]+tones[1]+tones[2];
  for (const other of TEMPLATES) {
    if (other.root===root && other.quality===match.quality) continue;
    const altThird=(other.root+(other.quality==='min' ? 3 : 4))%12;
    const altSum=vector[other.root]+vector[altThird]+vector[(other.root+7)%12];
    if (altSum > 0.93*bestSum) return null;
  }
  // An isolated note and its harmonics should not imply a triad. Require all
  // three pitch classes, and sustained simultaneous evidence on this beat.
  if (Math.min(...tones) < 0.20*Math.max(...tones)) return null;
  let supported=0;
  for (let t=first; t<last; t++) {
    if (f.loudness[t] < 0.0014) continue;
    const base=12*t, a=f.chroma[base+root], b=f.chroma[base+third], c=f.chroma[base+fifth];
    let total=0;
    for (let pc=0; pc<12; pc++) total+=f.chroma[base+pc];
    if (a+b+c > 0.54*total && Math.min(a,b,c) > 0.14*Math.max(a,b,c)) supported++;
  }
  return supported >= 0.45*(last-first) ? chordName(root, match.quality) : null;
}

function intraBarChanges(bar, shift, f, meter) {
  const span=(bar.end-bar.start)/meter;
  const events=[];
  for (let beat=0; beat<meter; beat++) {
    const time=bar.start+beat*span;
    const chord=beatChord(f,time-shift,time-shift+span);
    if (!chord) return null;
    if (!events.length || chord!==events.at(-1).chord) events.push({time,chord});
  }
  return events.length===2 ? events : null;
}

function describeBar(bar, shift, f, candidates, meter) {
  const from = Math.max(0,bar.start - shift), to = Math.max(from, bar.end-shift);
  const first = clamp(Math.ceil(from/f.dt),0,f.n), last = clamp(Math.ceil(to/f.dt),first,f.n);
  const chroma = new Float64Array(12);
  let rms = 0;
  for (let t = first; t < last; t++) {
    rms += f.loudness[t] ** 2;
    for (let k = 0; k < 12; k++) chroma[k] += f.chroma[t*12+k];
  }
  rms = Math.sqrt(rms/Math.max(1,last-first));
  const raw = classifyChord(chroma, {minConfidence:0.62});
  const chord = raw.root < 0 || rms < 0.0014 ? 'N.C.' : chordName(raw.root,raw.quality);
  const usable = candidates.filter(n => n.confidence > 0.84 && n.isolation > 0.14);
  let covered = 0, certainty = 0, attack = 0;
  for (const n of usable) {
    const span = Math.max(0,Math.min(to,n.end) - Math.max(from,n.time));
    covered += span;
    certainty += span*n.confidence;
    if (n.decay > 1.095) attack++;
  }
  const coverage = covered/(to-from || 1);
  const varied = new Set(usable.map(n => n.midi)).size;
  const clear = usable.length >= 2 && varied >= 2 && coverage > 0.35
    && certainty/covered > 0.88 && attack >= Math.max(1,usable.length*0.30);
  const uncertain = candidates.length > 0 || (rms >= 0.003 && raw.confidence < 0.71);
  const result = {start:bar.start,end:bar.end,chord,notes:clear ? fingering(usable, shift) : [],
    lead:clear ? 'clear' : uncertain ? 'review' : 'none'};
  const changes = intraBarChanges(bar,shift,f,meter);
  if (changes) result.changes = changes;
  return result;
}

export function analyze({samples, sampleRate, range, grid, bars, sampleOffset}, onProgress = () => {}) {
  if (!ArrayBuffer.isView(samples) || !Number.isFinite(sampleRate) || sampleRate <= 0 || !samples.length) {
    throw new Error('音频没有可分析的采样数据');
  }
  const duration = samples.length/sampleRate;
  const start = sampleOffset ?? range?.start ?? 0;
  onProgress(0.01);
  const {signal,rate} = resample(samples,sampleRate);
  const f = frameFeatures(signal,rate,Boolean(range),onProgress);
  onProgress(0.82);
  if (!range && !f.loudness.some(level => level > 0.000003)) {
    throw new Error('录音中没有可识别的声音，请检查文件');
  }
  let timing;
  if (grid && bars?.length) {
    timing = {...grid, bars};
  } else {
    timing = beatGrid(f,duration);
    if (start) {
      timing.offset += start;
      timing.bars = timing.bars.map(b=>({start:b.start+start,end:b.end+start}));
    }
  }
  const candidates = extractNotes(f,signal,rate);
  const selected = timing.bars.filter(b => !range || (b.end > range.start && b.start < range.end));
  // A centred pitch window can move a downbeat attack a few milliseconds
  // early. Assign attacks within one analysis step of a boundary to that bar.
  // A sustained note from the lead-in keeps its original, unselected attack.
  let boundary = 0;
  for (const candidate of candidates) {
    const attack = candidate.time + start;
    while (boundary < selected.length && selected[boundary].start < attack - f.dt) boundary++;
    const nearby = selected[boundary]?.start;
    if (Number.isFinite(nearby) && Math.abs(nearby-attack) <= f.dt && candidate.end+start > nearby) {
      candidate.time = nearby-start;
    }
  }
  let cursor = 0;
  const result = selected.map((bar,i) => {
    const segment = [];
    while (cursor < candidates.length && candidates[cursor].time < bar.end-start) {
      const note = candidates[cursor++];
      if (note.time + 0.0001 >= bar.start-start) segment.push(note);
    }
    if (i%16 === 0) onProgress(0.86+0.13*i/selected.length);
    return describeBar(bar,start,f,segment,timing.meter);
  });
  onProgress(1);
  return {bpm:timing.bpm,meter:timing.meter,offset:timing.offset,duration:range?.end??duration,bars:result};
}

if (typeof self !== 'undefined' && typeof document === 'undefined') {
  self.onmessage = ({data}) => {
    try {
      const result = analyze(data, value => self.postMessage({type:'progress',value}));
      self.postMessage({type:'result',result});
    } catch (error) {
      self.postMessage({type:'error',message:error.message || '音频分析失败'});
    }
  };
}
