'use strict';
// Real agents only. Everything on screen comes from data/agents.json and data/hiring.json.
const SKIN=['#f1c9a5','#d9a06f','#b9794a','#8a5a3a','#f5d5b8'];
const HAIR=['#2b1d14','#5a3a22','#c9a24a','#1b1b1b','#7a2e1f','#8f8f99'];
const SHIRT=['#3b6cff','#e5484d','#30a46c','#f5a524','#8e4ec6','#12a594'];
const COLORS={jobs:'#3b6cff',sellbird:'#e5a00d',hiring:'#3b6cff',marketing:'#e93d82',video:'#f5a524',core:'#12a594',study:'#8e4ec6',errands:'#30a46c'};
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
let DATA=null,HIRING=null,err=null,lastPoll=null,cur='jobs',sel=null;
async function poll(){
  try{
    const r=await fetch('data/agents.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw new Error('agents '+r.status);DATA=await r.json();
    try{const h=await fetch('data/hiring.json?t='+Date.now(),{cache:'no-store'});if(h.ok)HIRING=await h.json()}catch(e){}
    try{const lv=await fetch('data/live.json?t='+Date.now(),{cache:'no-store'});if(lv.ok){const LIVE=await lv.json();
      for(const k in DATA.agents){const d2=LIVE.desks&&LIVE.desks[DATA.agents[k].role];if(d2&&d2.count){DATA.agents[k].count=d2.count;DATA.agents[k].count_at=d2.at}}
      DATA.live_as_of=LIVE.as_of}}catch(e){}
    try{
      const rj=await fetch('https://raw.githubusercontent.com/sujay119/jobs/main/README.md?t='+Date.now(),{cache:'no-store'});
      if(rj.ok){const tx=await rj.text();const m=tx.match(/Latest day:\s*\**(\d{4}-\d{2}-\d{2})\**/i);const a2=tx.match(/(\d+)\s+new roles/i);
        if(a2){const line=a2[1]+' new roles'+(m?' ('+m[1]+')':'');const at=new Date().toISOString();
          for(const k in DATA.agents){const role=DATA.agents[k].role;if(role==='Jobs repo'||role==='Jobs repo publisher'){DATA.agents[k].count=line;DATA.agents[k].count_at=at}}
          DATA.live_as_of=at}}}
    catch(e){}
    err=null;lastPoll=new Date();
    if(!DATA.offices.find(o=>o.id===cur))cur=DATA.offices[0].id;
  }catch(e){err=String(e)}
  render();
}
const IST=(iso,o)=>iso?new Date(iso).toLocaleString('en-IN',Object.assign({timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:false},o||{})):'';
function asOf(iso){if(!iso)return '';const d=new Date(iso),n=new Date(),f=x=>x.toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata'});
  return 'as of '+(f(d)===f(n)?'':d.toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short'})+', ')+IST(iso)+' IST'}
const office=()=>DATA&&DATA.offices.find(o=>o.id===cur);
const agentsOf=o=>o?o.agents.map(k=>DATA.agents[k]):[];
const cv=document.getElementById('office'),cx=cv.getContext('2d');cx.imageSmoothingEnabled=false;
const W=960;let H=560;
function rect(x,y,w,h,c){cx.fillStyle=c;cx.fillRect(Math.round(x),Math.round(y),w,h)}
function person(x,y,seed,typing,t,sleeping){
  const sk=SKIN[hash('s'+seed)%5],hr=HAIR[hash('h'+seed)%6],sh=SHIRT[hash('c'+seed)%6];
  x=Math.round(x);y=Math.round(y);
  rect(x-12,y+34,10,12,'#222a3d');rect(x+2,y+34,10,12,'#222a3d');
  rect(x-14,y+12,28,24,sh);
  const arm=typing?(Math.floor(t*6)%2?4:0):0;
  rect(x-20,y+24+arm,6,18,sh);rect(x+14,y+24+(4-arm),6,18,sh);rect(x-20,y+40+arm,6,5,sk);rect(x+14,y+40+(4-arm),6,5,sk);
  const hy=sleeping?y+2:y-8;
  rect(x-10,hy,20,20,sk);rect(x-11,hy-3,22,9,hr);
  if(!sleeping){rect(x-6,y+2,3,3,'#111');rect(x+3,y+2,3,3,'#111')}else{rect(x-6,hy+9,5,2,'#111');rect(x+2,hy+9,5,2,'#111')}
}
function room(color,dim,t){
  for(let y=100;y<H;y+=40)for(let x=0;x<W;x+=40)rect(x,y,40,40,((x+y)/40)%2?'#1a2233':'#172030');
  rect(0,0,W,100,'#222c42');rect(0,96,W,8,'#0e1420');
  for(let k=0;k<4;k++){const wx=60+k*220;rect(wx,18,120,62,'#0b1220');rect(wx+4,22,112,54,'#1e3a5f');rect(wx+4,22,112,20,'#2d5a8f');rect(wx+58,22,4,54,'#0b1220')}
  rect(430,14,100,6,color);
  const hh=IST((DATA&&DATA.generated_at)||new Date().toISOString());
  rect(880,20,52,52,'#e6ebf5');rect(883,23,46,46,'#0e1420');cx.fillStyle='#e6ebf5';cx.font='bold 12px monospace';cx.textAlign='center';cx.fillText(hh,906,52);
  [[24,130],[920,130],[24,H-60],[920,H-60]].forEach(([px,py])=>{rect(px-8,py+14,16,14,'#7a4b2a');rect(px-10,py-6,20,20,'#2f8f4f');rect(px-5,py-14,10,10,'#3cb371')});
}
function colsFor(n){return n<=5?n:n<=8?4:6}
function layout(n){
  const res=[],cols=Math.max(1,colsFor(n)),rows=Math.ceil(n/cols);
  const cw=(W-80)/cols;
  for(let i=0;i<n;i++){const c=i%cols,r=Math.floor(i/cols);res.push({x:40+cw*(c+0.5),y:rows===1?210:150+r*190})}
  return res;
}
function sizeFor(n){const rows=Math.ceil(n/Math.max(1,colsFor(n)));return Math.max(560,rows<=1?560:150+rows*190+10)}
function drawDesk(L,a,sel,t,idx){
  const {x,y}=L,on=a.state==='active',wait=a.state==='standing_by';
  rect(x-16,y+30,32,20,'#2a3350');
  rect(x-48,y+52,96,34,'#7a5230');rect(x-48,y+52,96,5,'#a06a3c');rect(x-44,y+86,6,12,'#4e3320');rect(x+38,y+86,6,12,'#4e3320');
  rect(x-18,y+38,36,26,'#0b1220');
  rect(x-15,y+41,30,18,on?(Math.floor(t*3)%2?'#1f6feb':'#2f81f7'):wait?'#1c2c4d':'#0d111b');rect(x-3,y+64,6,5,'#0b1220');
  if(on)for(let k=0;k<3;k++)rect(x-12,y+44+k*5,6+((Math.floor(t*2)+k)%4)*4,2,'#9ecbff');
  if(a.state==='active'||a.state==='standing_by')person(x,y+2,a.id,on,t,wait);
  if(wait){cx.fillStyle='#fbbf24';cx.font='bold 12px monospace';cx.textAlign='left';const z=Math.floor(t)%3;cx.fillText('z'.repeat(z+1),x+16,y-6-z*4)}
  cx.textAlign='center';cx.fillStyle=sel?'#fff':'#c8d2e6';cx.font='bold 11px monospace';
  const nm=a.role.length>19?a.role.slice(0,18)+'.':a.role;cx.fillText(nm,x,y+112);
  cx.fillStyle=a.stale?'#fb923c':on?'#4ade80':(wait||a.state==='awaiting')?'#fbbf24':a.state==='disabled'?'#f87171':'#7f8ba3';cx.font='10px monospace';cx.fillText(a.stale?'STALE':on?'WORKING':wait?'STANDING BY':a.state==='awaiting'?'AWAITING SETUP':a.state==='disabled'?'DISABLED':'OFF',x,y+124);if(a.count){cx.fillStyle='#9fb3d9';cx.font='9px monospace';cx.fillText(a.count.length>20?a.count.slice(0,19)+'.':a.count,x,y+136)}
  if(a.roles){cx.font='10px monospace';cx.fillStyle='#9fb3d9';a.roles.forEach((r,k)=>cx.fillText('• '+r,x,y+138+k*13))}
  if(sel){cx.strokeStyle='#3b6cff';cx.lineWidth=2;cx.strokeRect(x-52,y-14,104,a.roles?208:142)}
}

// ---------- Twitter Company: five rooms ----------
const BX=20,BW=720,BH=170,BY=i=>62+i*204,DX=(k)=>BX+72+k*136;
function arrow(x1,y1,x2,y2,col){cx.strokeStyle=col;cx.fillStyle=col;cx.lineWidth=3;cx.beginPath();cx.moveTo(x1,y1);cx.lineTo(x2,y2);cx.stroke();const an=Math.atan2(y2-y1,x2-x1);cx.beginPath();cx.moveTo(x2,y2);cx.lineTo(x2-11*Math.cos(an)+6*Math.sin(an),y2-11*Math.sin(an)-6*Math.cos(an));cx.lineTo(x2-11*Math.cos(an)-6*Math.sin(an),y2-11*Math.sin(an)+6*Math.cos(an));cx.fill()}
function tiny(txt,x,y,col,al){cx.font='10px monospace';cx.fillStyle=col||'#9fb3d9';cx.textAlign=al||'center';cx.fillText(txt,x,y)}
function deskArt(x,y,a,t,sc){
  const on=a.state==='active',wait=a.state==='standing_by';
  cx.save();cx.translate(x,y);cx.scale(sc,sc);
  rect(-16,30,32,20,'#2a3350');rect(-48,52,96,34,'#7a5230');rect(-48,52,96,5,'#a06a3c');rect(-44,86,6,12,'#4e3320');rect(38,86,6,12,'#4e3320');
  rect(-18,38,36,26,'#0b1220');rect(-15,41,30,18,on?(Math.floor(t*3)%2?'#1f6feb':'#2f81f7'):wait?'#1c2c4d':'#0d111b');rect(-3,64,6,5,'#0b1220');
  if(on)for(let k=0;k<3;k++)rect(-12,44+k*5,6+((Math.floor(t*2)+k)%4)*4,2,'#9ecbff');
  if(a.state==='active'||a.state==='standing_by')person(0,2,a.id,on,t,wait);
  cx.restore();
}
function drawRooms(o,t){
  const rooms=o.rooms||[];
  rect(0,0,W,H,'#0e1420');
  cx.fillStyle='#e6ebf5';cx.font='bold 13px monospace';cx.textAlign='center';cx.fillText('PIPELINE: Trend Scout > Prediction > Copywriting > Review (scored with Psychology) > Sujay yes/no',W/2,28);
  tiny('Every desk is a real Instinct agent. Green = working now, grey = off or merged into its lead. Nothing is simulated.',W/2,46,'#7f8ba3');
  const BL='rgba(122,167,255,.9)',YL='rgba(251,191,36,.9)',GR='rgba(74,222,128,.9)';
  // arrows between rooms
  for(let i=0;i<3;i++){const y1=BY(i)+BH+2,y2=BY(i+1)-2;arrow(BX+120,y1,BX+120,y2,BL)}
  tiny('hands off',BX+160,BY(0)+BH+20,BL,'left');tiny('ranked candidates',BX+160,BY(1)+BH+20,BL,'left');tiny('drafts',BX+160,BY(2)+BH+20,BL,'left');
  arrow(BX+300,BY(3)-2,BX+300,BY(2)+BH+2,YL);tiny('fixes',BX+310,BY(2)+BH+20,YL,'left');
  arrow(BX+480,BY(3)+BH+2,BX+480,BY(4)-2,BL);tiny('drafts',BX+490,BY(3)+BH+20,BL,'left');
  arrow(BX+560,BY(4)-2,BX+560,BY(3)+BH+2,GR);tiny('scores',BX+570,BY(3)+BH+26,GR,'left');
  // Sujay box next to Review
  const sx=760,sy=BY(3),sw=180;
  arrow(BX+BW+2,sy+85,sx-2,sy+85,BL);tiny('approved',BX+BW+20,sy+76,BL);
  rect(sx,sy,sw,BH,'#141c2c');cx.strokeStyle='#33415f';cx.lineWidth=2;cx.strokeRect(sx+1,sy+1,sw-2,BH-2);
  cx.fillStyle='#e6ebf5';cx.font='bold 14px monospace';cx.textAlign='center';cx.fillText('SUJAY: YES / NO',sx+sw/2,sy+70);
  tiny('Only drafts that pass',sx+sw/2,sy+95);tiny('Review reach him.',sx+sw/2,sy+109);tiny('Relayed by main.',sx+sw/2,sy+123);tiny('Nothing posts without',sx+sw/2,sy+137);tiny('his approval.',sx+sw/2,sy+151);
  rooms.forEach((rm,i)=>{
    const ag=rm.agents.map(k=>DATA.agents[k]),nOn=ag.filter(a=>a.state==='active').length,nLive=ag.filter(a=>a.state!=='merged').length,y0=BY(i);
    const col=nOn?'#4ade80':'#6b7690';
    for(let yy=0;yy<BH;yy+=30)for(let xx=0;xx<BW;xx+=30)rect(BX+xx,y0+yy,30,30,((xx+yy)/30)%2?(nOn?'#1d2a40':'#161d2c'):(nOn?'#18243a':'#131a28'));
    cx.strokeStyle=col;cx.lineWidth=3;cx.strokeRect(BX+1,y0+1,BW-2,BH-2);
    rect(BX,y0,BW,24,nOn?'#17382a':'#1c2232');
    cx.fillStyle='#e6ebf5';cx.font='bold 12px monospace';cx.textAlign='left';cx.fillText(rm.title,BX+10,y0+16);
    cx.textAlign='right';cx.fillStyle=col;cx.fillText(nOn+' of '+nLive+' working',BX+BW-10,y0+16);
    ag.forEach((a,k)=>{
      const dx=DX(k),on=a.state==='active',wait=a.state==='standing_by',c=on?'#4ade80':wait?'#fbbf24':'#7f8ba3';
      if(a.key===sel){cx.strokeStyle='#3b6cff';cx.lineWidth=2;cx.strokeRect(dx-64,y0+28,128,BH-32)}
      deskArt(dx,y0+32,a,t,0.72);
      if(!on&&!wait){cx.fillStyle=a.state==='merged'?'rgba(5,8,14,.65)':'rgba(5,8,14,.5)';cx.fillRect(dx-60,y0+30,120,80)}
      cx.textAlign='center';cx.fillStyle=on?'#e6ebf5':'#8a96ad';cx.font='bold 11px monospace';cx.fillText(a.role.length>17?a.role.slice(0,16)+'.':a.role,dx,y0+122);
      cx.fillStyle=a.stale?'#fb923c':c;cx.font='bold 10px monospace';cx.fillText(a.stale?'STALE':on?'WORKING':wait?'STANDING BY':a.state==='merged'?'MERGED':'OFF',dx,y0+135);
      const dn=on?(a.doing||'active'):wait?'waiting':a.state==='merged'?'into team lead':'idle';cx.fillStyle=on?'#9fb3d9':'#6b7690';cx.font='9px monospace';cx.fillText(dn.length>22?dn.slice(0,21)+'.':dn,dx,y0+148);
      cx.fillStyle='#6b7690';cx.fillText(a.last_active?'as of '+IST(a.last_active):'',dx,y0+160);
    });
  });
}
function secLayout(o){
  const cols=6,cw=(W-80)/cols;let y=140;const out=[];
  for(const s of (o.sections||[])){
    const n=s.agents.length,rows=Math.max(1,Math.ceil(n/cols)),y0=y;
    out.push({title:s.title,y0,agents:s.agents,pos:s.agents.map((k,i)=>({x:40+cw*((i%cols)+0.5),y:y0+46+Math.floor(i/cols)*190}))});
    y=y0+46+rows*190+8;
  }
  return {sections:out,height:y+16};
}
function drawSections(o,t){
  const L=secLayout(o);
  L.sections.forEach(s=>{
    rect(24,s.y0,W-48,28,'#141d2e');
    const on=s.agents.filter(k=>DATA.agents[k].state==='active').length;
    cx.textAlign='left';cx.fillStyle='#9fb3d9';cx.font='bold 12px monospace';cx.fillText(s.title.toUpperCase()+' ('+s.agents.length+')',38,s.y0+19);
    cx.textAlign='right';cx.fillStyle=on?'#4ade80':'#6b7690';cx.fillText(on+' working',W-38,s.y0+19);
    s.agents.forEach((k,i)=>drawDesk(s.pos[i],DATA.agents[k],k===sel,t,i));
  });
}
function frame(){
  const t=Date.now()/1000;cx.clearRect(0,0,W,H);
  const o=office();
  if(o){const nh=o.sections?secLayout(o).height:(o.id==='twitter'?1075:sizeFor(o.agents.length));if(nh!==cv.height){cv.height=nh;H=nh;cx.imageSmoothingEnabled=false}}
  if(!DATA||!o){cx.fillStyle='#0b0f17';cx.fillRect(0,0,W,H);cx.fillStyle='#8a96ad';cx.font='14px monospace';cx.textAlign='center';cx.fillText(err?'Could not load agent data':'Loading agents...',W/2,H/2);requestAnimationFrame(frame);return}
  if(o.id==='twitter'){drawRooms(o,t);requestAnimationFrame(frame);return}
  if(o.sections&&o.sections.length){drawSections(o,t);requestAnimationFrame(frame);return}
  room(COLORS[o.id]||'#3b6cff',false,t);
  const ag=agentsOf(o),lay=layout(ag.length);
  // real links between agents in this office
  ag.forEach((a,i)=>(a.links||[]).forEach(l=>{const j=ag.findIndex(b=>b.key===l.to);if(j>=0){cx.strokeStyle='rgba(122,167,255,.35)';cx.setLineDash([6,6]);cx.lineWidth=2;cx.beginPath();cx.moveTo(lay[i].x,lay[i].y+60);cx.lineTo(lay[j].x,lay[j].y+60);cx.stroke();cx.setLineDash([]);{const x1=lay[i].x,y1=lay[i].y+60,x2=lay[j].x,y2=lay[j].y+60,an=Math.atan2(y2-y1,x2-x1),mx=(x1+x2)/2,my=(y1+y2)/2;cx.fillStyle='rgba(122,167,255,.8)';cx.beginPath();cx.moveTo(mx+10*Math.cos(an),my+10*Math.sin(an));cx.lineTo(mx-8*Math.cos(an)+7*Math.sin(an),my-8*Math.sin(an)-7*Math.cos(an));cx.lineTo(mx-8*Math.cos(an)-7*Math.sin(an),my-8*Math.sin(an)+7*Math.cos(an));cx.fill()}}}));
  ag.forEach((a,i)=>drawDesk(lay[i],a,a.key===sel,t,i));
  if(!ag.length){cx.fillStyle='rgba(5,8,14,.72)';cx.fillRect(0,100,W,H-100);cx.fillStyle='#e6ebf5';cx.font='bold 20px monospace';cx.textAlign='center';cx.fillText('OFFICE EMPTY',W/2,290);cx.fillStyle='#8a96ad';cx.font='13px monospace';cx.fillText('No agent has ever worked in this office.',W/2,318)}
  requestAnimationFrame(frame);
}
cv.addEventListener('click',e=>{const o=office();if(!o)return;const r=cv.getBoundingClientRect(),mx=(e.clientX-r.left)*W/r.width,my=(e.clientY-r.top)*cv.height/r.height;
  if(o.id==='twitter'){(o.rooms||[]).forEach((rm,ri)=>rm.agents.forEach((k,ki)=>{if(Math.abs(mx-DX(ki))<64&&my>=BY(ri)+28&&my<=BY(ri)+BH){sel=k;render()}}));return}
  const ag=agentsOf(o);let best=-1,bd=1e9;
  if(o.sections){secLayout(o).sections.forEach(s=>s.pos.forEach((L,i)=>{const d=Math.hypot(mx-L.x,my-(L.y+60));if(d<bd){bd=d;best=ag.indexOf(s.agents[i])}}))}
  else{const lay=layout(ag.length);lay.forEach((L,i)=>{const d=Math.hypot(mx-L.x,my-(L.y+60));if(d<bd){bd=d;best=i}})}
  if(bd<90){sel=ag[best].key;render()}});
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
const SL={active:'Working now',standing_by:'Standing by',off:'Off',awaiting:'Awaiting setup',disabled:'Disabled',merged:'Merged into lead'};
function render(){
  document.getElementById('clock').textContent=DATA?('Data as of '+IST(DATA.generated_at)+' IST'):'Loading';
  if(!DATA){document.getElementById('polled').textContent=err?'Data load failed ('+err+').':'';return}
  const o=office();
  document.getElementById('tabs').innerHTML=DATA.offices.map(x=>`<button class="${x.id===cur?'on':''}" data-k="${x.id}">${esc(x.tab||x.title.replace(' Office','').replace(' Agency',''))} (${x.agents.filter(k=>DATA.agents[k].state!=='merged').length})${x.paused?' · paused':''}</button>`).join('');
  document.getElementById('oname').textContent=o.title+(o.paused?' (paused)':'');
  document.getElementById('odesc').innerHTML=esc(o.desc)+(o.paused?` <span style="display:inline-block;padding:2px 8px;border:1px solid #f5a524;color:#f5a524;border-radius:3px;font-size:11px;vertical-align:middle">PAUSED</span><br><span style="color:#f5a524;font-size:12px">${esc(o.paused_note||'')}</span>`:'');
  const ag=agentsOf(o);
  if(!ag.find(a=>a.key===sel))sel=ag.length?ag[0].key:null;
  const cnt=s=>ag.filter(a=>a.state===s).length;
  document.getElementById('stats').innerHTML=`<div class="stat"><b>${ag.filter(a=>a.state!=='merged').length}</b><span>${o.unit||'real agents'}${cnt('merged')?' ('+cnt('merged')+' merged into leads)':''}</span></div><div class="stat"><b>${cnt('active')}</b><span>working now</span></div><div class="stat"><b>${cnt('standing_by')}</b><span>standing by</span></div><div class="stat"><b>${cnt('off')}</b><span>off</span></div>${cnt('awaiting')?`<div class="stat"><b>${cnt('awaiting')}</b><span>awaiting setup</span></div>`:''}${cnt('disabled')?`<div class="stat"><b>${cnt('disabled')}</b><span>disabled</span></div>`:''}`;
  document.getElementById('roster').innerHTML=ag.length?ag.map(a=>`<div class="card ${a.key===sel?'sel':''} ${a.state==='off'?'offc':''}" data-k="${a.key}"><div class="n"><b><span class="dot ${a.state==='active'?'on':(a.state==='standing_by'||a.state==='awaiting')?'wait':'off'}"></span>${esc(a.role)}</b><span class="tag real">${a.stale?'STALE':SL[a.state]}</span></div><div class="r">${esc(a.name)}</div>${a.url?`<div style="margin:2px 0 4px"><a href="${esc(a.url)}" target="_blank" rel="noopener" style="color:#7aa7ff;font-size:12px;text-decoration:none">${esc(a.url_label||a.url)}</a></div>`:''}<div class="t">${esc(a.status)}</div><div class="asof">${esc(asOf(a.status_as_of))}</div>${a.roles?`<div class="links">${a.roles.map(r=>`<span>${esc(r)}</span>`).join('')}</div>`:''}</div>`).join(''):`<div class="empty">This office is off. No agent exists for it right now, and nothing is simulated to fill it.</div>`;
  const a=ag.find(x=>x.key===sel);
  document.getElementById('agentpanel').innerHTML=a?`<h3>${esc(a.role)}</h3><div class="r" style="color:#7f8ba3;font-size:12px">${esc(a.name)}</div><p>${esc(a.about)}</p>${a.roles?`<div class="links">5 roles: ${a.roles.map(r=>`<span>${esc(r)}</span>`).join('')}</div><div style="font-size:11px;color:#7f8ba3;margin:4px 0 8px">${esc(a.roles_note||'')}</div>`:''}<div>${esc(a.status)} <small style="color:#7f8ba3">${esc(asOf(a.status_as_of))}</small></div>`+
    (a.url?`<div style="margin-top:6px"><a href="${esc(a.url)}" target="_blank" rel="noopener" style="color:#7aa7ff;font-size:12px">${esc(a.url_label||a.url)}</a></div>`:'')+
    (a.last_active?`<div style="margin-top:6px;color:#aab6cc;font-size:12px">Last activity: ${esc(IST(a.last_active,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hour12:false}))} IST</div>`:'')+
    (a.next_wake?`<div style="color:#aab6cc;font-size:12px">Next scheduled run: ${esc(IST(a.next_wake,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hour12:false}))} IST</div>`:'')+
    ((a.links||[]).length?`<div class="links">Connected to: ${a.links.map(l=>{const t=DATA.agents[l.to];return `<span>${esc(t?t.role:l.to==='ledger'?'contacts ledger':l.to)}: ${esc(l.label)}</span>`}).join('')}</div>`:''):`<h3>No agents here</h3><p>This office is off.</p>`;
  const feed=DATA.feed.filter(f=>cur==='core'||f.agent===(ag[0]&&ag[0].key)||ag.some(x=>x.key===f.agent));
  document.getElementById('feed').innerHTML=(feed.length?feed:[]).map(f=>{const x=DATA.agents[f.agent];return `<li><b>${esc(x?x.role:f.agent)}</b> ${esc(f.text)}<small>${esc(asOf(f.at))}</small></li>`}).join('')||'<li>No recent reports for this office.</li>';
  const L=document.getElementById('ledger');
  if(o.ledger&&HIRING){
    const days=Object.entries(HIRING.days),mx=Math.max(...days.map(d=>d[1]));
    const recent=HIRING.contacts.slice(-8).reverse();
    L.hidden=false;L.innerHTML=`<h3>Real contacts ledger <span class="tag real">REAL</span></h3><div style="color:#8a96ad;font-size:12px">${HIRING.total} contacts logged by the daily leads agent for job outreach. Emails masked.</div><div class="bars">${days.map(d=>`<div title="${d[0]}: ${d[1]}" style="height:${Math.max(4,d[1]/mx*100)}%"><span>${d[1]}</span></div>`).join('')}</div><div class="bl">${days.map(d=>`<span>${d[0].slice(8)}</span>`).join('')}</div><table style="margin-top:10px"><tr><th>Date</th><th>Contact</th><th>Company</th><th>Location</th></tr>${recent.map(c=>`<tr><td>${esc(c.date)}</td><td>${esc(c.name)}</td><td>${esc(c.company)}</td><td>${esc(c.loc)}</td></tr>`).join('')}</table>`;
  }else L.hidden=true;
  document.getElementById('polled').textContent=err?('Data load failed ('+err+'), showing last known data.'):(lastPoll?('Page last checked for new data '+lastPoll.toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata'})+' IST.'):'');
}
document.addEventListener('click',e=>{
  const b=e.target.closest('#tabs button');if(b){cur=b.dataset.k;sel=null;location.hash=cur;render();return}
  const c=e.target.closest('.card');if(c){sel=c.dataset.k;render()}
});
if(location.hash)cur=location.hash.slice(1);if(cur==='hiring')cur='jobs';
render();poll();setInterval(poll,60000);setInterval(render,15000);requestAnimationFrame(frame);
