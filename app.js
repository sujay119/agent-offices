'use strict';
// ---------- tiny deterministic helpers ----------
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0}
function rnd(seed){let t=hash(String(seed));t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
const pick=(a,seed)=>a[Math.floor(rnd(seed)*a.length)];
const fill=(s,seed)=>s.replace(/\{(\d+)-(\d+)\}/g,(m,a,b)=>+a+Math.floor(rnd(seed+m)*(+b-+a+1)));

// ---------- offices ----------
const SKIN=['#f1c9a5','#d9a06f','#b9794a','#8a5a3a','#f5d5b8'];
const HAIR=['#2b1d14','#5a3a22','#c9a24a','#1b1b1b','#7a2e1f','#8f8f99'];
const SHIRT=['#3b6cff','#e5484d','#30a46c','#f5a524','#8e4ec6','#12a594','#e93d82','#6e56cf','#0091ff','#ff7a45'];
function A(name,role,tasks,period){return{name,role,tasks,period}}

const OFFICES={
hiring:{title:'Startup & Hiring Office',desc:'Finds small funded startups, verifies public founder emails, ranks junior-friendly roles. REAL tag = rows from the actual daily pipeline.',color:'#3b6cff',cols:6,
 agents:[
 A('Mira','Chief of Staff',['Reviewing today\'s batch against the 50-100/day target','Drafting the morning summary for Sujay','Re-prioritising pools by email yield'],41),
 A('Scout','YC Batch Scanner',['Searching F26/W26 company pages for new launches','Opening a YC company page to look for founder emails','Scanning "recently funded" lists'],33),
 A('Kavi','Lead Sourcer',['Sorting workbook startups by size and funding','Looking for small teams (1-10 people)','Matching companies to the India + overseas mix'],37),
 A('Vera','Email Verifier','REAL',29),
 A('Rohan','Role-Fit Analyst','REALROLE',35),
 A('Dedupe','Ledger Clerk',['Checking new emails against every prior ledger','Removing a duplicate address','Updating the running address count'],27),
 A('Priya','India-Match Specialist',['Reading a posting for India-based roles','Checking INR salary bands','Flagging remote-from-India roles'],39),
 A('Finn','Funding Tracker',['Checking when the last round closed','Noting YC batch and team size','Skipping a company past 50 people'],31),
 A('Zed','Shared-Inbox Filter',['Rejecting info@ and hello@ addresses','Looking for a named founder instead of a shared inbox','Logging a shared inbox as excluded'],43),
 A('Noor','Outreach Drafter',['Drafting a short, specific note for a junior-fit role','Tailoring an intro to the company\'s launch post','Checking tone: no hype, one clear ask'],47),
 A('Pixel','PDF Report Builder',['Laying out the daily contacts table','Visually checking page 3 of the PDF','Embedding the email source list'],45),
 A('Aria','Re-verification Officer',['Re-opening a 5-day-old source page','Confirming a founder email is still published','Marking a lead as stale'],49)],
 outs:{}},
marketing:{title:'Online Marketing Office',desc:'Plans and ships Vadsen AI marketing: SEO, social, email, community. All activity here is simulated until real accounts are wired.',color:'#e93d82',cols:6,
 agents:[
 A('Dana','Head of Growth',['Reviewing the weekly funnel: visits to demo calls','Re-ranking channel bets by cost per demo','Setting this week\'s launch checklist'],40),
 A('Seo','SEO Strategist',['Mapping an "ElevenLabs alternatives" cluster','Auditing 14 pages for missing FAQ blocks','Planning programmatic pages for city + industry'],36),
 A('Kira','Keyword Researcher',['Pulling {40-180} long-tail voice-agent keywords','Clustering "Hindi AI calling agent" terms','Scoring keyword difficulty'],30),
 A('Leo','Content Writer',['Drafting "What is a voice AI agent?" ({900-1800} words)','Editing a comparison post','Writing a customer-success case outline'],44),
 A('Xena','X / Twitter Manager',['Writing a launch thread with a live-call demo','Scheduling {3-6} posts for tomorrow','Replying to a founder asking about per-minute cost'],28),
 A('Link','LinkedIn Ghostwriter',['Drafting a founder post on support costs','Turning a demo clip into a carousel','Rewriting a hook 3 ways'],38),
 A('Mailo','Email Campaign Manager',['Segmenting a list for the demo invite','Writing subject lines (A/B)','Checking spam score on a draft'],42),
 A('Reddo','Community Scout',['Finding threads asking for support automation','Drafting a helpful (non-spam) reply','Logging a subreddit\'s self-promo rules'],34),
 A('Ad','Ad Creative Analyst',['Comparing {4-9} ad hooks by watch time','Rejecting a claim we cannot prove','Briefing a new creative test'],46),
 A('Metric','Analytics Analyst',['Reading the weekly traffic snapshot','Tagging UTM links for a campaign','Spotting the top landing page'],32),
 A('Conv','Landing-Page CRO',['Testing a shorter hero headline','Adding a Rs/min calculator block','Reviewing mobile layout'],48),
 A('Pr','Outreach & PR',['Listing newsletters that cover voice AI','Drafting a podcast guest pitch','Checking a journalist\'s recent beat'],50)],
 outs:{}},
video:{title:'Video Creation Agency',desc:'A virtual production crew: concept to final export. All activity here is simulated; no real client video is being made.',color:'#f5a524',cols:7,
 agents:[
 A('Jules','Executive Producer',['Approving the budget and timeline','Reviewing the client brief','Signing off on the rough cut schedule'],42),
 A('Orson','Director',['Blocking the opening shot','Choosing the hero angle for the demo scene','Giving notes on take {2-9}'],38),
 A('Sloane','Screenwriter',['Writing a {30-60}s launch-video script','Tightening the hook to 3 seconds','Adding a voiceover line'],34),
 A('Frida','Storyboard Artist',['Sketching frame {8-24} of the storyboard','Revising the transition board','Marking camera moves'],36),
 A('Roger','DOP / Cinematographer',['Planning lens and lighting for the interior set','Setting exposure for a night scene','Choosing 24fps vs 30fps'],40),
 A('Pam','Production Manager',['Booking the shoot day','Updating the call sheet','Tracking props and assets'],44),
 A('Eddie','Video Editor',['Assembling the rough cut ({20-45}s so far)','Trimming dead air between lines','Syncing cuts to the beat'],30),
 A('Colette','Colorist',['Grading the hero shot to a teal-orange look','Matching skin tones across 6 clips','Applying a film LUT'],35),
 A('Beat','Music Composer',['Composing a {90-130} BPM bed','Layering a rising synth for the reveal','Mixing a sting for the logo'],37),
 A('Sonny','Sound Designer',['Adding whooshes for transitions','Cleaning room noise from the VO','Balancing music against voice'],33),
 A('Mo','Motion Graphics',['Animating the lower-third','Building the logo reveal','Easing the stat counter animation'],41),
 A('Vex','VFX Artist',['Tracking a screen replacement','Removing a mic from frame','Compositing a glow'],47),
 A('Lang','Subtitles & Localisation',['Timing English subtitles','Translating captions to Hindi','Checking line breaks for mobile'],39),
 A('Quinn','QC Reviewer',['Checking export at 1080x1920 for Reels','Flagging a 2-frame flash','Verifying loudness is -14 LUFS'],45)],
 outs:{}}
};
const VIDEO_OUT=['rough_cut_v{2-6}.mp4 ({20-60}s)','shotlist.pdf ({6-14} shots)','grade_v{1-4}.cube','score_v{1-3}.wav','storyboard_{1-3}.png','vo_take{2-9}.wav','call_sheet.pdf','captions_en.srt'];
const MKT_OUT=['draft_post.md','thread_{5-9}_tweets.md','keywords_{40-180}.csv','ab_test_plan.md','utm_sheet.csv','email_v{1-4}.html','outline.md','audit_{8-30}_issues.md'];
const HIR_OUT=['batch_notes.md','pool_yield.csv','source_check.log','roles_ranked.csv','draft_note.md','report_page_{2-6}.png','dedupe_report.txt'];
OFFICES.video.agents.forEach(a=>a.files=VIDEO_OUT);
OFFICES.marketing.agents.forEach(a=>a.files=MKT_OUT);
OFFICES.hiring.agents.forEach(a=>a.files=HIR_OUT);

let HIRING=null,hiringErr=null,lastPoll=null;
async function pollHiring(){
  try{const r=await fetch('data/hiring.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw new Error(r.status);HIRING=await r.json();hiringErr=null;lastPoll=new Date();}
  catch(e){hiringErr=String(e)}
  render();
}

// ---------- activity model (deterministic from wall clock) ----------
function agentState(off,a,i,now){
  const p=a.period*1000, b=Math.floor(now/p), ph=(now%p)/p;
  const seed=off+'|'+a.name+'|'+b;
  return {b,ph,seed,...describe(off,a,i,b,seed)};
}
function describe(off,a,i,b,seed){
  let real=false,task,out,ref=null;
  if(a.tasks==='REAL'||a.tasks==='REALROLE'){
    const list=HIRING&&HIRING.contacts;
    if(list&&list.length){
      let c=list[Math.floor(rnd(seed)*list.length)];
      if(a.tasks==='REALROLE'){const j=list.filter(x=>x.category!=='exploratory');if(j.length)c=j[Math.floor(rnd(seed)*j.length)];}
      real=true;ref=c;
      task=a.tasks==='REAL'?`Verified public email for ${c.name||'founder'} at ${c.company}`:`Ranked ${c.company} (${c.category}) for junior fit`;
      out=a.tasks==='REAL'?`${c.email} · source page checked ${c.date}`:`${c.company}: ${c.role||'contact'} · ${c.loc||'location n/a'} · ${c.category}`;
    }else{task='Waiting for pipeline data';out='data/hiring.json not loaded yet'}
  }else{
    task=fill(pick(a.tasks,seed+'t'),seed);
    out=fill(pick(a.files,seed+'f'),seed);
  }
  return{real,task,out,ref};
}
function status(s){ // walking window: first 45% of a period when bucket%3==0
  const w=hash(s.seed)%3===0; if(!w)return{walk:false,u:0};
  const u=s.ph/0.5; return u<1?{walk:true,u}:{walk:false,u:0};
}

// ---------- canvas scene ----------
const cv=document.getElementById('office'),cx=cv.getContext('2d');cx.imageSmoothingEnabled=false;
let cur='hiring',sel=0;
const W=960,H=560;
function layout(o){
  const off=OFFICES[o],n=off.agents.length,cols=off.cols,rows=Math.ceil(n/cols);
  const cw=(W-60)/cols,res=[];
  for(let i=0;i<n;i++){const c=i%cols,r=Math.floor(i/cols);res.push({x:30+cw*c+cw/2,y:rows===2?170+r*190:200+r*200,w:cw});}
  return res;
}
function rect(x,y,w,h,c){cx.fillStyle=c;cx.fillRect(Math.round(x),Math.round(y),w,h)}
function person(x,y,i,walk,t,seated,dir){
  const sk=SKIN[hash('s'+i)%5],hr=HAIR[hash('h'+i)%6],sh=SHIRT[(hash('c'+i))%10];
  const bob=walk?Math.floor(t*8)%2*3:0,leg=walk?(Math.floor(t*8)%2?4:-4):0;
  x=Math.round(x);y=Math.round(y)-bob;
  rect(x-12,y+34,10,12,'#222a3d');rect(x+2,y+34+(walk?Math.abs(leg)/2:0),10,12,'#222a3d');
  if(walk){rect(x-12+leg,y+44,10,5,'#10131c');rect(x+2-leg,y+44,10,5,'#10131c')}
  rect(x-14,y+12,28,24,sh);
  const arm=seated?(Math.floor(t*6+i)%2?4:0):(walk?leg/2:0);
  rect(x-20,y+14+(seated?10+arm:0),6,18,sh);rect(x+14,y+14+(seated?10+(4-arm):0),6,18,sh);
  rect(x-20,y+30+(seated?10+arm:0),6,5,sk);rect(x+14,y+30+(seated?10+(4-arm):0),6,5,sk);
  rect(x-10,y-8,20,20,sk);rect(x-11,y-11,22,9,hr);
  if(dir>=0){rect(x-6,y+2,3,3,'#111');rect(x+3,y+2,3,3,'#111')}
}
function drawRoom(color,title,t){
  for(let y=100;y<H;y+=40)for(let x=0;x<W;x+=40)rect(x,y,40,40,((x+y)/40)%2?'#1a2233':'#172030');
  rect(0,0,W,100,'#222c42');rect(0,96,W,8,'#0e1420');
  for(let k=0;k<4;k++){const wx=60+k*220;rect(wx,18,120,62,'#0b1220');rect(wx+4,22,112,54,'#1e3a5f');rect(wx+4,22,112,20,'#2d5a8f');rect(wx+58,22,4,54,'#0b1220')}
  rect(430,14,100,6,color);cx.fillStyle='#e6ebf5';cx.font='bold 14px monospace';cx.textAlign='center';
  const d=new Date(t),hh=String(d.getHours()).padStart(2,'0'),mm=String(d.getMinutes()).padStart(2,'0');
  // wall clock
  rect(880,20,52,52,'#e6ebf5');rect(883,23,46,46,'#0e1420');cx.fillStyle='#e6ebf5';cx.font='bold 12px monospace';cx.fillText(hh+':'+mm,906,52);
  // output board
  rect(420,290,120,40,'#0e1420');rect(424,294,112,32,color);cx.fillStyle='#fff';cx.font='bold 11px monospace';cx.fillText('OUTPUT BOARD',480,314);
  // plants
  [[24,130],[920,130],[24,500],[920,500]].forEach(([px,py])=>{rect(px-8,py+14,16,14,'#7a4b2a');rect(px-10,py-6,20,20,'#2f8f4f');rect(px-5,py-14,10,10,'#3cb371')});
}
function drawDesk(L,i,st,isSel,t,off){
  const {x,y}=L,a=OFFICES[off].agents[i];
  const stt=status(st);
  const home={x:x,y:y};
  // chair
  rect(x-16,y+30,32,20,'#2a3350');
  // desk
  rect(x-48,y+52,96,34,'#7a5230');rect(x-48,y+52,96,5,'#a06a3c');rect(x-44,y+86,6,12,'#4e3320');rect(x+38,y+86,6,12,'#4e3320');
  // monitor
  const glow=!stt.walk;rect(x-18,y+38,36,26,'#0b1220');rect(x-15,y+41,30,18,glow?(Math.floor(t*3+i)%2?'#1f6feb':'#2f81f7'):'#1c2540');rect(x-3,y+64,6,5,'#0b1220');
  if(glow){for(let k=0;k<3;k++)rect(x-12,y+44+k*5,6+((Math.floor(t*2)+k+i)%4)*4,2,'#9ecbff')}
  rect(x+22,y+62,12,8,'#e6ebf5');// keyboard-ish / mug
  if(!stt.walk)person(x,y+2,i,false,t,true,1);
  // label
  cx.textAlign='center';cx.fillStyle=isSel?'#fff':'#c8d2e6';cx.font='bold 12px monospace';cx.fillText(a.name,x,y+112);
  cx.fillStyle='#7f8ba3';cx.font='10px monospace';cx.fillText(a.role.length>18?a.role.slice(0,17)+'.':a.role,x,y+124);
  if(isSel){cx.strokeStyle='#3b6cff';cx.lineWidth=2;cx.strokeRect(x-52,y-14,104,142)}
  return stt;
}
function walkerPos(L,u){
  const board={x:480,y:250};
  const aisle=L.y>300?270:315; // roughly between rows
  const pts=[{x:L.x,y:L.y+2},{x:L.x,y:aisle},{x:board.x-40+(L.x<480?0:80),y:aisle},{x:board.x-40+(L.x<480?0:80),y:aisle}];
  // out 0-.45, wait .45-.55, back .55-1
  let f;if(u<.45)f=u/.45;else if(u<.55)f=1;else f=1-(u-.55)/.45;
  const segs=[0,.35,.75,1];let p=f*1;
  for(let k=0;k<3;k++){if(f<=segs[k+1]){const q=(f-segs[k])/(segs[k+1]-segs[k]);return{x:pts[k].x+(pts[k+1].x-pts[k].x)*q,y:pts[k].y+(pts[k+1].y-pts[k].y)*q,moving:f>0&&f<1&&!(u>=.45&&u<.55)}}}
  return{x:pts[3].x,y:pts[3].y,moving:false};
}
function frame(){
  const t=Date.now(),ts=t/1000;const off=OFFICES[cur],lay=layout(cur);
  cx.clearRect(0,0,W,H);drawRoom(off.color,off.title,t);
  const states=off.agents.map((a,i)=>agentState(cur,a,i,t));
  const walkers=[];
  off.agents.forEach((a,i)=>{const stt=drawDesk(lay[i],i,states[i],i===sel,ts,cur);if(stt.walk)walkers.push([i,stt.u])});
  walkers.forEach(([i,u])=>{const p=walkerPos(lay[i],u);person(p.x,p.y,i,p.moving,ts,!1,1);
    cx.textAlign='center';cx.fillStyle='#fff';cx.font='bold 11px monospace';cx.fillText(off.agents[i].name,p.x,p.y+62)});
  // speech bubbles: 3 rotating agents
  const slot=Math.floor(t/4000);
  for(let k=0;k<3;k++){const i=(hash(cur+slot+k)%off.agents.length);const s=states[i];bubble(i,lay[i],s,walkers,t)}
  if(sel>=0)bubble(sel,lay[sel],states[sel],walkers,t,true);
  requestAnimationFrame(frame);
}
function bubble(i,L,s,walkers,t,force){ 
  const w=walkers.find(x=>x[0]===i);let x=L.x,y=L.y-28;if(w){const p=walkerPos(L,w[1]);x=p.x;y=p.y-24}
  y=Math.max(y,34);let txt=s.task;if(txt.length>34)txt=txt.slice(0,33)+'…';
  cx.font='11px monospace';const bw=Math.min(cx.measureText(txt).width+16,260);
  let bx=Math.max(4,Math.min(W-bw-4,x-bw/2));
  rect(bx,y-18,bw,20,'#f4f6fb');rect(x-3,y+2,6,5,'#f4f6fb');
  cx.fillStyle='#0b1220';cx.textAlign='left';cx.fillText(txt,bx+8,y-4);
  if(s.real){rect(bx+bw-30,y-24,30,8,'#16a34a');cx.fillStyle='#fff';cx.font='bold 8px monospace';cx.fillText('REAL',bx+bw-26,y-17)}
}
cv.addEventListener('click',e=>{
  const r=cv.getBoundingClientRect(),mx=(e.clientX-r.left)*W/r.width,my=(e.clientY-r.top)*H/r.height;
  const lay=layout(cur);let best=-1,bd=1e9;lay.forEach((L,i)=>{const d=Math.hypot(mx-L.x,my-(L.y+60));if(d<bd){bd=d;best=i}});
  if(bd<90){sel=best;render()}
});

// ---------- DOM ----------
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function render(){
  const off=OFFICES[cur],t=Date.now();
  document.getElementById('tabs').innerHTML=Object.entries(OFFICES).map(([k,o])=>`<button class="${k===cur?'on':''}" data-k="${k}">${esc(o.title.replace(' Office','').replace(' Agency',''))}</button>`).join('');
  document.getElementById('oname').textContent=off.title;document.getElementById('odesc').textContent=off.desc;
  const states=off.agents.map((a,i)=>agentState(cur,a,i,t));
  // sim counter: tasks finished since epoch (fixed schedule)
  const EPOCH=Date.UTC(2026,11,5,8,0,0);
  const done=off.agents.reduce((s,a)=>s+Math.floor((t-EPOCH)/(a.period*1000)),0);
  const real=HIRING&&cur==='hiring';
  document.getElementById('stats').innerHTML=
    `<div class="stat"><b>${off.agents.length}</b><span>agents online</span></div>`+
    `<div class="stat"><b>${done.toLocaleString()}</b><span>tasks done <span class="tag sim">SIM</span></span></div>`+
    (real?`<div class="stat"><b>${HIRING.total}</b><span>contacts on file <span class="tag real">REAL</span></span></div><div class="stat"><b>${Object.keys(HIRING.days).length}</b><span>daily batches <span class="tag real">REAL</span></span></div>`:'');
  document.getElementById('roster').innerHTML=off.agents.map((a,i)=>{const s=states[i],w=status(s).walk;
    return `<div class="card ${i===sel?'sel':''}" data-i="${i}"><div class="n"><b><span class="dot ${w?'walk':''}"></span>${esc(a.name)}</b>${s.real?'<span class="tag real">REAL</span>':'<span class="tag sim">SIM</span>'}</div><div class="r">${esc(a.role)}</div><div class="t">${w?'Walking to the output board: ':''}${esc(s.task)}</div></div>`}).join('');
  const s=states[sel],a=off.agents[sel];
  document.getElementById('agentpanel').innerHTML=`<h3>${esc(a.name)} · ${esc(a.role)}</h3><div>${s.real?'<span class="tag real">REAL</span>':'<span class="tag sim">SIM</span>'} Now: ${esc(s.task)}</div><div class="out">output: ${esc(s.out)}</div>`+
    (s.ref&&s.ref.source?`<div style="margin-top:6px"><a style="color:#7aa7ff" target="_blank" rel="noopener" href="${esc(s.ref.source)}">source page</a></div>`:'');
  // feed: last completed task per agent, 3 buckets back
  const ev=[];
  off.agents.forEach((a,i)=>{const p=a.period*1000,b=Math.floor(t/p);for(let k=1;k<=3;k++){const bb=b-k,sd=cur+'|'+a.name+'|'+bb;const d=describe(cur,a,i,bb,sd);ev.push({at:(bb+1)*p,a,...d})}});
  ev.sort((x,y)=>y.at-x.at);
  document.getElementById('feed').innerHTML=ev.slice(0,24).map(e=>{const age=Math.max(1,Math.round((t-e.at)/1000));
    return `<li><b>${esc(e.a.name)}</b> <span class="tag ${e.real?'real':'sim'}">${e.real?'REAL':'SIM'}</span> ${esc(e.task)}<small>→ ${esc(e.out)} · ${age<60?age+'s':Math.round(age/60)+'m'} ago</small></li>`}).join('');
  document.getElementById('polled').textContent=hiringErr?('Data poll failed ('+hiringErr+'), showing last known data.'):(lastPoll?('Last data poll '+lastPoll.toLocaleTimeString('en-IN')+'.'):'');
  const ist=new Date(t+ (330+new Date().getTimezoneOffset())*60000);
  document.getElementById('clock').textContent=String(ist.getHours()).padStart(2,'0')+':'+String(ist.getMinutes()).padStart(2,'0')+' IST · open 24/7';
}
document.addEventListener('click',e=>{
  const b=e.target.closest('#tabs button');if(b){cur=b.dataset.k;sel=0;location.hash=cur;render();return}
  const c=e.target.closest('.card');if(c){sel=+c.dataset.i;render()}
});
if(OFFICES[location.hash.slice(1)])cur=location.hash.slice(1);
render();pollHiring();setInterval(pollHiring,60000);setInterval(render,3000);requestAnimationFrame(frame);
