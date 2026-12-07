(() => {
  'use strict';
  const STORAGE_KEY = 'prettyRichApp_v1';
  const money = n => new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' }).format(Number(n) || 0);
  const shortMoney = n => new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(Number(n) || 0);
  const dateISO = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const parseDate = s => new Date(`${s}T12:00:00`);
  const fmtDate = s => parseDate(s).toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' });
  const monthKey = (year, month) => `${year}-${String(month+1).padStart(2,'0')}`;
  const today = new Date();
  const uid = () => (globalThis.crypto && crypto.randomUUID) ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const builtInCategories = [
    {id:'salary',name:'Salary',type:'income',color:'#23a77a',builtin:true},
    {id:'freelance',name:'Freelance',type:'income',color:'#4c9bd7',builtin:true},
    {id:'other-income',name:'Other income',type:'income',color:'#9570c9',builtin:true},
    {id:'housing',name:'Housing',type:'expense',color:'#e856a4',builtin:true},
    {id:'food',name:'Food & groceries',type:'expense',color:'#f0a23c',builtin:true},
    {id:'transport',name:'Transport',type:'expense',color:'#6b85d6',builtin:true},
    {id:'utilities',name:'Utilities',type:'expense',color:'#27a5a0',builtin:true},
    {id:'health',name:'Health & care',type:'expense',color:'#d66d91',builtin:true},
    {id:'shopping',name:'Shopping',type:'expense',color:'#c76bd8',builtin:true},
    {id:'entertainment',name:'Entertainment',type:'expense',color:'#9a76dc',builtin:true},
    {id:'travel',name:'Travel',type:'expense',color:'#5cadd0',builtin:true},
    {id:'loan',name:'Loan repayments',type:'expense',color:'#bd6f55',builtin:true},
    {id:'other-expense',name:'Other',type:'expense',color:'#a46b89',builtin:true}
  ];
  const sampleState = () => {
    const y = today.getFullYear(), m = today.getMonth();
    const d = (day) => dateISO(new Date(y,m,day));
    const cats = builtInCategories.map(c=>({...c}));
    const tx = [
      {id:uid(),type:'income',amount:1450,description:'Salary hit the account',categoryId:'salary',date:d(2),status:'actual',sample:true},
      {id:uid(),type:'expense',amount:590,description:'Rent (the audacity)',categoryId:'housing',date:d(3),status:'actual',sample:true},
      {id:uid(),type:'expense',amount:48.6,description:'Groceries & little treats',categoryId:'food',date:d(4),status:'actual',sample:true},
      {id:uid(),type:'expense',amount:24.9,description:'A necessary little taxi',categoryId:'transport',date:d(5),status:'actual',sample:true},
      {id:uid(),type:'expense',amount:19.99,description:'Streaming subscription',categoryId:'entertainment',date:d(6),status:'planned',sample:true},
      {id:uid(),type:'expense',amount:65,description:'Pharmacy & self-care',categoryId:'health',date:d(12),status:'planned',sample:true},
      {id:uid(),type:'income',amount:120,description:'Freelance invoice',categoryId:'freelance',date:d(18),status:'planned',sample:true}
    ];
    return {categories:cats,transactions:tx,recurring:[
      {id:uid(),type:'expense',amount:590,description:'Rent',categoryId:'housing',frequency:'monthly',nextDate:d(3),sample:true},
      {id:uid(),type:'expense',amount:19.99,description:'Streaming subscription',categoryId:'entertainment',frequency:'monthly',nextDate:d(6),sample:true},
      {id:uid(),type:'income',amount:1450,description:'Salary',categoryId:'salary',frequency:'monthly',nextDate:d(2),sample:true}
    ],goal:{name:'The Birkin Fund',target:5000,saved:850},selectedMonth:monthKey(y,m),demo:true};
  };
  const loadState = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return sampleState();
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.transactions) || !Array.isArray(parsed.categories)) return sampleState();
      return {...sampleState(),...parsed,categories:parsed.categories.length?parsed.categories:builtInCategories.map(c=>({...c}))};
    } catch (err) { console.warn('Could not read saved data; starting with demo data.', err); return sampleState(); }
  };
  let state = loadState();
  let currentFilter = 'all';
  let editingTransactionId = null;
  let toastTimer;
  const $ = id => document.getElementById(id);
  // Every line below is an attributed, short quotation with a source link.
  // Some are intentionally iconic one-liners; the quote text is not generated.
  const divaQuotes = [
    {text:"That's hot.", name:'PARIS HILTON · POPULARIZED IT', note:'Paris popularized the phrase; she credited its origin to her sister Nicky Hilton.', source:'CATCHPHRASE ORIGIN STORY', url:'https://en.as.com/entertainment/where-did-paris-hiltons-signature-phrase-come-from-n/'},
    {text:'Loves it.', name:'PARIS HILTON', source:'VOGUE · NOW SERVING', url:'https://www.vogue.com/video/watch/now-serving-with-paris-hilton'},
    {text:'Keep Sliving.', name:'PARIS HILTON', source:'VOGUE · NOW SERVING', url:'https://www.vogue.com/video/watch/now-serving-with-paris-hilton'},
    {text:"Well, I'm not a man.", name:'BRITNEY SPEARS · 2002', source:'THE GUARDIAN · DID I SAY THAT?', url:'https://www.theguardian.com/lifeandstyle/2008/sep/14/celebrity.britneyspears'},
    {text:'Sometimes I feel older than my mum.', name:'BRITNEY SPEARS · 2003', source:'THE GUARDIAN · DID I SAY THAT?', url:'https://www.theguardian.com/lifeandstyle/2008/sep/14/celebrity.britneyspears'},
    {text:'I like to poo.', name:'BRITNEY SPEARS · 2001', source:'THE GUARDIAN · DID I SAY THAT?', url:'https://www.theguardian.com/lifeandstyle/2008/sep/14/celebrity.britneyspears'},
    {text:"Kim, there's people that are dying.", name:'KOURTNEY KARDASHIAN · KUWTK, 2011', source:'THE WASHINGTON POST · THE MEME MOMENT', url:'https://www.washingtonpost.com/technology/2020/05/15/kim-kardashian-theres-people-that-are-dying/'},
    {text:'I think the best quality a woman can possess is confidence.', name:'BEYONCÉ', source:'VOGUE · ON SET WITH VOGUE, 2012', url:'https://www.vogue.com/video/watch/on-set-with-vogue-beyonce-was-almost-upstaged-on-her-april-cover-shoot'},
    {text:'She likes herself and she loves herself.', name:'BEYONCÉ', source:'VOGUE · ON SET WITH VOGUE, 2012', url:'https://www.vogue.com/video/watch/on-set-with-vogue-beyonce-was-almost-upstaged-on-her-april-cover-shoot'},
    {text:'The most powerful art is usually misunderstood.', name:'BEYONCÉ', source:'ELLE · 2016 INTERVIEW', url:'https://www.elle.com/fashion/a35286/beyonce-elle-cover-photos/'},
    {text:'I now feel so much more beautiful, so much sexier, so much more interesting.', name:'BEYONCÉ', source:'VOGUE · SEPTEMBER 2018', url:'https://www.vogue.com/article/beyonce-september-issue-2018'},
    {text:"I don't know her.", name:'MARIAH CAREY · 2003/04 INTERVIEW', source:'BILLBOARD · MARIAH’S ICONIC MEME', url:'https://www.mcarchives.com/artikel.asp?id=14969'},
    {text:"I don't count years, but I definitely rebuke them.", name:'MARIAH CAREY', source:'BILLBOARD · MARIAH’S LINGO', url:'https://www.mcarchives.com/artikel.asp?id=14969'},
    {text:'I was rooting for you!', name:'TYRA BANKS · ANTM CYCLE 4', source:'THE REWIND · AMERICA’S NEXT TOP MODEL', url:'https://www.dailymotion.com/video/x980kyo'},
    {text:'We were all rooting for you!', name:'TYRA BANKS · ANTM CYCLE 4', source:'THE REWIND · AMERICA’S NEXT TOP MODEL', url:'https://www.dailymotion.com/video/x980kyo'},
    {text:'How dare you?', name:'TYRA BANKS · ANTM CYCLE 4', source:'THE REWIND · AMERICA’S NEXT TOP MODEL', url:'https://www.dailymotion.com/video/x980kyo'},
    {text:'I always felt like I knew what my worth is.', name:'HEIDI KLUM', source:'ELLE · DEFINING HEIDI KLUM', url:'https://www.elle.com/videos/heidi-klum-fashion-industry-boundaries/'},
    {text:'Auf Wiedersehen.', name:'HEIDI KLUM', source:'YAHOO ENTERTAINMENT · PROJECT RUNWAY INTERVIEW', url:'https://www.yahoo.com/entertainment/heidi-klum-project-runway-nervous-networks-weird-challenges-201956140.html'},
    {text:"It's giving yourself that little bit of liberation.", name:'MEL B · SPICE GIRLS', source:'THE GUARDIAN · CLASSIC SPICE GIRLS INTERVIEW', url:'https://www.theguardian.com/music/2012/dec/11/spice-girls-classic-interview'},
    {text:'You should wear what you want.', name:'MEL C · SPICE GIRLS', source:'THE GUARDIAN · CLASSIC SPICE GIRLS INTERVIEW', url:'https://www.theguardian.com/music/2012/dec/11/spice-girls-classic-interview'}
  ];
  function setOpeningQuote(){
    const quoteEl=$('divaQuoteText');
    if(!quoteEl)return;
    let previous=-1;
    try{const saved=localStorage.getItem('prettyRichLastQuote');if(saved!==null)previous=Number(saved);}catch(_err){}
    let index=Math.floor(Math.random()*divaQuotes.length);
    if(index===previous)index=(index+1+Math.floor(Math.random()*(divaQuotes.length-1)))%divaQuotes.length;
    const quote=divaQuotes[index];
    quoteEl.textContent=`“${quote.text}”`;
    const attribution=$('divaQuoteAttribution');
    if(attribution){
      attribution.textContent=`— ${quote.name} ↗`;
      attribution.href=quote.url;
      attribution.title=quote.note || `Read the source: ${quote.source}`;
      attribution.setAttribute('aria-label',`Source for quote by ${quote.name}: ${quote.source}`);
    }
    try{localStorage.setItem('prettyRichLastQuote',String(index));}catch(_err){}
  }
  function initGlitterCursor(){
    const layer=$('cursorGlitter');
    const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer=window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if(!layer||reducedMotion||!finePointer)return;
    const glyphs=['✦','✧','✶','✷','✸','✵','★','⋆'];
    const shades=['#ffffff','#f7f8ff','#dfe3ef','#c4c9d8','#fff4c9','#ffb9e2'];
    let lastSpawn=0;
    let activeParticles=0;
    window.addEventListener('pointermove',event=>{
      if(event.pointerType==='touch')return;
      const now=Date.now();
      if(now-lastSpawn<22||activeParticles>105)return;
      lastSpawn=now;
      // A tiny cluster gives the trail the dense, rhinestone-y Y2K look.
      const count=2+(Math.random()<0.45?1:0)+(Math.random()<0.18?1:0);
      for(let i=0;i<count && activeParticles<110;i++){
        const particle=document.createElement('span');
        particle.className='cursor-glitter';
        particle.textContent=glyphs[Math.floor(Math.random()*glyphs.length)];
        particle.style.left=`${event.clientX+(Math.random()*26-13)}px`;
        particle.style.top=`${event.clientY+(Math.random()*20-10)}px`;
        particle.style.color=shades[Math.floor(Math.random()*shades.length)];
        particle.style.setProperty('--glitter-drift',`${Math.round(Math.random()*86-43)}px`);
        particle.style.setProperty('--glitter-fall',`${Math.round(46+Math.random()*82)}px`);
        particle.style.setProperty('--glitter-spin',`${Math.round(Math.random()*360-180)}deg`);
        particle.style.fontSize=`${Math.round(12+Math.random()*18)}px`;
        particle.style.animationDelay=`${Math.round(Math.random()*90)}ms`;
        if(Math.random()<0.15)particle.classList.add('cursor-glitter-big');
        layer.appendChild(particle);
        activeParticles++;
        particle.addEventListener('animationend',()=>{particle.remove();activeParticles=Math.max(0,activeParticles-1);},{once:true});
      }
    },{passive:true});
  }
  const save = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch(err) { console.error(err); toast('Could not save. Check browser storage.'); } };
  const categoryById = id => state.categories.find(c=>c.id===id);
  const categoryName = id => categoryById(id)?.name || 'Uncategorised';
  const monthDate = () => { const [y,m] = state.selectedMonth.split('-').map(Number); return {year:y,month:m-1}; };
  const inSelectedMonth = date => date.startsWith(state.selectedMonth);
  const actualTransactions = () => state.transactions.filter(t=>t.status==='actual');
  const monthTransactions = () => state.transactions.filter(t=>inSelectedMonth(t.date));
  const moneyTotal = (items,type,status) => items.filter(t=>(!type||t.type===type)&&(!status||t.status===status)).reduce((sum,t)=>sum+Number(t.amount),0);
  const nextDatesInMonth = recurring => {
    const {year,month} = monthDate();
    const start = new Date(year,month,1,12), end = new Date(year,month+1,0,12);
    const out=[];
    recurring.forEach(r=>{
      let d=parseDate(r.nextDate), guard=0;
      while(d<start && guard++<600) d=advanceDate(d,r.frequency);
      while(d<=end && guard++<620){ out.push({...r,date:dateISO(d),recurring:true}); d=advanceDate(d,r.frequency); }
    });
    return out;
  };
  function advanceDate(date,frequency){
    const d=new Date(date);
    if(frequency==='weekly') d.setDate(d.getDate()+7);
    else if(frequency==='yearly') d.setFullYear(d.getFullYear()+1);
    else { const day=d.getDate(); d.setDate(1); d.setMonth(d.getMonth()+1); const last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate(); d.setDate(Math.min(day,last)); }
    return d;
  }
  function toast(message){ const el=$('toast'); el.textContent=message; el.classList.add('show'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove('show'),2400); }
  function setView(view){ document.querySelectorAll('.view').forEach(el=>el.classList.toggle('active',el.id===`view-${view}`)); document.querySelectorAll('.nav-link').forEach(el=>el.classList.toggle('active',el.dataset.view===view)); if(view==='transactions') renderTransactions(); if(view==='recurring') renderRecurring(); if(view==='categories') renderCategories(); window.scrollTo({top:0,behavior:'smooth'}); }
  function refresh(){ save(); renderDashboard(); renderTransactions(); renderRecurring(); renderCategories(); updateCategoryOptions(); }
  function renderDashboard(){
    const {year,month}=monthDate();
    const label=new Date(year,month,1).toLocaleDateString('en-GB',{month:'long',year:'numeric'}).toUpperCase();
    $('currentMonthLabel').textContent=label; $('todayStamp').textContent=today.toLocaleDateString('en-GB',{weekday:'short',day:'2-digit',month:'short',year:'numeric'}).toUpperCase();
    const tx=monthTransactions(), actual=tx.filter(t=>t.status==='actual');
    const income=moneyTotal(actual,'income'), expense=moneyTotal(actual,'expense'), plannedExpense=moneyTotal(tx,'expense','planned');
    $('incomeStat').textContent=money(income); $('expenseStat').textContent=money(expense); $('plannedStat').textContent=money(plannedExpense); $('netStat').textContent=money(income-expense); $('balanceAmount').textContent=money(moneyTotal(actual,'income')-moneyTotal(actual,'expense'));
    const goal=state.goal||{target:5000,saved:0}; const percent=goal.target>0?Math.min(100,goal.saved/goal.target*100):0;
    $('goalSaved').textContent=shortMoney(goal.saved); $('goalTarget').textContent=shortMoney(goal.target); $('goalProgress').style.width=`${percent}%`; $('goalPercent').textContent=`${Math.round(percent)}% FUNDED`;
    renderChart(actual.filter(t=>t.type==='expense'));
    const recurring=nextDatesInMonth(state.recurring||[]);
    const expectedIncome=moneyTotal(tx,'income')+moneyTotal(recurring,'income');
    const expectedExpenses=moneyTotal(tx,'expense')+moneyTotal(recurring,'expense');
    const diff=expectedIncome-expectedExpenses;
    $('forecastIncome').textContent=money(expectedIncome); $('forecastExpenses').textContent=money(expectedExpenses); $('forecastDifference').textContent=money(diff);
    const alert=$('forecastAlert'); alert.classList.remove('hidden','good');
    if(diff<0){alert.textContent=`GIRL. Your forecast is ${money(Math.abs(diff))} over expected income. Something needs a second look before these plans become reality.`;}
    else {alert.classList.add('good');alert.textContent='Looking stable, darling. Your expected income covers your recorded and recurring expenses for this month.';}
    renderRecent();
  }
  function renderChart(items){
    const grouped={}; items.forEach(t=>{const c=categoryById(t.categoryId); const key=c?.name||'Uncategorised'; grouped[key]=(grouped[key]||0)+Number(t.amount);});
    const sorted=Object.entries(grouped).sort((a,b)=>b[1]-a[1]).slice(0,6), max=sorted[0]?.[1]||1;
    $('spendingChart').innerHTML=sorted.map(([name,value])=>{const c=state.categories.find(x=>x.name===name);return `<div class="bar-row"><span class="bar-label" title="${escapeHTML(name)}">${escapeHTML(name)}</span><div class="bar-track"><div class="bar-fill" style="width:${Math.max(1,value/max*100)}%;background:${c?.color||'#d90083'}"></div></div><span class="bar-value">${money(value)}</span></div>`;}).join('');
    $('chartEmpty').classList.toggle('hidden',sorted.length>0); $('spendingChart').classList.toggle('hidden',sorted.length===0);
  }
  function renderRecent(){
    const items=[...monthTransactions()].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);
    $('recentTransactions').innerHTML=items.length?items.map(t=>`<div class="recent-item"><div class="recent-icon">${t.type==='income'?'↗':'↘'}</div><div><div class="recent-title">${escapeHTML(t.description)}</div><div class="recent-meta">${fmtDate(t.date)} · ${escapeHTML(categoryName(t.categoryId))} · ${t.status==='planned'?'PLANNED':'ACTUAL'}</div></div><div class="recent-amount ${t.type==='income'?'amount-income':t.status==='planned'?'amount-planned':'amount-expense'}">${t.type==='income'?'+':'−'}${money(t.amount)}</div></div>`).join(''):'<div class="empty-state">No receipts yet. Start the paper trail, babe.</div>';
  }
  function renderTransactions(){
    const q=($('transactionSearch').value||'').trim().toLowerCase();
    const items=[...state.transactions].sort((a,b)=>b.date.localeCompare(a.date)).filter(t=>(currentFilter==='all'||t.status===currentFilter)&&(!q||`${t.description} ${categoryName(t.categoryId)} ${t.date}`.toLowerCase().includes(q)));
    $('transactionRows').innerHTML=items.map(t=>`<tr><td>${fmtDate(t.date)}</td><td><div class="table-desc">${escapeHTML(t.description)}</div><div class="table-meta">${t.type==='income'?'INCOME':'EXPENSE'}</div></td><td>${escapeHTML(categoryName(t.categoryId))}</td><td><span class="status-pill ${t.status}">${t.status}</span></td><td class="align-right ${t.type==='income'?'amount-income':t.status==='planned'?'amount-planned':'amount-expense'}">${t.type==='income'?'+':'−'}${money(t.amount)}</td><td class="align-right"><button class="row-action" data-edit-tx="${t.id}" title="Edit transaction" aria-label="Edit ${escapeHTML(t.description)}">✎</button><button class="row-action" data-delete-tx="${t.id}" title="Delete transaction" aria-label="Delete ${escapeHTML(t.description)}">×</button></td></tr>`).join('');
    $('transactionsEmpty').classList.toggle('hidden',items.length>0);
  }
  function renderRecurring(){
    const rec=state.recurring||[];
    const monthlyEquivalent=rec.reduce((sum,r)=>sum+(r.type==='income'?1:-1)*Number(r.amount)*(r.frequency==='weekly'?52/12:r.frequency==='yearly'?1/12:1),0);
    const recurringExpenses=rec.filter(r=>r.type==='expense').reduce((s,r)=>s+Number(r.amount)*(r.frequency==='weekly'?52/12:r.frequency==='yearly'?1/12:1),0);
    $('recurringSummary').innerHTML=`<div class="summary-tile"><span>AVERAGE MONTHLY RECURRING EXPENSES</span><strong>${money(recurringExpenses)}</strong></div><div class="summary-tile"><span>NET RECURRING FLOW / MONTH</span><strong>${money(monthlyEquivalent)}</strong></div>`;
    $('recurringList').innerHTML=rec.map(r=>`<article class="recurring-card"><div class="rec-icon">${r.type==='income'?'↗':'↘'}</div><div class="rec-info"><div class="rec-title">${escapeHTML(r.description)}</div><div class="rec-meta">${escapeHTML(categoryName(r.categoryId))} · ${r.frequency.toUpperCase()} · NEXT ${fmtDate(r.nextDate)}</div><div class="rec-actions"><button class="small-action" data-log-rec="${r.id}">LOG NEXT PAYMENT</button><button class="small-action" data-delete-rec="${r.id}">REMOVE</button></div></div><div class="rec-value ${r.type==='income'?'amount-income':'amount-expense'}">${r.type==='income'?'+':'−'}${money(r.amount)}</div></article>`).join('');
    $('recurringEmpty').classList.toggle('hidden',rec.length>0);
  }
  function renderCategories(){
    ['income','expense'].forEach(type=>{
      const list=state.categories.filter(c=>c.type===type);
      const count=state.transactions.filter(t=>t.categoryId && list.some(c=>c.id===t.categoryId)).length;
      $(`${type}Categories`).innerHTML=list.map(c=>`<div class="category-item"><span class="category-swatch" style="background:${c.color}"></span><span class="category-label">${escapeHTML(c.name)}</span><span class="category-count">${state.transactions.filter(t=>t.categoryId===c.id).length} RECEIPTS</span>${c.builtin?'':`<button class="category-delete" data-delete-cat="${c.id}" title="Delete category" aria-label="Delete ${escapeHTML(c.name)}">×</button>`}</div>`).join('')||'<div class="empty-state">No categories yet.</div>';
    });
  }
  function updateCategoryOptions(){
    const type=$('txType').value, recType=$('recType').value;
    $('txCategory').innerHTML=state.categories.filter(c=>c.type===type).map(c=>`<option value="${c.id}">${escapeHTML(c.name)}</option>`).join('');
    $('recCategory').innerHTML=state.categories.filter(c=>c.type===recType).map(c=>`<option value="${c.id}">${escapeHTML(c.name)}</option>`).join('');
  }
  function escapeHTML(value){return String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
  function openModal(id){$(id).classList.remove('hidden'); const first=$(id).querySelector('input,select,button'); if(first) first.focus();}
  function closeModal(id){$(id).classList.add('hidden');}
  function openTransactionModal(){editingTransactionId=null;updateCategoryOptions();$('transactionForm').reset();$('txDate').value=dateISO(today);$('txStatus').value='actual';$('txType').value='expense';updateCategoryOptions();$('modalTitle').innerHTML='ADD A <em>RECEIPT</em>';openModal('modalBackdrop');}
  function openEditTransaction(id){const t=state.transactions.find(x=>x.id===id);if(!t)return;editingTransactionId=id;$('transactionForm').reset();$('txType').value=t.type;updateCategoryOptions();$('txAmount').value=t.amount;$('txDescription').value=t.description;$('txCategory').value=t.categoryId;$('txDate').value=t.date;$('txStatus').value=t.status;$('modalTitle').innerHTML='EDIT THE <em>RECEIPT</em>' ;openModal('modalBackdrop');}
  function openRecurringModal(){updateCategoryOptions();$('recurringForm').reset();$('recNextDate').value=dateISO(today);$('recType').value='expense';updateCategoryOptions();openModal('recurringBackdrop');}
  function bindEvents(){
    document.querySelectorAll('.nav-link').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
    document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.go)));
    $('addTransactionTop').addEventListener('click',openTransactionModal); $('addTransactionPage').addEventListener('click',openTransactionModal);
    $('closeModal').addEventListener('click',()=>closeModal('modalBackdrop')); $('cancelTransaction').addEventListener('click',()=>closeModal('modalBackdrop'));
    $('modalBackdrop').addEventListener('click',e=>{if(e.target===$('modalBackdrop'))closeModal('modalBackdrop');});
    $('txType').addEventListener('change',updateCategoryOptions);
    $('txDate').addEventListener('change',()=>{if($('txDate').value>dateISO(today))$('txStatus').value='planned';});
    $('transactionForm').addEventListener('submit',e=>{e.preventDefault();const amount=Number($('txAmount').value); if(!Number.isFinite(amount)||amount<=0)return toast('Enter an amount greater than zero, babe.'); const date=$('txDate').value; if(!date)return toast('Please pick a date.'); const tx={id:editingTransactionId||uid(),type:$('txType').value,amount,description:$('txDescription').value.trim(),categoryId:$('txCategory').value,date,status:$('txStatus').value}; if(!tx.description)return toast('Give this receipt a name.'); if(editingTransactionId){const index=state.transactions.findIndex(x=>x.id===editingTransactionId);if(index>=0)state.transactions[index]=tx;}else state.transactions.push(tx);editingTransactionId=null;state.demo=false;closeModal('modalBackdrop');refresh();toast('Receipt saved. The group chat has been notified, babe.');});
    $('transactionFilters').addEventListener('click',e=>{const b=e.target.closest('[data-filter]');if(!b)return;currentFilter=b.dataset.filter;document.querySelectorAll('.filter-chip').forEach(x=>x.classList.toggle('active',x===b));renderTransactions();});
    $('transactionSearch').addEventListener('input',renderTransactions);
    $('transactionRows').addEventListener('click',e=>{const edit=e.target.closest('[data-edit-tx]'),del=e.target.closest('[data-delete-tx]');if(edit){openEditTransaction(edit.dataset.editTx);return;}if(del){state.transactions=state.transactions.filter(t=>t.id!==del.dataset.deleteTx);state.demo=false;refresh();toast('Receipt removed. No further questions.');}});
    $('addRecurringButton').addEventListener('click',openRecurringModal);$('closeRecurringModal').addEventListener('click',()=>closeModal('recurringBackdrop'));$('cancelRecurring').addEventListener('click',()=>closeModal('recurringBackdrop'));
    $('recurringBackdrop').addEventListener('click',e=>{if(e.target===$('recurringBackdrop'))closeModal('recurringBackdrop');});$('recType').addEventListener('change',updateCategoryOptions);
    $('recurringForm').addEventListener('submit',e=>{e.preventDefault();const amount=Number($('recAmount').value);if(!Number.isFinite(amount)||amount<=0)return toast('Enter an amount greater than zero.');const item={id:uid(),type:$('recType').value,amount,description:$('recDescription').value.trim(),categoryId:$('recCategory').value,frequency:$('recFrequency').value,nextDate:$('recNextDate').value};if(!item.description||!item.nextDate)return toast('Complete all the details, darling.');state.recurring.push(item);state.demo=false;closeModal('recurringBackdrop');refresh();toast('A new regular. How thrilling.');});
    $('recurringList').addEventListener('click',e=>{const log=e.target.closest('[data-log-rec]'),del=e.target.closest('[data-delete-rec]');if(log){const r=state.recurring.find(x=>x.id===log.dataset.logRec);if(!r)return;state.transactions.push({id:uid(),type:r.type,amount:r.amount,description:r.description,categoryId:r.categoryId,date:r.nextDate,status:'actual'});r.nextDate=dateISO(advanceDate(parseDate(r.nextDate),r.frequency));state.demo=false;refresh();toast('Payment logged. Look at you being responsible.');}if(del){state.recurring=state.recurring.filter(r=>r.id!==del.dataset.deleteRec);state.demo=false;refresh();toast('Regular removed. It was never that serious.');}});
    $('addCategoryButton').addEventListener('click',()=>openModal('categoryBackdrop'));$('closeCategoryModal').addEventListener('click',()=>closeModal('categoryBackdrop'));$('cancelCategory').addEventListener('click',()=>closeModal('categoryBackdrop'));$('categoryBackdrop').addEventListener('click',e=>{if(e.target===$('categoryBackdrop'))closeModal('categoryBackdrop');});
    $('categoryForm').addEventListener('submit',e=>{e.preventDefault();const name=$('categoryName').value.trim(),type=$('categoryType').value;if(!name)return;if(state.categories.some(c=>c.type===type&&c.name.toLowerCase()===name.toLowerCase()))return toast('That category already exists, babe.');state.categories.push({id:uid(),name,type,color:$('categoryColor').value,builtin:false});state.demo=false;closeModal('categoryBackdrop');$('categoryForm').reset();refresh();toast('New label. Very on brand.');});
    $('categoryGroups')?.addEventListener('click',()=>{});
    document.querySelector('.category-groups').addEventListener('click',e=>{const b=e.target.closest('[data-delete-cat]');if(!b)return;const id=b.dataset.deleteCat;if(state.transactions.some(t=>t.categoryId===id)||state.recurring.some(r=>r.categoryId===id))return toast('That label is attached to receipts. Reassign them first.');state.categories=state.categories.filter(c=>c.id!==id);refresh();toast('Label removed.');});
    $('prevMonth').addEventListener('click',()=>shiftMonth(-1));$('nextMonth').addEventListener('click',()=>shiftMonth(1));
    $('editGoal').addEventListener('click',()=>{ $('goalTargetInput').value=state.goal.target; $('goalSavedInput').value=state.goal.saved; openModal('goalBackdrop');});$('closeGoalModal').addEventListener('click',()=>closeModal('goalBackdrop'));$('cancelGoal').addEventListener('click',()=>closeModal('goalBackdrop'));$('goalBackdrop').addEventListener('click',e=>{if(e.target===$('goalBackdrop'))closeModal('goalBackdrop');});$('goalForm').addEventListener('submit',e=>{e.preventDefault();const target=Number($('goalTargetInput').value),saved=Number($('goalSavedInput').value);if(target<=0||saved<0)return toast('Those numbers need a second look.');state.goal={name:'The Birkin Fund',target,saved};closeModal('goalBackdrop');refresh();toast('Dream updated. Manifest responsibly.');});
    $('exportCsv').addEventListener('click',exportCsv);
    document.addEventListener('keydown',e=>{if(e.key==='Escape')['modalBackdrop','recurringBackdrop','categoryBackdrop','goalBackdrop'].forEach(closeModal);});
  }
  function shiftMonth(delta){const {year,month}=monthDate();const d=new Date(year,month+delta,1);state.selectedMonth=monthKey(d.getFullYear(),d.getMonth());save();renderDashboard();}
  function exportCsv(){const rows=[['Date','Description','Type','Category','Status','Amount (EUR)'],...state.transactions.map(t=>[t.date,t.description,t.type,categoryName(t.categoryId),t.status,Number(t.amount).toFixed(2)])];const csv=rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\r\n');const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='pretty-rich-receipts.csv';document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);toast('The receipts are on their way.');}
  setOpeningQuote();
  initGlitterCursor();
  bindEvents();
  // Mark the current in-browser dataset as a demo until the user adds or changes anything.
  renderDashboard();renderTransactions();renderRecurring();renderCategories();updateCategoryOptions();
})();
