const L = window.GalaxyLocale;
const ui = value => L.text(value, language);
let language = "en";
const composition = document.querySelector('.composition');
const compositionStatus = document.querySelector('#composition-status');
let compositionIndex = 0;
composition?.addEventListener('click', () => {
  compositionIndex = (compositionIndex + 1) % 3;
  composition.dataset.remix = String(compositionIndex);
  if(compositionStatus) compositionStatus.textContent = language !== "en" ? ui(`構圖 ${compositionIndex + 1} / 3`) : `Composition ${compositionIndex + 1} of 3`;
});
document.querySelector('#copy-email').addEventListener('click',async()=>{try{await navigator.clipboard.writeText('gaotianjun319@gmail.com');document.querySelector('#copy-status').textContent=language !== 'en' ? ui('電郵地址已複製。') : 'Email copied.';}catch{document.querySelector('#copy-status').textContent=language !== 'en' ? ui('可選取上方電郵地址複製，或點擊開啟郵件應用程式。') : 'Select the email address above to copy it, or click it to open your email app.';}});
const projects=[
 {tab:'Research platform',short:'Research,\nwith attention.',title:'A clearer view of human attention.',category:'PRODUCT OWNER · FEB—JUN 2026',description:'A client-commissioned survey platform connecting experiment setup, A/B testing, and webcam-calibrated attention tracking in one researcher workflow.',stat:'6 languages',statLabel:'One experiment. A wider range of participants.',color:'var(--red)',ink:'var(--ink)',steps:['Design','Calibrate','Understand'],footer:'EXPERIMENTS / ATTENTION / PRIVACY',meta:'Sydney · Product Owner · Client-commissioned, live product',challenge:'Researchers needed a coherent journey from creating an experiment to collecting usable behavioural and attention data.',contribution:['Owned experiment setup, content configuration, A/B assignment, publication, participation, analysis, and export.','Designed random assignment and six-language delivery, with separate preview and live data and clear participation states.','Translated webcam calibration, click, and gaze data into attention-confidence and calibration-quality metrics. Set a no-video-storage privacy boundary.','Coordinated a team of eight across front-end, back-end, and tracking modules, and contributed to the Next.js/React calibration experience.'],outcome:'Defined completion, required-response, and low-quality-session rules so exported data could be used directly in research analysis.',result:'Research-ready data'},
 {tab:'Flash Man',short:'Real tasks.\nIntelligent agents.',title:'From a simple request to a real delivery.',category:'PRODUCT LEAD · MAR—SEP 2025',description:'A Sydney errand product, built from zero. An AI agent translated natural-language orders into coordinated tasks, with clear boundaries for exceptions and human decisions.',stat:'88–92%',statLabel:'On-time rate across approximately 60–100 trial orders.',color:'var(--yellow)',ink:'var(--ink)',steps:['Intent','Tools','Fulfilment'],footer:'AGENTS / ORCHESTRATION / OPERATIONS',meta:'Sydney · Product Lead · Local errand app',challenge:'Everyday errands contain messy details: substitutions, changed addresses, delays, and incomplete instructions. An agent needed to work within real fulfilment rules.',contribution:['Designed an intent parsing, task decomposition, tool calling, and state update workflow for natural-language ordering and dispatch.','Used the order state machine to define context, task boundaries, and execution rules.','Designed exception detection, failure recovery, and duplicate-execution safeguards.','Required manual confirmation for low-confidence, high-risk, and irreversible actions, and iterated using real orders and exception cases.'],outcome:'Approximately 60–100 trial orders achieved an 88–92% on-time rate, 5–8% cancellation rate, and a complaint rate below 4%. These are pilot results.',result:'60–100 trial orders'},
 {tab:'AI + GIS',short:'Less friction.\nBetter journeys.',title:'Making complex maps easier to navigate.',category:'PRODUCT INTERN · JUN—AUG 2025',description:'Product discovery, conversion improvements, and AI use-case research for a GIS platform—connecting user behaviour with decisions the team could act on.',stat:'+15% CTR',statLabel:'CTR +15%, CVR +12% relative to the pre-release period.',color:'var(--blue)',ink:'#fff',steps:['Discover','Prioritize','Validate'],footer:'GIS / PRODUCT DISCOVERY / MEASUREMENT',meta:"Beijing · Product Intern, AI / GIS · Beijing De’an IoT Technology",challenge:'The journey from advertising to a GIS landing page had friction in interaction feedback, performance, information density, and conversion guidance.',contribution:['Benchmarked five competing products, including Google Maps and Amap Open Platform, and created a prioritized product improvement backlog.','Designed improvements to interaction feedback, information architecture, and conversion guidance.','Worked with product, engineering, and business stakeholders through requirements review, implementation, testing, and launch.','Built a KPI framework for CTR, CVR, and bounce rate, and explored GeoAI, spatial analytics, visualization, and decision-support use cases.'],outcome:'After release, CTR rose 15% and CVR 12% relative to the pre-release period; this was a before-and-after comparison, not an A/B test.',result:'+12% conversion rate'},
 {tab:'raizz growth',short:'Create. Publish.\nLearn. Repeat.',title:'Closing the loop between content and growth.',category:'PRODUCT GROWTH INTERN · JUL 2026—PRESENT',description:'AI-assisted content and search-growth work for raizz, a sleep-tech product by axi, from search intent and human review to publishing and diagnosis.',stat:'50 articles',statLabel:'Supported launches or updates, plus 12 website pages.',color:'var(--green)',ink:'var(--ink)',steps:['Create','Review','Publish'],footer:'AI WORKFLOWS / SEARCH / GROWTH',meta:'Shenzhen · Product Growth Intern · axi · Product: raizz',challenge:'Scaling useful content required a dependable workflow connecting research, multi-model generation, human quality review, publishing, and search monitoring.',contribution:['Produced 25 new articles and optimized 16 existing pieces using ChatGPT, Claude, and Gemini alongside human review.','Owned HTML checks, image and alt-text configuration, sitemap updates, and GitHub submissions.','Monitored Google Search Console and helped resolve 12 indexing or web-page issues through diagnosis and iteration.','Evaluated 85+ creators and 34+ websites or media outlets, shortlisting 13 high-fit opportunities for further outreach.'],outcome:'Supported the launch or update of 50 articles and 12 website pages, with a closed-loop process from production to monitoring and improvement.',result:'12 issues resolved'},
 {
   tab: 'Fretline',
   appPath: '/tianjun-portfolio/projects/fretline/app/',
   short: 'One more\nlisten.',
   title: 'Fretline',
   category: 'PERSONAL PROJECT · DEC 2026',
   description: 'A guitar practice app that pairs recordings with tablature. Tap a bar to hear it again and work out the parts that still need a closer listen.',
   stat: '4:44',
   statLabel: 'One Oasis track. A whole evening with the guitar.',
   color: '#f18936',
   ink: 'var(--ink)',
   steps: ['Listen', 'Play', 'Repeat'],
   footer: 'GUITAR / TABLATURE / PLAY ALONG'
 }
];

