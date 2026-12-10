(() => {
  if (document.querySelector('.galaxy-pet')) return;
  const asset = name => new URL(`assets/pet/${name}`, document.currentScript.src).href;
  const portrait = asset('companion.webp'), actions = asset('actions.webp'), coding = asset('coding.webp'), resting = asset('idle.webp'), peeking = asset('peek-frame.webp'), singing = asset('singing.webp');
  const root = document.createElement('aside');
  root.className = 'galaxy-pet';
  root.innerHTML = `<div class="pet-bubble" role="status" aria-live="polite"></div><div class="pet-invite" hidden><p class="pet-invite-text" id="pet-song-question" role="status"></p><div class="pet-song-choices" role="group" aria-labelledby="pet-song-question"><button class="pet-song-yes" type="button"></button><button class="pet-song-no" type="button"></button></div></div><div class="pet-body"><span class="pet-cheers-spark" aria-hidden="true"><svg viewBox="0 0 36 36"><g stroke="#f6cb38" stroke-width="3" stroke-linecap="round"><line x1="18" y1="3" x2="18" y2="10"/><line x1="5" y1="12" x2="11" y2="15"/><line x1="31" y1="12" x2="25" y2="15"/><line x1="8" y1="27" x2="13" y2="23"/><line x1="28" y1="27" x2="23" y2="23"/></g><circle cx="18" cy="18" r="4" fill="#ed4332"/></svg></span><button class="pet-greet" type="button" aria-describedby="pet-help"><span class="pet-actor"><img class="pet-idle" src="${portrait}" alt="" width="100" height="150" draggable="false"><span class="pet-sprite" aria-hidden="true"></span><span class="pet-rest" aria-hidden="true"></span><span class="pet-coding" aria-hidden="true"></span><span class="pet-singing" aria-hidden="true"></span></span></button><button class="pet-hide" type="button"><span aria-hidden="true">×</span></button><div class="pet-song-controls" hidden><button class="pet-song-toggle" type="button"></button><button class="pet-song-stop" type="button"><span aria-hidden="true">×</span></button><span class="pet-song-status" role="status" hidden></span></div></div><button class="pet-peek" type="button" hidden><img src="${portrait}" alt="" width="86" height="129" draggable="false"></button><button class="pet-return" type="button" hidden><img src="${portrait}" alt="" draggable="false"></button><span id="pet-help" class="sr-only"></span>`;
  // Clip only the companion layer, so dragging off-screen never widens the page.
  const stage=document.createElement('div');stage.className='pet-stage';stage.append(root);document.body.append(stage);
  const greet = root.querySelector('.pet-greet'), body = root.querySelector('.pet-body');
  const hide = root.querySelector('.pet-hide'), restore = root.querySelector('.pet-return');
  const peek = root.querySelector('.pet-peek');
  const bubble = root.querySelector('.pet-bubble'), sprite = root.querySelector('.pet-sprite');
  const help = root.querySelector('#pet-help');
  const codingSprite = root.querySelector('.pet-coding');
  const restSprite = root.querySelector('.pet-rest');
  const singingSprite = root.querySelector('.pet-singing');
  const invitation = root.querySelector('.pet-invite'), invitationText = root.querySelector('.pet-invite-text');
  const songYes = root.querySelector('.pet-song-yes'), songNo = root.querySelector('.pet-song-no');
  const songControls = root.querySelector('.pet-song-controls'), songToggle = root.querySelector('.pet-song-toggle');
  const songStop = root.querySelector('.pet-song-stop'), songStatus = root.querySelector('.pet-song-status');
  const song = document.createElement('audio');song.preload='none';song.src=asset('song.mp3');song.hidden=true;root.append(song);
  // Keep the portrait visible until the current activity's artwork is available.
  function artwork(url, show) {
    let pending, retryAfter = 0;
    return {
      ready: false,
      load(priority = 'auto') {
        if (priority === 'low' && performance.now() < retryAfter) return;
        if (!pending) pending = new Promise(resolve => {
          const image = new Image();
          image.fetchPriority = priority;
          image.onload = () => { show(url); this.ready = true; resolve(true); };
          image.onerror = () => {
            pending = null;
            retryAfter = performance.now() + 30000;
            resolve(false);
          };
          image.src = url;
        });
        return pending;
      }
    };
  }
  const background = (element, url) => { element.style.backgroundImage = `url("${url}")`; };
  const actionArt = artwork(actions, url => background(sprite, url));
  const codingArt = artwork(coding, url => background(codingSprite, url));
  const idleArt = artwork(resting, url => { background(restSprite, url); root.classList.add('has-rest'); });
  const singingArt = artwork(singing, url => { background(singingSprite, url); root.classList.add('has-singing'); });
  const peekArt = artwork(peeking, url => { peek.querySelector('img').src = url; });
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const now = () => performance.now();
  const petStarted = now();
  const heroFilm = document.querySelector('#hero-film-video');

  function ambientArtCanLoad() {
    const elapsed = now() - petStarted;
    if (document.readyState !== 'complete' || elapsed < 350) return false;
    if (!heroFilm || reducedMotion.matches || navigator.connection?.saveData || heroFilm.error) return true;
    const bounds = heroFilm.getBoundingClientRect();
    if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) return true;
    // A browser that blocks autoplay should still get the companion after settling.
    if (heroFilm.paused) return elapsed >= 10000;
    if (heroFilm.readyState < 3 || heroFilm.currentTime <= 0) return false;
    const {buffered, currentTime, duration} = heroFilm;
    for (let i = 0; i < buffered.length; i++) {
      const start = buffered.start(i), end = buffered.end(i);
      if (start <= currentTime && (end - currentTime >= 2.5 || (start <= .05 && end >= duration - .05))) return true;
    }
    return false;
  }
  const between = (a,b) => a + Math.random() * (b-a);
  const clamp = (n,a,b) => Math.min(Math.max(n,a),Math.max(a,b));
  const size = () => { const w=parseFloat(getComputedStyle(root).getPropertyValue('--pet-size'));return {w,h:w*1.5+(performing?38:0)}; };
  const viewport = () => ({w:document.documentElement.clientWidth,h:window.innerHeight});
  const floor = () => Math.max(10,viewport().h-size().h-14);
  let tucked = false, inButton = false, x = 0, y = 0, onFloor = true, state = 'idle';
  let hovered = false, focused = false, drag = null, swallowClick = false;
  let frame = 0, actionTimer = 0, bubbleTimer = 0, brainTimer = 0, idleTimer = 0, dragFrame = 0, dockTimer = 0, settleTimer = 0, move = null, bounceTimer = 0;
  let nextWalk = now()+3000;
  const quietDelay=24000;
  let lastPetInteraction=now(), quietMode='', codingStartedAt=0;
  let nextSip = now()+between(7500,12000), idleBeat = 0;
  let cursorGlanceUntil = 0, lastScrollY = window.scrollY, scrollLeanTimer = 0, scrollHopCooldown = 0;
  let visibleMessage = null, contextPending = '', contextAt = 0;
  let lastReaction = -1;
  let invited=false, performing=false, audioPlaying=false, playPending=false, songError=false;
  const inviteDelay=34000;
  let nextInvite=now()+inviteDelay, inviteTimer=0, singingTimer=0, playRequest=0;
  // Each page visit gets one invitation; past visits never suppress it.
  let invitationShown=false;
  try { tucked = localStorage.getItem('galaxy-pet-tucked') === 'true'; } catch {}
  const texts = {
    en:{
      name:'Galaxy companion',greet:'Say hi — click or drag me!',hide:'Tuck the companion away',restore:'Bring the companion back',peek:'Bring me back — click or drag left',
      help:'Click to interact. Drag and toss to move; drag to the right edge to peek out. Arrow keys move the companion; Home returns it to the bottom. Escape closes its speech bubble.',
      drink:'Cheers!\nHere’s to good ideas.',hop:'Boing! Ready to explore?',wave:'Hey there!\nNice seeing you.',summoned:'I’m here!\nLet’s explore together ✌️',photoTwin:'Hey, that’s literally me!\nSame jacket, same drink 🍺',photoCheers:'Cheers from Sydney!\nDon’t be shy 🍺',doubleCheers:'Two Tianjuns,\ndouble the drinks! 🍻',invite:'Wanna hear me sing?',yes:'Sure',no:'No thanks',pause:'Pause',resume:'Play',loading:'Loading…',stop:'End the song',retry:'Try again',audioError:'Couldn’t play this time. Try again?',
      welcome:'Good day, mate!\nHow’s your day going?',journal:'A few thoughts,\nstill taking shape.',usage:'Turns out, curiosity\nuses a lot of tokens.'
    },
    'zh-Hans':{
      name:'Galaxy 小伙伴',greet:'点我互动，也可以拖起丢着玩',hide:'收起小伙伴',restore:'叫小伙伴回来',peek:'点一下或向左拖，把我叫回来',
      help:'点击互动，拖动换位置，拖到右边缘可以探头。方向键移动，Home 键回到底边，Escape 键关闭气泡。',
      drink:'碰个杯，\n好想法慢慢聊。',hop:'嘿咻！到处逛逛～',wave:'哈喽！\n今天也在认真看作品吗？',summoned:'来啦！\n呼叫小高成功 ✌️',photoTwin:'哎，那不是真人版我吗！\n同款穿搭，同款来一杯 🍺',photoCheers:'干杯！别拘着了，\n一起喝一杯 🍺',doubleCheers:'双倍高天骏，\n双倍干杯！🍻',invite:'你想听我唱歌吗？',yes:'可以',no:'不了',pause:'暂停',resume:'继续',loading:'加载中…',stop:'结束演唱',retry:'重试',audioError:'暂时播放不了，点一下重试。',
      welcome:'吃了吗您内？',journal:'一些还在生长的想法，\n慢慢看。',usage:'好奇心，\n原来真的会消耗 Token。'
    },
    'zh-Hant':{
      name:'Galaxy 小夥伴',greet:'點我互動，也可以拖起丟著玩',hide:'收起小夥伴',restore:'叫小夥伴回來',peek:'點一下或向左拖，把我叫回來',
      help:'點擊互動，拖動換位置，拖到右邊緣可以探頭。方向鍵移動，Home 鍵回到底邊，Escape 鍵關閉氣泡。',
      drink:'碰個杯，\n好想法慢慢聊。',hop:'嘿咻！到處逛逛～',wave:'哈囉！\n今天也在認真看作品嗎？',summoned:'來啦！\n呼叫小高成功 ✌️',photoTwin:'欸，那不是真人版我嗎！\n同款穿搭，同款來一杯 🍺',photoCheers:'乾杯！別拘著了，\n一起喝一杯 🍺',doubleCheers:'雙倍高天駿，\n雙倍乾杯！🍻',invite:'你想聽我唱歌嗎？',yes:'可以',no:'不了',pause:'暫停',resume:'繼續',loading:'載入中…',stop:'結束演唱',retry:'重試',audioError:'暫時播放不了，點一下重試。',
      welcome:'食咗飯未呀？',journal:'一些還在生長的想法，\n慢慢看。',usage:'好奇心，\n原來真的會消耗 Token。'
    }
  };
  function setActorTransform(tilt=0, sx=1, sy=1) {
    root.style.setProperty('--pet-tilt', `${tilt.toFixed(2)}deg`);
    root.style.setProperty('--pet-sx', sx.toFixed(3));
    root.style.setProperty('--pet-sy', sy.toFixed(3));
  }
  function triggerBounce() {
    if (reducedMotion.matches) return;
    clearTimeout(bounceTimer);
    root.classList.remove('is-bouncing');
    void root.offsetWidth;
    root.classList.add('is-bouncing');
    bounceTimer = setTimeout(() => root.classList.remove('is-bouncing'), 460);
  }
  const copy = () => texts[document.documentElement.lang] || texts.en;
  function pose(index = -1) {
    root.classList.toggle('has-pose', index >= 0 && actionArt.ready);
    if (index >= 0) sprite.style.backgroundPosition = `${(index%4)*100/3}% ${index>=4?100:0}%`;
  }
  function restPose(index=0) {
    // Register the generated frames to the same center and foot baseline.
    const offsets=[[-9.94,-.16],[-3.87,.03],[4.01,-.16],[8.84,-.16],[-9.67,3.89],[-3.45,3.89],[4.28,3.71],[9.12,3.71]];
    restSprite.style.backgroundPosition=`${index%4*100/3}% ${index>=4?100:0}%`;
    restSprite.style.transform=`translate(${offsets[index][0]}%,${offsets[index][1]}%)`;
    root.dataset.mood=['rest','blink','look-left','look-right','raise','sip','lower','smile'][index];
  }
  function setState(next) {
    clearTimeout(idleTimer);idleTimer=0;
    state = next; root.dataset.state = next; root.dataset.mood='';
    if(next==='idle'){restPose();scheduleIdle();}
  }
  function scheduleIdle(delay=between(1600,2800)) {
    clearTimeout(idleTimer);idleTimer=0;
    if(state!=='idle' || blocked() || reducedMotion.matches || !idleArt.ready)return;
    idleTimer=setTimeout(()=>{
      idleTimer=0;
      if(state!=='idle' || blocked() || drag || reducedMotion.matches)return;
      const index=idleBeat++%2===0?1:(Math.random()<.5?2:3);
      restPose(index);
      idleTimer=setTimeout(()=>{idleTimer=0;if(state==='idle'){restPose();scheduleIdle();}},index===1?150:1050);
    },delay);
  }
  function constrainBubble(panel=bubble) {
    const w = viewport().w, bw = panel.offsetWidth || 220;
    const offset = clamp(x + size().w/2 - bw/2, 10, w-bw-10) - x;
    panel.style.left = `${offset}px`;
    panel.style.setProperty('--tail-x',`${clamp(size().w/2-offset,12,bw-12)}px`);
    root.classList.toggle('bubble-below', y < panel.offsetHeight+48);
  }
  function draw() {
    const view = viewport(), dim = size();
    x = clamp(x,10,view.w-dim.w-10); y = clamp(y,10,view.h-dim.h-10);
    root.style.transform = `translate3d(${x}px,${y}px,0)`;
    root.classList.toggle('controls-below',y<44);
    if (visibleMessage) constrainBubble();
    if(invited)constrainBubble(invitation);
  }
  function silence() { clearTimeout(bubbleTimer); visibleMessage = null; bubble.textContent = ''; root.classList.remove('is-chatting'); }
  function say(key) {
    if (tucked || document.hidden || drag) return;
    clearTimeout(bubbleTimer);
    visibleMessage = key;
    bubble.textContent = copy()[key];
    root.classList.add('is-chatting'); constrainBubble();
    bubbleTimer = setTimeout(silence, 4800);
  }
  function localize() {
    const text = copy(); root.setAttribute('aria-label',text.name);
    for (const [button,key] of [[greet,'greet'],[hide,'hide'],[restore,'restore'],[peek,'peek']]) { button.setAttribute('aria-label',text[key]); button.title = text[key]; }
    help.textContent = text.help;
    invitationText.textContent=text.invite;songYes.textContent=text.yes;songNo.textContent=text.no;
    songStop.setAttribute('aria-label',text.stop);songStop.title=text.stop;updateSongControls();
    if(invited)constrainBubble(invitation);
    if (visibleMessage) { bubble.textContent = text[visibleMessage]; constrainBubble(); }
  }
  function stopMotion() { cancelAnimationFrame(frame); frame = 0; move = null; setActorTransform(0, 1, 1); }
  function idle() { stopMotion(); clearTimeout(actionTimer);clearTimeout(dockTimer); setState(performing?'singing':'idle'); pose(); root.style.setProperty('--facing',1); setActorTransform(0, 1, 1); }
  function blocked() { return tucked || inButton || state==='peek' || state==='docking' || state==='vault' || document.hidden || document.body.classList.contains('is-intro-active') || !!document.querySelector('dialog[open]') || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '') || document.activeElement?.isContentEditable; }
  function engage() {
    lastPetInteraction=now();quietMode='';root.dataset.activity='';
    if(state==='coding')idle();
    nextWalk=Math.max(nextWalk, now()+3800);
  }
  let reactionNumber = 0;
  function react(kind) {
    dismissInvitation();
    if(kind==='hop'){hop(null, true);return;}
    if(kind==='drink' && idleArt.ready) { triggerBounce(); sip(true);return; }
    idle(); setState(kind); triggerBounce(); nextWalk=now()+between(4500,8000);
    const sequence = kind==='wave' ? [[4,360],[-1,140],[4,420],[-1,180]] : kind==='drink' ? [[6,1400],[-1,200]] : [[5,1100],[-1,150]];
    let i=0;
    const step=()=>{
      if (i>=sequence.length) { idle(); return; }
      const [index,duration]=sequence[i++]; pose(index); actionTimer=setTimeout(step,duration);
    };
    const number = ++reactionNumber;
    if (actionArt.ready) step();
    else actionArt.load().then(loaded => {
      if (number !== reactionNumber || state !== kind || tucked || document.hidden) return;
      if (loaded) step(); else idle();
    });
    if(kind==='drink')say('drink');
    else if(kind==='wave')say('wave');
  }
  function sip(manual=false) {
    idle();setState('sip');if(manual)say('drink');
    nextSip=now()+between(14000,24000);nextWalk=Math.max(nextWalk,now()+2800);
    const sequence=reducedMotion.matches?[[7,1600]]:[[4,170],[5,620],[6,240],[4,170],[5,650],[6,230],[7,260]];
    let i=0;
    const step=()=>{
      if(state!=='sip')return;
      if(i>=sequence.length){idle();return;}
      const [index,duration]=sequence[i++];restPose(index);actionTimer=setTimeout(step,duration);
    };
    step();
  }
  function startCoding() {
    if (!codingArt.ready) {
      if (ambientArtCanLoad()) codingArt.load('low');
      return false;
    }
    idle(); setState('coding'); codingStartedAt = now();
    nextWalk=now()+14000;
    const sequence=[0,1,0,3,1,0,2,1];
    let i=0;
    const type=()=>{
      if(state!=='coding')return;
      if(quietMode!=='coding' || blocked() || now()-codingStartedAt>15000){
        quietMode='';root.dataset.activity='';idle();hop();return;
      }
      const index=reducedMotion.matches?0:sequence[i++%sequence.length];
      codingSprite.style.backgroundPosition=`${index%2*100}% ${index>=2?100:0}%`;
      actionTimer=setTimeout(type,reducedMotion.matches?1000:220);
    };
    type(); return true;
  }
  function hop(forcedTarget=null, chat=false) {
    if (blocked() || drag || reducedMotion.matches) return;
    if (!actionArt.ready) actionArt.load();
    stopMotion();
    const max = viewport().w - size().w - 14;
    const delta = forcedTarget !== null ? forcedTarget - x : (Math.random() < 0.35 ? 0 : (Math.random() < 0.5 ? -1 : 1) * between(70, Math.min(190, Math.max(80, max * 0.35))));
    const startX = x;
    const targetX = clamp(startX + delta, 14, max);
    const startY = floor();
    const peak = delta === 0 ? between(42, 58) : between(54, 82);
    const direction = targetX >= startX ? 1 : -1;
    setState('hop');
    root.style.setProperty('--facing', direction);
    if (chat) say('hop');
    const began = now();
    const dur = delta === 0 ? 480 : 580;
    const tick = t => {
      if (state !== 'hop' || blocked() || drag) { idle(); return; }
      const p = Math.min((t - began) / dur, 1);
      if (p < 0.14) {
        const sp = p / 0.14;
        setActorTransform(0, 1 + sp * 0.15, 1 - sp * 0.16);
        x = startX; y = startY;
      } else {
        const jp = (p - 0.14) / 0.86;
        const arc = Math.sin(jp * Math.PI);
        x = startX + (targetX - startX) * (1 - Math.pow(1 - jp, 2));
        y = startY - arc * peak;
        const tilt = Math.sin(jp * Math.PI) * (delta === 0 ? 5 : 11);
        setActorTransform(tilt, 1 - arc * 0.08, 1 + arc * 0.12);
        if (actionArt.ready) pose(jp > 0.15 && jp < 0.82 ? 4 : -1);
      }
      draw();
      if (p >= 1) {
        onFloor = true; x = targetX; y = floor();
        idle(); draw(); triggerBounce();
        nextWalk = now() + between(3600, 6800);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }
  function fallToFloor(initialVx = 0) {
    if (reducedMotion.matches) { onFloor = true; y = floor(); idle(); draw(); return; }
    stopMotion();
    setState('fall');
    let vx = clamp(initialVx * 18, -320, 320);
    let vy = -60;
    let lastT = now();
    const maxW = viewport().w - size().w - 10;
    const tick = t => {
      if (state !== 'fall' || drag) return;
      const dt = Math.min((t - lastT) / 1000, 0.032);
      lastT = t;
      vy += 2200 * dt;
      x = clamp(x + vx * dt, 10, maxW);
      vx *= 0.96;
      y += vy * dt;
      const ground = floor();
      const tilt = clamp(vx * 0.055, -18, 18);
      setActorTransform(tilt, 0.94, 1.07);
      if (actionArt.ready && vy > 120) pose(4);
      if (y >= ground) {
        y = ground; onFloor = true;
        idle(); draw(); triggerBounce();
        if (idleArt.ready) { restPose(7); setTimeout(() => { if (state === 'idle') restPose(0); }, 700); }
        nextWalk = now() + between(3200, 5800);
        return;
      }
      draw();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }
  function walk() {
    if (blocked() || hovered || focused || !onFloor || reducedMotion.matches) return;
    if (!actionArt.ready) {
      if (ambientArtCanLoad()) actionArt.load('auto');
      return;
    }
    const max=viewport().w-size().w-14;
    let target=clamp(x+(Math.random()<.5?-1:1)*between(110,Math.min(380,Math.max(120,max*.62))),14,max);
    if(quietMode==='walking')target=clamp(x<max/2?max-20:20,14,max);
    if (Math.abs(target-x)<65) target=clamp(x+(x<max/2?1:-1)*150,14,max);
    if (Math.abs(target-x)<24) return;
    const direction=target>x?1:-1;
    setState('walk'); root.style.setProperty('--facing',direction);
    const speed = between(76, 98);
    move={start:x,target,began:now(),duration:Math.abs(target-x)/speed*1000};
    const tick=t=>{
      if (state!=='walk' || !move) return;
      if (blocked() || hovered || focused || reducedMotion.matches) { y=floor(); idle(); draw(); nextWalk=now()+2800; return; }
      const elapsed = t - move.began;
      const progress=Math.min(elapsed/move.duration,1);
      const easeP = progress < 0.08 ? progress / 0.08 * 0.08 : progress > 0.92 ? 0.92 + (progress - 0.92) / 0.08 * 0.08 : progress;
      const stepPhase = elapsed / 125 * Math.PI;
      const waddleHop = Math.abs(Math.sin(stepPhase)) * 8.5;
      const waddleTilt = Math.sin(stepPhase) * 5.2;
      x = move.start + (move.target - move.start) * easeP;
      y = floor() - waddleHop;
      setActorTransform(waddleTilt, 1 - waddleHop * 0.005, 1 + waddleHop * 0.006);
      pose(Math.floor(elapsed/135)%4); draw();
      if(progress>=1){
        y = floor(); idle(); draw(); triggerBounce();
        nextWalk = now() + (quietMode==='walking' ? 900 : between(3400, 6600));
        return;
      }
      frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);
  }
  function dismissInvitation() {
    clearTimeout(inviteTimer);inviteTimer=0;
    if(invitation.contains(document.activeElement)){
      if(songYes.matches(':focus-visible') || songNo.matches(':focus-visible'))greet.focus({preventScroll:true});
      else document.activeElement.blur();
    }
    invited=false;invitation.hidden=true;root.classList.remove('is-inviting');
  }
  function inviteToSing() {
    if(invitationShown)return;
    invitationShown=true;
    idle();silence();invited=true;invitation.hidden=false;root.classList.add('is-inviting');
    invitationText.textContent=copy().invite;constrainBubble(invitation);
    // Leave enough time to answer and never dismiss a focused keyboard choice.
    const expire=()=>{
      if(invitation.contains(document.activeElement)){inviteTimer=setTimeout(expire,1000);return;}
      dismissInvitation();
    };
    inviteTimer=setTimeout(expire,6000);
  }
  function updateSongControls() {
    const text=copy(),key=songError?'retry':playPending?'loading':audioPlaying?'pause':'resume';
    songToggle.textContent=text[key];songToggle.setAttribute('aria-label',text[key]);
    songStatus.hidden=!songError;songStatus.textContent=songError?text.audioError:'';
    songControls.hidden=!performing;
  }
  function singingPose(index) {
    singingSprite.style.backgroundPosition=`${index%2*100}% ${index>=2?100:0}%`;
    singingSprite.style.transform=`translateX(${index%2?2.8:-2.8}%)`;
  }
  function animateSinging() {
    clearTimeout(singingTimer);singingTimer=0;
    if(!performing || document.hidden || tucked || state==='peek' || state==='docking')return;
    if(!audioPlaying || reducedMotion.matches){singingPose(0);return;}
    const sequence=[0,1,0,3,2,1,0,3];
    singingPose(sequence[Math.floor(song.currentTime/.22)%sequence.length]);
    singingTimer=setTimeout(animateSinging,110);
  }
  function changePerformance(active) {
    const atEdge=state==='peek' || state==='docking';
    const previous=size();performing=active;root.classList.toggle('is-performing',active);
    const current=size();x+=(previous.w-current.w)/2;y+=previous.h-current.h;
    if(onFloor)y=floor();idle();draw();updateSongControls();
    if(atEdge)finishPeek();
  }
  function endSong() {
    const restoreFocus=songControls.contains(document.activeElement),keyboardFocus=songToggle.matches(':focus-visible') || songStop.matches(':focus-visible');
    ++playRequest;playPending=false;audioPlaying=false;songError=false;
    song.pause();song.currentTime=0;clearTimeout(singingTimer);singingTimer=0;
    if(performing)changePerformance(false);
    if(restoreFocus){if(keyboardFocus)greet.focus({preventScroll:true});else document.activeElement?.blur();}
    engage();nextWalk=now()+7000;nextSip=now()+14000;
  }
  function playbackFailed(request) {
    if(request!==playRequest || !performing)return;
    playPending=false;audioPlaying=false;songError=true;animateSinging();updateSongControls();
  }
  function playSong() {
    const request=++playRequest;playPending=true;songError=false;updateSongControls();
    // Call play directly in the click handler so mobile browsers allow audio.
    try { const result=song.play();if(result?.catch)result.catch(()=>playbackFailed(request)); }
    catch { playbackFailed(request); }
  }
  function startSong() {
    invitationShown=true;dismissInvitation();silence();
    if(!performing){singingArt.load();changePerformance(true);singingPose(0);}
    songToggle.focus({preventScroll:true});playSong();
  }
  function toggleSong() {
    if(playPending || !song.paused){++playRequest;playPending=false;song.pause();audioPlaying=false;animateSinging();updateSongControls();}
    else playSong();
  }
  songYes.addEventListener('click',startSong);
  songNo.addEventListener('click',dismissInvitation);
  songToggle.addEventListener('click',toggleSong);
  songStop.addEventListener('click',endSong);
  song.addEventListener('playing',()=>{if(!performing){song.pause();return;}audioPlaying=true;playPending=false;songError=false;updateSongControls();animateSinging();});
  song.addEventListener('pause',()=>{audioPlaying=false;playPending=false;updateSongControls();animateSinging();});
  song.addEventListener('waiting',()=>{audioPlaying=false;playPending=true;updateSongControls();animateSinging();});
  song.addEventListener('ended',endSong);
  song.addEventListener('error',()=>playbackFailed(playRequest));
  function brain() {
    clearTimeout(brainTimer);
    if (!blocked() && !drag) {
      const t=now();
      if (!idleArt.ready && !reducedMotion.matches && ambientArtCanLoad()) idleArt.load('auto');
      if (!actionArt.ready && !reducedMotion.matches && ambientArtCanLoad()) actionArt.load('auto');
      if(!invitationShown && !performing && !invited && t>=nextInvite && !contextPending && !visibleMessage)inviteToSing();
      if(!quietMode && !performing && !invited && !visibleMessage && !contextPending && t-lastPetInteraction>=quietDelay && (state==='idle' || state==='walk')) {
        quietMode=(!onFloor || reducedMotion.matches || hovered || focused || Math.random()<.45)?'coding':'walking';
        root.dataset.activity=quietMode;idle();nextWalk=t;
      }
      if(state==='idle' && !invited && !performing) {
        if(!idleTimer && t>=cursorGlanceUntil)scheduleIdle();
        if(contextPending && t>=contextAt && !visibleMessage) { say(contextPending); contextPending=''; nextWalk=t+3200; }
        else if(quietMode==='coding')startCoding();
        else if(quietMode==='walking' && t>=nextWalk){nextWalk=t+900;walk();}
        else if(!quietMode && t>=nextWalk && !hovered && !focused && onFloor && !reducedMotion.matches) {
          // Proactively mix brisk South Park waddle-strolls and playful hops!
          if (Math.random() < 0.38) hop();
          else walk();
        }
        else if(!quietMode && t>=nextSip && !visibleMessage && idleArt.ready && !reducedMotion.matches) sip();
      }
    }
    brainTimer=setTimeout(brain,750);
  }
  function renderTucked(focus=false) {
    root.classList.toggle('is-tucked',tucked); body.hidden=tucked;restore.hidden=!tucked;peek.hidden=true;
    // The small recall button stays at a predictable corner.
    if(tucked) root.style.transform='none'; else draw();
    if(focus)(tucked?restore:greet).focus({preventScroll:true});
  }
  const peekSize=()=>({w:viewport().w<=760?66:86,h:viewport().w<=760?99:129});
  function placePeek() {
    const view=viewport(),dim=peekSize();
    x=view.w-dim.w;y=clamp(y,10,view.h-dim.h-10);
    root.style.transform=`translate3d(${x}px,${y}px,0)`;
  }
  function finishPeek() {
    clearTimeout(dockTimer);root.classList.remove('is-settling');
    setState('peek');body.hidden=true;peek.hidden=false;placePeek();
  }
  function dock() {
    peekArt.load();
    dismissInvitation();clearTimeout(singingTimer);singingTimer=0;idle();silence();setState('docking');onFloor=false;peek.hidden=true;
    root.classList.add('is-settling');
    x=viewport().w+12;root.style.transform=`translate3d(${x}px,${y}px,0)`;
    if(reducedMotion.matches)finishPeek();else dockTimer=setTimeout(finishPeek,260);
  }
  function reveal(focus=false) {
    clearTimeout(dockTimer);idle();peek.hidden=true;body.hidden=false;
    x=viewport().w-size().w-18;onFloor=Math.abs(y-floor())<32;if(onFloor)y=floor();
    root.classList.add('is-settling');draw();
    clearTimeout(settleTimer);settleTimer=setTimeout(()=>root.classList.remove('is-settling'),300);
    nextWalk=now()+9000;nextSip=now()+15000;
    animateSinging();if(focus)greet.focus({preventScroll:true});
  }
  peek.addEventListener('click',event=>{if(swallowClick){swallowClick=false;event.preventDefault();return;}reveal(event.detail===0);});
  peek.addEventListener('keydown',event=>{if(event.key==='ArrowLeft' || event.key==='Home'){event.preventDefault();reveal(true);if(event.key==='Home'){onFloor=true;y=floor();draw();}}});
  greet.addEventListener('click',event=>{
    if(swallowClick){swallowClick=false;event.preventDefault();return;}
    if(performing){toggleSong();return;}
    engage();
    let index=Math.floor(Math.random()*4);if(index===lastReaction)index=(index+1)%4;lastReaction=index;
    react(['hop','wave','smile','drink'][index]);
  });
  function beginDrag(event,handle,fromPeek=false) {
    if(!event.isPrimary || event.button!==0 || drag)return;
    const visual=root.getBoundingClientRect();x=visual.left;y=visual.top;
    clearTimeout(dockTimer);clearTimeout(settleTimer);root.classList.remove('is-settling');
    root.style.transform=`translate3d(${x}px,${y}px,0)`;
    stopMotion();clearTimeout(actionTimer);clearTimeout(idleTimer);idleTimer=0;
    // Cache bounds once per gesture; pointer moves do no layout reads.
    drag={id:event.pointerId,handle,fromPeek,dim:size(),view:viewport(),startX:x,startY:y,tx:x,ty:y,px:event.clientX,py:event.clientY,lastX:event.clientX,lastY:event.clientY,vx:0,started:false,wasFloor:onFloor};
    if(state==='walk' || state==='hop' || state==='fall'){setState('idle');pose();}
    handle.setPointerCapture(event.pointerId);
  }
  greet.addEventListener('pointerdown',event=>beginDrag(event,greet));
  peek.addEventListener('pointerdown',event=>beginDrag(event,peek,true));
  function paintDrag() {
    dragFrame=0;if(!drag?.started)return;
    x=drag.tx;y=drag.ty;
    root.style.transform=`translate3d(${x}px,${y}px,0)`;
    setActorTransform(clamp(drag.vx * 1.15, -18, 18), 0.95, 1.06);
    root.classList.toggle('controls-below',y<44);
  }
  root.addEventListener('pointermove',event=>{
    if(!drag){if(event.pointerType==='mouse')engage();return;}
    if(drag.id!==event.pointerId)return;
    const dx=event.clientX-drag.px,dy=event.clientY-drag.py;
    if(!drag.started && Math.hypot(dx,dy)<(event.pointerType==='touch'?6:3))return;
    if(!drag.started){
      drag.started=true;dismissInvitation();silence();setState('drag');pose();restPose(7);root.style.setProperty('--facing',1);body.hidden=false;
      if(drag.fromPeek)drag.tx=drag.px-drag.dim.w/2;
    }
    event.preventDefault();
    const stepX = event.clientX - drag.lastX;
    drag.vx = drag.vx * 0.55 + stepX * 0.45;
    drag.tx=clamp(drag.tx+stepX,10,drag.view.w+drag.dim.w*.25);
    drag.ty=clamp(drag.ty+event.clientY-drag.lastY,10,drag.view.h-drag.dim.h-10);
    drag.lastX=event.clientX;drag.lastY=event.clientY;
    if(!dragFrame)dragFrame=requestAnimationFrame(paintDrag);
  });
  function endDrag(event,cancel=false) {
    if(!drag || (event && drag.id!==event.pointerId))return;
    cancelAnimationFrame(dragFrame);dragFrame=0;paintDrag();
    const ended=drag;drag=null;
    setActorTransform(0, 1, 1);
    if(ended.handle.hasPointerCapture(ended.id))ended.handle.releasePointerCapture(ended.id);
    if(ended.started){
      swallowClick=true;setTimeout(()=>{swallowClick=false;},400);
      if(cancel){x=ended.startX;y=ended.startY;onFloor=ended.wasFloor;if(ended.fromPeek){finishPeek();return;}}
      else if(ended.lastX>=ended.view.w-18 || x+ended.dim.w*.65>=ended.view.w){dock();return;}
      else if (y < floor() - 24 && !performing) {
        peek.hidden=true;body.hidden=false;
        // Secret Easter Egg: drop Mini-Tianjun onto his real Sydney photo for Double Cheers!
        const photoHit = findOverlappingPhoto();
        if (photoHit) toastWithPhoto(photoHit, 'doubleCheers', false);
        fallToFloor(ended.vx);
        return;
      }
      else {onFloor=true;y=floor();}
      peek.hidden=true;body.hidden=false;
      idle();nextWalk=now()+3600;nextSip=now()+between(10000,18000);draw();triggerBounce();animateSinging();
    } else if(!ended.fromPeek) idle();
  }
  root.addEventListener('pointerup',event=>endDrag(event));
  root.addEventListener('pointercancel',event=>endDrag(event,true));
  root.addEventListener('lostpointercapture',event=>{if(drag)endDrag(event,true);});
  root.addEventListener('dragstart',event=>event.preventDefault());
  greet.addEventListener('keydown',event=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(event.key))return;
    event.preventDefault();idle();
    const step=event.shiftKey?40:12;
    if(event.key==='Home'){onFloor=true;x=viewport().w-size().w-18;y=floor();}
    else {x+=event.key==='ArrowLeft'?-step:event.key==='ArrowRight'?step:0;y+=event.key==='ArrowUp'?-step:event.key==='ArrowDown'?step:0;draw();onFloor=Math.abs(y-floor())<24;if(onFloor)y=floor();}
    nextWalk=now()+8000;nextSip=now()+between(12000,22000);draw();
  });
  root.addEventListener('pointerdown',engage);
  root.addEventListener('pointerup',engage);
  root.addEventListener('keydown',engage);
  root.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse'){engage();hovered=true;if(state==='walk'){y=floor();idle();draw();nextWalk=now()+2800;}if(state==='idle'&&idleArt.ready){restPose(7);triggerBounce();}}});
  root.addEventListener('pointerleave',()=>{hovered=false;if(state==='idle'){setActorTransform(0,1,1);if(idleArt.ready)restPose(0);}nextWalk=now()+2200;});
  // Real-time cursor glance & gentle body lean so he watches you explore the page
  window.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reducedMotion.matches || drag || blocked() || state !== 'idle' || hovered) return;
    const dim = size();
    const cx = x + dim.w * 0.5;
    const cy = y + dim.h * 0.45;
    const dx = event.clientX - cx;
    const dy = event.clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist < 560) {
      cursorGlanceUntil = now() + 900;
      const lean = clamp(dx / 120, -4.5, 4.5);
      setActorTransform(lean, 1, 1);
      if (idleArt.ready) {
        if (dx < -45) restPose(2);
        else if (dx > 45) restPose(3);
        else restPose(0);
      }
    } else if (now() > cursorGlanceUntil) {
      setActorTransform(0, 1, 1);
    }
  }, { passive: true });
  // Scroll-reactive companion: subtle inertial lean + occasional excited bounce
  window.addEventListener('scroll', () => {
    const sy = window.scrollY;
    const delta = sy - lastScrollY;
    lastScrollY = sy;
    if (reducedMotion.matches || drag || blocked() || state !== 'idle' || Math.abs(delta) < 12) return;
    const lean = clamp(delta * 0.08, -6.5, 6.5);
    setActorTransform(lean, 0.98, 1.03);
    clearTimeout(scrollLeanTimer);
    scrollLeanTimer = setTimeout(() => {
      if (state === 'idle' && !drag) setActorTransform(0, 1, 1);
    }, 180);
    if (Math.abs(delta) > 95 && now() > scrollHopCooldown && onFloor) {
      scrollHopCooldown = now() + 6500;
      triggerBounce();
    }
  }, { passive: true });
  root.addEventListener('focusin',()=>{engage();focused=true;if(state==='walk')idle();});
  root.addEventListener('focusout',event=>{if(!root.contains(event.relatedTarget))focused=false;});
  root.addEventListener('keydown',event=>{if(event.key==='Escape'){silence();dismissInvitation();}});
  hide.addEventListener('click',()=>{
    if (window.GalaxyCallButton) { leapToButton(); return; }
    dismissInvitation();endSong();tucked=true;idle();silence();renderTucked(true);try{localStorage.setItem('galaxy-pet-tucked','true');}catch{}
  });
  restore.addEventListener('click',event=>{tucked=false;idle();if(onFloor)y=floor();renderTucked(true);if(event.detail>0){greet.blur();focused=false;}nextWalk=now()+6000;try{localStorage.setItem('galaxy-pet-tucked','false');}catch{}});
  // Mouse clicks should not leave the keyboard-focus pause latched indefinitely.
  greet.addEventListener('pointerup',()=>{if(!greet.matches(':focus-visible')){greet.blur();focused=false;}});
  function resize(){const oldFloor=onFloor;stopMotion();if(state==='walk')idle();if(drag)endDrag(null,true);if(state==='peek' || state==='docking'){finishPeek();return;}if(oldFloor)y=floor();draw();if(tucked)root.style.transform='none';}
  window.addEventListener('pageshow',event=>{
    if(!event.persisted)return;
    // Browser Back/Forward may restore this document without rerunning the script.
    dismissInvitation();invitationShown=false;nextInvite=now()+inviteDelay;
  });
  window.addEventListener('resize',resize);
  window.visualViewport?.addEventListener('resize',resize);
  window.addEventListener('blur',()=>{if(drag)endDrag(null,true);stopMotion();if(state==='walk')idle();hovered=false;});
  document.addEventListener('visibilitychange',()=>{root.classList.toggle('is-paused',document.hidden);if(document.hidden){dismissInvitation();clearTimeout(singingTimer);singingTimer=0;if(drag)endDrag(null,true);stopMotion();clearTimeout(actionTimer);clearTimeout(brainTimer);clearTimeout(idleTimer);clearTimeout(settleTimer);idleTimer=0;silence();if(state==='docking')finishPeek();else if(state!=='peek')idle();}else{nextInvite=now()+inviteDelay;nextWalk=now()+4000;animateSinging();brain();}});
  reducedMotion.addEventListener('change',()=>{animateSinging();if(state==='walk' || state==='sip' || state==='idle')idle();nextWalk=now()+6000;});
  let previousLanguage=document.documentElement.lang;
  new MutationObserver(()=>{
    localize();
    const language=document.documentElement.lang;
    if(language===previousLanguage)return;
    previousLanguage=language;contextPending='welcome';contextAt=now();
    // Language greetings may accompany a performance without restarting audio.
    // Keep an open invitation readable; greet after it closes instead.
    if(!blocked() && !drag && !invited){contextPending='';say('welcome');}
  }).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  // Greet on page entry and language changes; automatic activities stay quiet.
  const path=location.pathname;
  if(path.includes('/blog/'))contextPending='journal';
  else if(path.includes('/ai-usage/'))contextPending='usage';
  else if(!path.includes('/projects/') && document.querySelector('.hero'))contextPending='welcome';
  contextAt=now()+1000;
  // =========================================================================
  // "呼叫小高" TOP-RIGHT BUTTON DOCK & PARABOLIC LEAP OUT / BACK IN
  // =========================================================================
  function setInButton(docked) {
    inButton = docked;
    stage.hidden = docked;
    window.GalaxyCallButton?.setOut(!docked);
    try { sessionStorage.setItem('galaxy-pet-out', docked ? '0' : '1'); } catch {}
  }

  function leapFromButton(onLanded = null) {
    tucked = false;
    try { localStorage.setItem('galaxy-pet-tucked', 'false'); } catch {}
    renderTucked(false);
    actionArt.load();
    idleArt.load();
    setInButton(false);

    const dim = size();
    const view = viewport();
    const endX = clamp(view.w - dim.w - 22, 14, view.w - dim.w - 14);
    const endY = floor();

    if (reducedMotion.matches || !window.GalaxyCallButton?.getAvatarRect) {
      x = endX; y = endY; onFloor = true;
      idle(); draw(); triggerBounce();
      if (onLanded) onLanded(); else say('summoned');
      return;
    }

    const r = window.GalaxyCallButton.getAvatarRect();
    const startX = clamp((r?.left ?? view.w - 60) + (r?.width ?? 40) / 2 - dim.w / 2, 10, view.w - dim.w - 10);
    const startY = Math.max(8, (r?.top ?? 24) + (r?.height ?? 40) / 2 - dim.h * 0.35);

    stopMotion();
    setState('vault');
    root.style.setProperty('--facing', -1);
    const began = now();
    const dur = 580;

    const tick = t => {
      if (state !== 'vault') return;
      const p = Math.min((t - began) / dur, 1);
      const easeT = 1 - Math.pow(1 - p, 3);
      x = startX + (endX - startX) * easeT - Math.sin(p * Math.PI) * 76;
      y = startY + (endY - startY) * (p * p * (3 - 2 * p)) - Math.sin(p * Math.PI) * 58;
      const sc = 0.36 + 0.64 * easeT;
      const tilt = Math.sin(p * Math.PI) * -18;
      root.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      setActorTransform(tilt, sc * (1 - Math.sin(p * Math.PI) * 0.08), sc * (1 + Math.sin(p * Math.PI) * 0.1));
      if (actionArt.ready) pose(p < 0.84 ? 4 : -1);
      if (p >= 1) {
        x = endX; y = endY; onFloor = true;
        idle(); draw(); triggerBounce();
        nextWalk = now() + 3400;
        if (onLanded) onLanded(); else say('summoned');
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }

  function leapToButton() {
    dismissInvitation();
    endSong();
    silence();
    if (reducedMotion.matches || !window.GalaxyCallButton?.getAvatarRect) {
      idle();
      setInButton(true);
      window.GalaxyCallButton?.catchBounce();
      return;
    }

    const dim = size();
    const view = viewport();
    const startX = x;
    const startY = y;
    const r = window.GalaxyCallButton.getAvatarRect();
    const endX = (r?.left ?? view.w - 60) + (r?.width ?? 40) / 2 - dim.w / 2;
    const endY = (r?.top ?? 24) + (r?.height ?? 40) / 2 - dim.h * 0.4;

    stopMotion();
    setState('vault');
    root.style.setProperty('--facing', 1);
    const began = now();
    const dur = 500;

    const tick = t => {
      if (state !== 'vault') return;
      const p = Math.min((t - began) / dur, 1);
      const easeT = p * p * (3 - 2 * p);
      x = startX + (endX - startX) * easeT;
      y = startY + (endY - startY) * easeT - Math.sin(p * Math.PI) * 110;
      const sc = Math.max(0.28, 1 - 0.68 * easeT);
      const tilt = Math.sin(p * Math.PI) * 18;
      root.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      setActorTransform(tilt, sc, sc * 1.08);
      if (actionArt.ready) pose(4);
      if (p >= 1) {
        idle();
        setInButton(true);
        window.GalaxyCallButton?.catchBounce();
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }

  window.GalaxyPetToggle = () => {
    if (inButton || tucked) leapFromButton();
    else leapToButton();
  };

  x=viewport().w-size().w-18;y=floor();setState('idle');draw();localize();renderTucked();
  // Default docked inside "呼叫小高" button until summoned (unless already summoned this session)
  let wasOutThisSession = false;
  try { wasOutThisSession = sessionStorage.getItem('galaxy-pet-out') === '1'; } catch {}
  if (window.GalaxyCallButton) {
    setInButton(!wasOutThisSession);
  }
  brain();

  window.GalaxyPetTarget = () => {
    const dim = size();
    return { x, y, w: dim.w, h: dim.h, tucked: tucked || inButton };
  };
  window.addEventListener('galaxy:hero-song-start', () => {
    if (performing) endSong();
  });
  window.addEventListener('galaxy:intro-start', () => {
    silence();
  });
  window.addEventListener('galaxy:intro-complete', event => {
    if (tucked || inButton) return;
    onFloor = true;
    x = viewport().w - size().w - 18;
    y = floor();
    draw();
    if (!event.detail?.immediate) {
      stage.classList.remove('is-just-landed');
      void stage.offsetWidth;
      stage.classList.add('is-just-landed');
      setTimeout(() => stage.classList.remove('is-just-landed'), 480);
    }
  });

  // =========================================================================
  // PHOTO x MINI-TIANJUN CHEERS LINKAGE (Hero Polaroid + About Sydney Photo)
  // =========================================================================
  let sparkTimer = 0;
  function flashSpark() {
    clearTimeout(sparkTimer);
    root.classList.remove('is-clinking');
    void root.offsetWidth;
    root.classList.add('is-clinking');
    sparkTimer = setTimeout(() => root.classList.remove('is-clinking'), 750);
  }
  function findOverlappingPhoto() {
    const dim = size();
    const cx = x + dim.w * 0.5;
    const cy = y + dim.h * 0.5;
    for (const el of document.querySelectorAll('.sticker-photo, .about-photo')) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && cx >= r.left - 30 && cx <= r.right + 30 && cy >= r.top - 30 && cy <= r.bottom + 30) {
        return el;
      }
    }
    return null;
  }
  function toastWithPhoto(photoEl, msgKey = 'photoCheers', moveNear = true) {
    if (!photoEl) return;
    photoEl.classList.remove('is-toasting');
    void photoEl.offsetWidth;
    photoEl.classList.add('is-toasting');
    setTimeout(() => photoEl.classList.remove('is-toasting'), 680);

    // If user clicks the photo while Mini-Tianjun is inside "呼叫小高", he joyfully leaps OUT to clink glasses!
    if (inButton && window.GalaxyCallButton && msgKey === 'photoCheers') {
      leapFromButton(() => {
        flashSpark();
        if (idleArt.ready) sip(false);
        say(msgKey);
      });
      return;
    }

    if (tucked || inButton || blocked() || performing) return;
    engage();
    flashSpark();
    const r = photoEl.getBoundingClientRect();
    const dim = size();
    if (moveNear && onFloor && !reducedMotion.matches) {
      const idealX = clamp(r.right + 12 < viewport().w - dim.w - 14 ? r.right + 12 : r.left - dim.w - 12, 14, viewport().w - dim.w - 14);
      if (Math.abs(idealX - x) > 40) {
        hop(idealX, false);
        setTimeout(() => {
          if (!blocked() && !drag) {
            if (idleArt.ready) sip(false);
            flashSpark();
            say(msgKey);
          }
        }, 620);
        return;
      }
    }
    triggerBounce();
    if (idleArt.ready) sip(false);
    say(msgKey);
  }

  const photoEls = [...document.querySelectorAll('[data-cheers-photo], .about-photo')];
  photoEls.forEach(el => {
    el.addEventListener('click', () => toastWithPhoto(el, 'photoCheers', true));
    el.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse' || blocked() || drag || state !== 'idle' || reducedMotion.matches) return;
      const r = el.getBoundingClientRect();
      const px = r.left + r.width / 2;
      const dx = px - (x + size().w / 2);
      cursorGlanceUntil = now() + 1200;
      setActorTransform(clamp(dx / 110, -5, 5), 1.03, 1.03);
      if (idleArt.ready) restPose(dx < -25 ? 2 : dx > 25 ? 3 : 7);
    });
  });

  // First time the About Sydney photo scrolls into view, Mini-Tianjun points out his real-life twin!
  const aboutPhotoEl = document.querySelector('.about-photo');
  if (aboutPhotoEl) {
    let spottedTwin = false;
    const twinObserver = new IntersectionObserver(entries => {
      if (spottedTwin) return;
      if (entries[0].isIntersecting && !blocked() && !drag && !performing && !tucked) {
        spottedTwin = true;
        twinObserver.disconnect();
        toastWithPhoto(aboutPhotoEl, 'photoTwin', true);
      }
    }, { threshold: 0.55 });
    twinObserver.observe(aboutPhotoEl);
  }
})();