// The Chinese case summaries follow the original project materials.
const projectsZh = [
  {
    "tab": "實驗與注意力",
    "short": "實驗設計\n注意力分析",
    "title": "社交媒體實驗與注意力分析平臺",
    "category": "Product Owner · 2026.02—06",
    "description": "主導融合 A/B 實驗與瀏覽器端注意力追蹤的研究平臺，覆蓋實驗工作流定義、核心能力設計、部分前端開發與 8 人跨端協作。",
    "stat": "6",
    "statUnit": "種語言",
    "statLabel": "支持 A/B 隨機分組、6 種語言實驗投遞及瀏覽器端眼動追蹤。",
    "steps": [
      "實驗創建",
      "參與者作答",
      "數據分析"
    ],
    "footer": "A/B 實驗 / 注意力追蹤 / 數據質量",
    "meta": "悉尼 · Product Owner · 客戶委託 · 已上線",
    "challenge": "覆蓋研究者從實驗創建、內容配置、A/B 分組與預覽、發佈、參與者作答，到數據分析與導出的完整產品流程。",
    "contribution": [
      "端到端實驗產品設計：定義 Preview 與正式實驗數據隔離、參與狀態及完成校驗等核心產品邏輯。",
      "實驗與注意力能力設計：推動 A/B 隨機分組、6 種語言實驗投遞及瀏覽器端眼動追蹤，將攝像頭校準、點擊與注視數據轉化爲 attention confidence、calibration quality 等質量指標，明確原始視頻不存儲的隱私邊界。",
      "跨團隊推進與開發落地：將實驗配置、互動模擬、注意力追蹤及數據質量等需求拆解爲開發任務，協調 8 人團隊完成前後端及追蹤模塊集成；參與 Next.js / React 前端核心交互開發，包括參與者端 calibration 校準流程。",
      "數據完整性與異常機制：設計實驗 completion 判定、必答項校驗及異常 session 質量標記，識別低質量或未完整參與樣本。"
    ],
    "outcome": "保障導出行爲與注意力數據可直接用於後續研究分析。",
    "result": "客戶委託 · 已上線"
  },
  {
    "tab": "Flash Man 跑腿",
    "short": "Agent 編排\n履約驗證",
    "title": "悉尼同城跑腿 App（Flash Man）",
    "category": "Product Lead · 2025.03—09",
    "description": "從 0–1 設計同城跑腿產品，將 AI Agent 引入訂單理解、任務編排與履約異常處理，構建面向真實服務流程的智能化執行鏈路。",
    "stat": "88–92%",
    "statUnit": "預約準時率",
    "statLabel": "累計完成約 60–100 單試運營。",
    "steps": [
      "意圖解析",
      "任務拆解",
      "狀態更新"
    ],
    "footer": "Agent 工作流 / 異常恢復 / 人工確認",
    "meta": "悉尼 · Product Lead · Flash Man",
    "challenge": "圍繞自然語言下單、派單、缺貨替代、改址及超時等高頻場景，設計面向真實服務流程的 Agent 工作流。",
    "contribution": [
      "Agent 產品設計：設計 Intent Parsing → Task Decomposition → Tool Calling → State Update 工作流，結合訂單狀態機定義上下文、任務邊界與執行規則。",
      "可靠性與安全機制：設計異常識別、失敗恢復、重複執行防護及 Human-in-the-loop 機制，對低置信度、高風險及不可逆操作進行人工確認，保障 Agent 決策與履約規則一致。",
      "業務驗證：結合真實訂單與異常 case，持續迭代 Agent 流程及業務規則。"
    ],
    "outcome": "累計完成約 60–100 單試運營，預約準時率 88%–92%、取消率 5%–8%、客訴率低於 4%。",
    "result": "60–100 單試運營"
  },
  {
    "tab": "AI + GIS",
    "short": "產品優化\n數據驗證",
    "title": "GIS / 智慧城市產品",
    "category": "產品實習生（AI / GIS 方向）· 2025.06—08",
    "description": "參與 GIS / 智慧城市產品智能化規劃及核心轉化鏈路優化，圍繞用戶需求、產品方案、數據分析與上線驗證開展產品工作。",
    "stat": "+15%",
    "statUnit": "CTR",
    "statLabel": "上線前後對比：CTR 相對提升 15%、CVR 相對提升 12%。",
    "steps": [
      "問題定義",
      "方案設計",
      "上線驗證"
    ],
    "footer": "AI + GIS / 轉化鏈路 / 指標監控",
    "meta": "北京 · 產品實習生（AI / GIS 方向）· 北京德安物聯科技有限公司",
    "challenge": "針對 GIS 平臺廣告展示—落地頁轉化鏈路中 CTR 偏低、跳出率偏高等問題，定位廣告交互反饋弱、頁面加載與信息承載冗餘等關鍵流失節點。",
    "contribution": [
      "產品發現與問題定義：調研 Google Maps、高德地圖開放平臺等 5 款競品並拆解用戶路徑，形成產品問題清單與優化優先級。",
      "方案設計與開發落地：設計廣告交互反饋強化、落地頁信息精簡及轉化引導前置等方案，結合業務影響與開發複雜度確定優先級，協同研發及業務團隊推進需求評審、方案實現、測試與上線。",
      "數據驗證與持續迭代：搭建 CTR、CVR、跳出率等核心指標監控體系，結合上線後用戶行爲數據與可用性測試驗證方案效果。",
      "AI + GIS 產品規劃：圍繞 GeoAI、空間數據智能分析、地圖可視化及輔助決策開展用戶場景和競品研究，結合 SuperMap 平臺能力拆解 AI 應用機會與功能鏈路，輸出智能化場景及產品建議。"
    ],
    "outcome": "通過數據驗證與持續迭代，最終上線前後對比：CTR 相對提升 15%、CVR 相對提升 12%。",
    "result": "+12% CVR"
  },
  {
    "tab": "raizz 增長",
    "short": "AI 工作流\n搜索增長",
    "title": "raizz AI 內容與搜索增長",
    "category": "Product Growth Intern · 2026.07—至今",
    "description": "負責 axi 旗下睡眠科技產品 raizz 的 AI 內容工作流、Web 發佈與搜索增長，並參與海外增長渠道及競品生態研究。",
    "stat": "50",
    "statUnit": "篇文章",
    "statLabel": "支持 50 篇文章及 12 個站點頁面上線或更新。",
    "steps": [
      "內容生產",
      "頁面發佈",
      "搜索監控"
    ],
    "footer": "SEO / GEO / AI 內容工作流",
    "meta": "深圳 · Product Growth Intern · raizz（axi 旗下產品）",
    "challenge": "主導搭建並持續迭代 raizz 的 SEO / GEO 內容工作流，覆蓋關鍵詞與搜索意圖研究、多模型內容生成、人工質量評估及 Web 發佈。",
    "contribution": [
      "AI 內容與發佈工作流：使用 ChatGPT / Claude / Gemini 生成內容，進行人工質量評估、HTML 頁面檢查、圖片與 alt text 配置、sitemap 更新及 GitHub 提交；累計完成 25 篇新內容、16 篇存量內容優化。",
      "搜索監控與異常閉環：使用 Google Search Console 跟蹤頁面發現、抓取、索引及 canonical 狀態，結合站內入口、資源路徑、緩存及版本發佈流程定位問題；累計協助處理 12 個索引 / Web 頁面異常。",
      "增長渠道與競品研究：圍繞 Whoop、Hatch、Withings、SleepScore 等品牌開展 Creator、Guest Post 及 PR / Media Research，建立內容相關性、互動表現、合作歷史、網站質量及品牌匹配度等篩選標準。",
      "渠道篩選：累計評估 85+ 位 creators、34+ 個網站及媒體資源，篩選 13 個高匹配對象進入後續 outreach。"
    ],
    "outcome": "支持 50 篇文章及 12 個站點頁面上線或更新，形成內容生產—頁面發佈—搜索監控—問題定位—迭代優化的完整閉環。",
    "result": "12 個索引 / Web 頁面異常"
  },
  {
    tab: '弦錄 Fretline',
    short: '剛才那裡\n再放一次',
    title: '弦錄 Fretline',
    category: '個人項目 · 2026.12',
    description: '把錄音和六線譜放在一起的吉他練習 App。點一小節就能回到那裡，聽清楚了，再拿起琴試一遍。',
    statLabel: '一首 Oasis，夠彈一個晚上。',
    steps: ['聽一遍', '彈一遍', '再來一次'],
    footer: '吉他 / 六線譜 / 跟彈'
  }
];
const fretlineSimplified = {
  tab: '弦录 Fretline',
  short: '刚才那里\n再放一次',
  title: '弦录 Fretline',
  category: '个人项目 · 2026.12',
  description: '把录音和六线谱放在一起的吉他练习 App。点一小节就能回到那里，听清楚了，再拿起琴试一遍。',
  statLabel: '一首 Oasis，够弹一个晚上。',
  steps: ['听一遍', '弹一遍', '再来一次'],
  footer: '吉他 / 六线谱 / 跟弹'
};
function localizedProject(index) {
  const project = projects[index];
  if (language === 'en') return project;
  const copy = language === 'zh-CN' && project.appPath ? fretlineSimplified : projectsZh[index];
  return {...project, ...copy};
}
const projectNumber = index => String(index + 1).padStart(2, '0');
const projectMotifs = [
  `<div class="card-motif card-motif-0" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>`,
  `<div class="card-motif card-motif-1" aria-hidden="true"><svg viewBox="0 0 240 240"><circle class="orbit-ring" cx="120" cy="120" r="88" stroke-width="2"/><circle cx="120" cy="120" r="52" stroke-width="2"/><circle cx="120" cy="32" r="7" fill="currentColor" stroke="none"/><circle cx="196" cy="164" r="6" fill="currentColor" stroke="none"/><path d="M56 168 L120 120 L182 88" stroke-width="2"/></svg></div>`,
  `<div class="card-motif card-motif-2" aria-hidden="true"><svg viewBox="0 0 240 240"><circle cx="120" cy="120" r="92" stroke-width="1.5"/><circle cx="120" cy="120" r="64" stroke-width="2"/><circle cx="120" cy="120" r="34" stroke-width="2"/><line x1="20" y1="120" x2="220" y2="120" stroke-width="1.2"/><line x1="120" y1="20" x2="120" y2="220" stroke-width="1.2"/></svg></div>`,
  `<div class="card-motif card-motif-3" aria-hidden="true"><svg viewBox="0 0 240 240"><rect x="34" y="148" width="26" height="62" rx="4"/><rect x="78" y="114" width="26" height="96" rx="4"/><rect x="122" y="76" width="26" height="134" rx="4"/><rect x="166" y="42" width="26" height="168" rx="4"/></svg></div>`,
  `<div class="card-motif card-motif-4" aria-hidden="true"><svg viewBox="0 0 240 240"><path d="M16 56 Q120 42 224 56" stroke-width="1.8"/><path d="M16 82 Q120 96 224 82" stroke-width="1.8"/><path d="M16 108 Q120 94 224 108" stroke-width="2"/><path d="M16 134 Q120 148 224 134" stroke-width="2"/><path d="M16 160 Q120 146 224 160" stroke-width="2.2"/><path d="M16 186 Q120 198 224 186" stroke-width="2.4"/></svg></div>`
];
const projectPreviews = [
  { src: 'assets/previews/cs14.jpg', label: 'CS14 · RESEARCH PLATFORM' },
  { src: 'assets/previews/flash-man.jpg', label: 'FLASH MAN · AGENT APP' },
  { vector: true, label: 'GEOAI · SPATIAL RADAR' },
  { src: 'assets/previews/raizz.jpg', label: 'RAIZZ · GROWTH ENGINE' },
  { src: 'assets/previews/fretline.jpg', label: 'FRETLINE · PLAY ALONG' }
];
let activeProject = 0;
const projectRoutes = {
  0: "/tianjun-portfolio/projects/cs14-attention-platform/",
  1: "/tianjun-portfolio/projects/flash-man/",
  2: "/tianjun-portfolio/projects/deyan-gis-internship/",
  3: "/tianjun-portfolio/projects/raizz-growth/",
  4: "/tianjun-portfolio/projects/fretline/"
};

function buildPreviewFrame(i, altText) {
  const prev = projectPreviews[i];
  const href = projectRoutes[i];
  if (!prev) return '';
  const openTag = href
    ? `<a class="card-preview-window card-preview-link${prev.vector ? ' card-preview-gis' : ''}" href="${href}" aria-label="${altText}">`
    : `<div class="card-preview-window${prev.vector ? ' card-preview-gis' : ''}">`;
  const closeTag = href ? `</a>` : `</div>`;
  if (prev.vector) {
    return `${openTag}<div class="preview-chrome" aria-hidden="true"><i></i><i></i><i></i><span>${prev.label}</span></div><div class="gis-radar-stage" aria-hidden="true"><svg viewBox="0 0 360 190"><g fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="1.4"><path d="M-10 150 Q80 95 160 120 T370 70"/><path d="M-10 125 Q90 65 180 95 T370 40"/><path d="M-10 175 Q110 130 200 148 T370 112"/><circle cx="180" cy="95" r="76" stroke-dasharray="5 6"/><circle cx="180" cy="95" r="46"/><circle cx="180" cy="95" r="18"/></g><line x1="180" y1="10" x2="180" y2="180" stroke="rgba(255,255,255,0.2)"/><line x1="30" y1="95" x2="330" y2="95" stroke="rgba(255,255,255,0.2)"/><circle cx="180" cy="95" r="7" fill="#f6cb38"/><circle cx="122" cy="72" r="5" fill="#ed4332"/><circle cx="242" cy="116" r="5" fill="#32986a"/></svg></div>${closeTag}`;
  }
  return `${openTag}<div class="preview-chrome" aria-hidden="true"><i></i><i></i><i></i><span>${prev.label}</span></div><img src="${prev.src}" alt="${altText}" loading="lazy" decoding="async" fetchpriority="low">${closeTag}`;
}

function buildProjectCardHTML(i) {
  const p = localizedProject(i);
  const num = projectNumber(i);
  const total = projectNumber(projects.length - 1);
  const motif = projectMotifs[i % projectMotifs.length] || '';
  const preview = buildPreviewFrame(i, p.title);
  return ui(`<div class="stack-card-inner"><div class="project-visual" style="background:${p.color};color:${p.ink}">${motif}<div class="visual-top"><span>${language !== 'en' ? '項目手記' : 'FIELD NOTES'} — ${num}</span><span>Galaxy</span></div><div class="visual-title">${p.short.replace('\n','<br>')}</div>${preview}<div class="mini-flow" aria-label="${p.steps.join(language !== 'en' ? '，然後' : ', then ')}">${p.steps.map((s,n)=>(n?'<b aria-hidden="true"></b>':'')+`<span>${s}</span>`).join('')}</div><div class="visual-bottom"><span>${p.footer}</span><span>${num}/${total}</span></div></div><div class="project-info"><p class="eyebrow">${p.category}</p><h3>${p.title}</h3><p class="project-description">${p.description}</p><div class="project-stat">${p.stat}${p.statUnit ? `<span class="stat-unit">${p.statUnit}</span>` : ''}</div><p class="stat-label">${p.statLabel}</p><div class="project-actions">${projectRoutes[i]?`<a class="text-button" data-magnetic href="${projectRoutes[i]}">`:`<button class="text-button" data-magnetic data-open-case="${i}" type="button">`}${language !== 'en' ? '探索項目' : 'Explore the project'}<span aria-hidden="true" class="action-arrow">↗</span>${projectRoutes[i]?'</a>':'</button>'}${p.appPath ? `<a class="text-button fretline-launch" data-magnetic href="${p.appPath}">${language === 'en' ? 'Open Fretline' : language === 'zh-CN' ? '打开弦录' : '打開弦錄'}<span aria-hidden="true" class="action-arrow">↗</span></a>` : ''}</div></div></div>`);
}

function renderProjects() {
  const host = document.querySelector('#project-content');
  if (!host) return;
  let shell = host.querySelector('.work-stack-shell');
  if (!shell) {
    host.innerHTML = `<div class="work-stack-shell"><div class="stack-nav-wrap"><div class="stack-nav" role="navigation" aria-label="Selected projects"><span class="stack-nav-pill" aria-hidden="true"></span>${projects.map((p, i) => `<button type="button" data-stack-target="${i}" style="--tab-accent:${p.color}" aria-current="${i === 0 ? 'true' : 'false'}"><i class="nav-dot" aria-hidden="true"></i><span class="nav-num">${projectNumber(i)}</span><span class="nav-label">${p.tab}</span></button>`).join('')}</div></div><div class="work-stack-list">${projects.map((_, i) => `<div class="stack-card-slot" id="project-card-${i}"><article class="project-stack-card" data-card-index="${i}" style="--card-i:${i}"></article></div>`).join('')}</div></div><p class="project-footnote">DIFFERENT PROBLEMS. THE SAME CURIOSITY.</p>`;
    shell = host.querySelector('.work-stack-shell');
  }

  shell.querySelectorAll('.stack-nav button[data-stack-target]').forEach((btn, i) => {
    const label = btn.querySelector('.nav-label');
    if (label) label.textContent = ui(localizedProject(i).tab);
  });

  shell.querySelectorAll('.project-stack-card').forEach((card, i) => {
    card.innerHTML = buildProjectCardHTML(i);
    const modalBtn = card.querySelector('[data-open-case]');
    if (modalBtn) {
      modalBtn.addEventListener('click', () => {
        activeProject = i;
        openCase();
      });
    }
  });

  window.dispatchEvent(new CustomEvent('galaxy:projects-rendered'));
}

renderProjects();
document.querySelector('#about-content').innerHTML=`<div class="about-grid"><div><p class="small-title">MY TOOLKIT</p><div class="toolkit-groups"><div class="skill-list"><span>Agent workflows</span><span>Tool calling &amp; context</span><span>Human-in-the-loop</span><span>Failure recovery</span><span>ChatGPT / Claude / Gemini</span><span>Cursor</span><span>User &amp; competitor research</span><span>PRDs</span><span>Figma / Axure</span><span>A/B testing</span><span>SQL / Python / R</span><span>Excel / Tableau</span><span>Funnels &amp; KPIs</span><span>SEO / GEO</span><span>Search Console</span><span>React / Next.js</span><span>GitHub</span><span>SuperMap</span></div></div><div class="about-recognition"><p class="small-title">RECOGNITION <span>2023</span></p><div class="award-line"><div aria-hidden="true" class="award-mark"><i></i><b></b></div><div><h3>Provincial first prize</h3><p>National College Student<br/>Advertising Art Competition</p></div></div><ul class="award-list"><li><span>2022–23</span><p>University Third-Class Scholarship<br>Outstanding Class Leader</p></li><li><span>2021–22</span><p>University Second-Class Scholarship</p></li></ul></div></div><div class="about-education"><p class="small-title">EDUCATION</p><div class="education"><p><strong>The University of Sydney</strong>Master of Data Science<br/><span>NOV 2024 — DEC 2026<br/>TOP 15% · AVERAGE 72/100</span></p><p><strong>Hebei University of Science and Technology</strong>B.Eng. in Communication Engineering<br/><span>2020 — 2024 · TOP 5% · GPA 3.58/4.00</span></p></div><div class="about-languages"><p class="small-title">LANGUAGES</p><p><strong>Mandarin</strong> Native · Putonghua Level 2-A</p><p><strong>English</strong> Working proficiency<br/><span>IELTS 6.5 · Reading 7.5</span></p><ul class="language-practice"><li><strong>Research</strong><p>Independent research into English-language sources and competing products.</p></li><li><strong>Teamwork</strong><p>Cross-cultural communication, requirements discussions and product delivery with international teams.</p></li></ul></div></div></div>`;
const dialog=document.createElement('dialog');dialog.setAttribute('aria-labelledby','case-title');dialog.innerHTML='<div class="modal-header"><span>SELECTED WORK / CASE NOTES</span><button type="button" id="close-case">Close ✕</button></div><div class="modal-body" id="case-body"></div>';document.body.append(dialog);
function openCase(){const p=localizedProject(activeProject);document.querySelector('#case-body').innerHTML=ui(`<p class="eyebrow">0${activeProject+1} — ${p.tab.toUpperCase()}</p><h2 id="case-title">${p.title}</h2><p class="modal-meta">${p.meta}</p><h3>${language !== 'en' ? '項目背景' : 'The challenge'}</h3><p>${p.challenge}</p><h3>${language !== 'en' ? '工作內容' : 'What I did'}</h3><ul>${p.contribution.map(x=>`<li>${x}</li>`).join('')}</ul><div class="modal-result"><strong>${p.result}</strong><p>${p.outcome}</p></div>`);if(!dialog.open) dialog.showModal();dialog.scrollTop=0;document.body.style.overflow='hidden';}
document.querySelector('#close-case').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{document.body.style.overflow='';document.querySelector('#work .text-button')?.focus();});dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});

// Each locale has its own editorial hierarchy; English originals stay reversible.
const translatedSections = [
 [".photo-label", "別拘著了，"],
 [".photo-caption", "跟我一起來一杯吧！"],
 [".about-recognition", "<p class=\"small-title\">榮譽與獎勵 <span>2023</span></p><div class=\"award-line\"><div class=\"award-mark\" aria-hidden=\"true\"><i></i><b></b></div><div><h3>省級一等獎</h3><p>全國大學生廣告創意藝術大賽</p></div></div><ul class=\"award-list\"><li><span>2022–23</span><p>校級三等獎學金<br>優秀班幹部</p></li><li><span>2021–22</span><p>校級二等獎學金</p></li></ul>"],
 [".about-languages", "<p class=\"small-title\">語言能力</p><p><strong>普通話</strong> 母語 · 二級甲等</p><p><strong>英語</strong> 熟練的英文工作能力<br><span>雅思 6.5 · 閱讀 7.5</span></p><ul class=\"language-practice\"><li><strong>英文研究</strong><p>可獨立開展英文資料研究與競品分析。</p></li><li><strong>跨文化協作</strong><p>使用英語溝通需求，協同國際化團隊推進產品交付。</p></li></ul>"],
 ["nav a[href=\"/tianjun-portfolio/blog/\"]", "隨筆"],
 ["nav .usage-link", "AI Token 用量"],
 [
  "header .wordmark",
  "Galaxy<span class=\"logo-dot\"></span>"
 ],
 [
  "footer .wordmark",
  "Galaxy<span class=\"logo-dot\"></span>"
 ],
 [
  "nav a[href=\"#contact\"]",
  "聯絡"
 ],
 [
  "h1",
  "讓想法，<br><span class=\"hero-accent\">成為現實。</span>"
 ],
 [
  ".intro",
  "AI 應用 × Agent 產品 — 一個愛動手造東西的人"
 ],
 [
  ".hero-primary-cta",
  "探索作品 <span aria-hidden=\"true\" class=\"action-circle\">→</span>"
 ],
 [
  ".replay-label",
  "重播開場"
 ],
 [
  ".sticker-photo-tag",
  "同款來一杯 🍺"
 ],
 [
  ".scene-twin-badge",
  "迷你版我 ↗"
 ],
 [
  ".scene-coding-label",
  "用 AI 動手做產品"
 ],
 [
  ".scene-singing-label",
  "吉他與靈感"
 ],
 [
  ".sheet-lead",
  "我是高天駿，悉尼大學數據科學碩士畢業。專注 AI 應用、Agent 工作流與從人的視角出發的真實產品。"
 ],
 [
  ".composition-caption > span",
  "有秩序，也有趣。"
 ],
 [
  ".hero-bottom",
  "<span>產品思考 · 動手實踐</span><span>悉尼 / 深圳</span><span class=\"index-mark\">01 / 05</span>"
 ],
 [
  "#work .eyebrow",
  "01 — 精選作品"
 ],
 [
  "#work h2",
  "項目與<br>實習經歷。"
 ],
 [
  ".section-heading > p:last-child",
  "AI + GIS、智能實驗平臺、<br>AI 工作流及 0–1 產品實踐。"
 ],
 [
  ".project-footnote",
  "從需求定義、方案設計，到上線驗證。"
 ],
 [
  ".about-copy > .eyebrow",
  "02 — 關於我"
 ],
 [
  ".about-copy > h2",
  "從需求定義，<br>到上線驗證。"
 ],
 [
  ".about-intro",
  "我畢業於悉尼大學數據科學碩士，關注 AI、產品與真實生活中的問題。從理解需求到動手驗證，是我喜歡的工作方式。"
 ],
 [
  ".about-grid > div:first-child > .small-title:first-child",
  "我的工具箱"
 ],
 [
  ".education",
  "<p><strong>悉尼大學</strong>數據科學專業 · 碩士<br><span>2024.11 — 2026.12<br>前 15% · 均分 72/100</span></p><p><strong>河北科技大學</strong>通信工程專業 · 本科<br><span>2020.08 — 2024.06 · 專業前 5%<br>GPA 3.58 / 4.00</span></p>"
 ],
 [
  ".about-education > .small-title",
  "教育背景"
 ],
 [
  ".toolkit-groups",
  "<div class=\"skill-list\"><span>Agent 任務編排</span><span>Tool Calling / 上下文管理</span><span>Human-in-the-loop</span><span>異常恢復</span><span>ChatGPT / Claude / Gemini</span><span>Cursor</span><span>用戶 / 競品研究</span><span>PRD</span><span>Figma / Axure</span><span>A/B 實驗</span><span>SQL / Python / R</span><span>Excel / Tableau</span><span>漏斗分析 / 指標監控</span><span>SEO / GEO</span><span>Search Console</span><span>React / Next.js</span><span>GitHub</span><span>SuperMap</span></div>"
 ],

 [
  "#guestbook .eyebrow",
  "03 — 留言板 & 社交名片"
 ],
 [
  "#guestbook h2",
  "留下一句話，<br>或來這裡找我。"
 ],
 [
  ".guestbook-deck",
  "不用登入，隨便留個想法、推一首好聽的歌，或者去 Instagram 和 LinkedIn 找我聊聊。"
 ],
 [
  "#guestbook-write-btn .mm-pill-text",
  "留個言"
 ],
 [
  "#contact > .eyebrow",
  "04 — 聊聊想法"
 ],
 [
  "#contact h2",
  "好的開始，<br>來自一次<span>對話。</span>"
 ],
 [
  "#copy-email",
  "複製電郵"
 ],
 [
  "footer > p",
  "從人的角度出發。"
 ],
 [
  "footer > span",
  "© 2026 高天駿"
 ],
 [
  "footer > a:last-child",
  "回到頂部 ↑"
 ],
 [
  ".skip",
  "跳至作品"
 ],
 [
  ".modal-header > span",
  "精選作品 / 項目手記"
 ],

].map(([selector,zh]) => {const element=document.querySelector(selector);return element ? {element,en:element.innerHTML,zh} : null;}).filter(Boolean);
function applyLanguage(next, persist = true) {
 language = L.normalize(next);
 const chinese = language !== 'en';
 document.documentElement.lang = L.htmlLang(language);
 document.title = chinese ? ui('Galaxy — 讓想法成為現實') : 'Galaxy — Ideas into things that work';
 document.querySelector('meta[name="description"]').content = chinese ? ui('Galaxy，高天駿的個人網站：AI 應用、Agent 工作流、實驗平臺、產品設計與增長實踐。') : 'Galaxy is the personal website of Tianjun Gao, building AI-powered products and workflows. Explore selected work in agent systems, research platforms, growth and GIS.';
 translatedSections.forEach(({element,en,zh})=>{element.innerHTML=chinese?ui(zh):en;element.lang=L.htmlLang(language);});
 document.querySelectorAll('[data-language]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.language===language)));
 if(language==='zh-CN') document.querySelector('.photo-label').textContent='别拘着了，';
 document.querySelector('.about-photo img').alt=language==='zh-CN'?'夜晚在悉尼歌剧院旁的高天骏':chinese?'夜晚在悉尼歌劇院旁的高天駿':'Tianjun by the Sydney Opera House at night';
 document.querySelector('#copy-status').textContent='';
 if(compositionStatus) compositionStatus.textContent='';
 composition?.setAttribute('aria-label',chinese?ui('切換幾何構圖'):'Remix the geometric composition');
 document.querySelector('#close-case').textContent=chinese?ui('關閉 ✕'):'Close ✕';
 document.querySelector('nav').setAttribute('aria-label',chinese?ui('主要導覽'):'Main navigation');
 document.querySelector('header .wordmark').setAttribute('aria-label',chinese?ui('Galaxy 首頁'):'Galaxy home');
 document.querySelector('.stack-nav')?.setAttribute('aria-label',chinese?ui('精選作品'):'Selected projects');
 document.querySelectorAll('.brand-wordmark').forEach(el=>el.lang='en');
 renderProjects();
 if(dialog.open) openCase();
 if(persist){try{localStorage.setItem('tianjun-language',language);}catch{}}
}
document.querySelectorAll('[data-language]').forEach(button=>button.addEventListener('click',()=>applyLanguage(button.dataset.language)));
document.querySelector('#replay-intro')?.addEventListener('click',()=>window.GalaxyIntro?.replay());
applyLanguage(L.initial(),false);
