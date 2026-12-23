// All values are copied from Tables I and II, Fig. 3 and Sections III and V of the published paper.
(() => {
const D = [ // name, regime, validation mean, SD, 2026 mean, SD, gap, kept (%)
 ['ResNet50','full',93.02,.34,43.82,1.44,49.20,47.11],['ResNet50','frozen',80.83,.35,39.24,.49,41.59,48.54],
 ['DenseNet121','full',92.86,.25,44.94,1.85,47.92,48.40],['DenseNet121','frozen',74.12,.58,36.48,1.61,37.64,49.22],
 ['EfficientNet-B0','full',92.30,.30,44.64,1.04,47.65,48.37],['EfficientNet-B0','frozen',78.96,.39,33.32,.72,45.63,42.21],
 ['DINOv2','full',85.04,.99,38.03,1.03,47.01,44.73],['DINOv2','frozen',81.74,.64,47.11,1.32,34.63,57.65]
].map(([m,r,v,vs,t,ts,g,k]) => ({m,r,v,vs,t,ts,g,k,n:`${m}, ${r==='full'?'all weights':'frozen'}`}));
const H2 = [['EfficientNet-B0',11.32,10.35,12.29],['DenseNet121',8.46,6.47,10.45],['ResNet50',4.59,3.45,5.72],['DINOv2',-9.08,-10.07,-8.08]];
const SIM = {SSIM:{u:'',max:1,d:3,rows:[['Within 2021–2025',.872],['Within 2026',.791],['Across the boundary',.418]],
  note:'Structural similarity falls by 52.06% across the year boundary. Pairs within 2026 fall by 9.29%.'},
 PSNR:{u:' dB',max:35,d:2,rows:[['Within 2021–2025',31.84],['Within 2026',28.57],['Across the boundary',18.92]],
  note:'Peak signal-to-noise ratio falls by 40.58% across the year boundary. Pairs within 2026 fall by 10.27%.'}};
const CL = ['Brown spot','Healthy','Rice blast','Rice tungro'];
const CM = [[70.2,8.2,3.5,18.1],[9.6,78.7,3.5,8.2],[72.7,5.9,9.2,12.2],[49.6,2.4,5.8,42.3]];
const CN = ['The model recovers most brown spot images.','Healthy leaves are the easiest class in 2026.',
 'Most blast images are labeled brown spot, and fewer than one in ten is recognized.','About half of the tungro images are labeled brown spot.'];
const $ = s => document.querySelector(s), f = (x,d=2) => x.toFixed(d), NS='http://www.w3.org/2000/svg';
const el = (t,a={},p,txt) => { const e=document.createElementNS(NS,t); for(const k in a) e.setAttribute(k,a[k]); if(txt!=null) e.textContent=txt; if(p) p.append(e); return e; };
const h = (t,c,txt,p) => { const e=document.createElement(t); if(c) e.className=c; if(txt!=null) e.textContent=txt; if(p) p.append(e); return e; };
const col = r => r==='full'?'var(--full)':'var(--frozen)';
function seg(box, cb){ box.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return;
  b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b)); cb(b.parentNode.dataset.k,b.dataset.v); }); }
function tip(box,g,lines){ const t=box.querySelector('.tip');
  const show=e=>{ t.replaceChildren(); lines.forEach((l,i)=>h(i?'div':'b','',l,t)); t.classList.add('on');
    const R=box.getBoundingClientRect(), q=g.getBoundingClientRect(), x=e.clientX!=null&&e.type!=='focus'?e.clientX-R.left:R.width/2;
    t.style.left=Math.max(0,Math.min(x+14,R.width-t.offsetWidth))+'px'; t.style.top=(q.bottom-R.top+4)+'px'; };
  g.addEventListener('pointermove',show); g.addEventListener('focus',show);
  g.addEventListener('pointerleave',()=>t.classList.remove('on')); g.addEventListener('blur',()=>t.classList.remove('on')); }

// 1. Choose a model from validation scores
const best=D.reduce((a,b)=>b.t>a.t?b:a), rank=d=>1+D.filter(x=>x.t>d.t).length;
function game(){ const c=$('#cards'); c.replaceChildren(); $('#msg').textContent='Choose one of the eight models. Only its validation score is shown.';
  [...D].sort((a,b)=>b.v-a.v).forEach(d=>{ const b=h('button','pick','',c); b.type='button'; h('strong','',d.m,b); h('span','',d.r==='full'?'All weights trained':'Backbone frozen',b);
    h('span','','Validation macro-F1: '+f(d.v),b); const y=h('span','y26','',b); b._=[d,y];
    b.onclick=()=>{ c.querySelectorAll('.pick').forEach(p=>{ const [q,z]=p._; z.textContent='2026 macro-F1: '+f(q.t); p.disabled=true; if(q===best) p.classList.add('best'); });
      b.classList.add('mine');
      $('#msg').textContent = d===best ? `You chose the best model for 2026. Frozen DINOv2 scores ${f(best.t)}, although it ranks fifth on validation.`
        : `Your model ranks ${rank(d)} of 8 in 2026 and falls from ${f(d.v)} to ${f(d.t)}. Frozen DINOv2 is the best model in 2026 with ${f(best.t)}, although it ranks fifth on validation.`; }; }); }
$('#again').onclick=game; game();

// 2. Validation versus 2026
const st={reg:'all',sort:'t'};
function dumb(){ const box=$('#dumb'), rows=D.filter(d=>st.reg==='all'||d.r===st.reg).sort((a,b)=>b[st.sort]-a[st.sort]);
  const small=box.clientWidth<560, W=small?380:860, L=small?8:190, R=small?20:70, rh=small?50:38, T=8, H=T+rows.length*rh+34, x=v=>L+(v-20)/(80)*(W-L-R);
  box.querySelector('svg')?.remove(); const s=el('svg',{viewBox:`0 0 ${W} ${H}`,role:'group','aria-label':'Validation and 2026 macro-F1 for each setting'}); box.prepend(s);
  for(let v=20;v<=100;v+=20){ el('line',{x1:x(v),x2:x(v),y1:T,y2:H-26,stroke:'var(--line)'},s); el('text',{x:x(v),y:H-9,'text-anchor':'middle',class:'m'},s,v); }
  rows.forEach((d,i)=>{ const y=T+i*rh, cy=y+(small?34:rh/2), g=el('g',{class:'row',tabindex:0,role:'img','aria-label':`${d.n}: validation ${f(d.v)}, 2026 ${f(d.t)}, ${f(d.k)}% kept`},s);
    el('rect',{class:'hit',x:0,y,width:W,height:rh,rx:6},g); el('text',{x:small?L:0,y:small?y+17:cy+4},g,d.n);
    el('line',{x1:x(d.t),x2:x(d.v),y1:cy,y2:cy,stroke:col(d.r),'stroke-width':2,opacity:.55},g);
    el('circle',{cx:x(d.v),cy,r:5.5,fill:'#fff',stroke:col(d.r),'stroke-width':2.5},g); el('circle',{cx:x(d.t),cy,r:6.5,fill:col(d.r),stroke:'#fff','stroke-width':2},g);
    el('text',{x:x(d.t)-11,y:cy+4,'text-anchor':'end'},g,f(d.t,1)); if(!small) el('text',{x:x(d.v)+11,y:cy+4},g,f(d.v,1));
    tip(box,g,[d.n,`Validation: ${f(d.v)} ± ${f(d.vs)}`,`2026: ${f(d.t)} ± ${f(d.ts)}`,`Gap: ${f(d.g)} points`,`Share kept: ${f(d.k)}%`]); }); }
seg($('#dumbctl'),(k,v)=>{ st[k]=v; dumb(); });
const tb=$('#tab2'); D.forEach(d=>{ const r=h('tr','',null,tb); [d.n,`${f(d.v)} ± ${f(d.vs)}`,`${f(d.t)} ± ${f(d.ts)}`,f(d.g),f(d.k)].forEach(v=>h('td','',v,r)); });

// 3. All weights versus frozen
function regime(){ const box=$('#reg'), small=box.clientWidth<560, W=small?380:860, L=small?8:150, rh=small?52:42, T=22, H=T+H2.length*rh+30, x=v=>L+(v+15)/30*(W-L-16);
  box.querySelector('svg')?.remove(); const s=el('svg',{viewBox:`0 0 ${W} ${H}`,role:'group','aria-label':'Difference between training all weights and freezing the backbone'}); box.prepend(s);
  el('text',{x:x(0)-8,y:12,'text-anchor':'end',class:'m'},s,'Frozen is better'); el('text',{x:x(0)+8,y:12,class:'m'},s,'All weights is better');
  for(let v=-10;v<=10;v+=5){ el('line',{x1:x(v),x2:x(v),y1:T,y2:H-24,stroke:v?'var(--line)':'var(--axis)'},s); el('text',{x:x(v),y:H-7,'text-anchor':'middle',class:'m'},s,(v>0?'+':v<0?'−':'')+Math.abs(v)); }
  H2.forEach(([m,d,a,b],i)=>{ const y=T+i*rh, cy=y+(small?36:rh/2), sg=(d>0?'+':'−')+f(Math.abs(d)), n=v=>(v<0?'−':'')+f(Math.abs(v));
    const g=el('g',{class:'row',tabindex:0,role:'img','aria-label':`${m}: ${sg} points`},s); el('rect',{class:'hit',x:0,y,width:W,height:rh,rx:6},g); el('text',{x:small?L:0,y:small?y+17:cy+4},g,m);
    const c=d>0?'var(--full)':'var(--frozen)'; el('line',{x1:x(a),x2:x(b),y1:cy,y2:cy,stroke:c,'stroke-width':2},g); el('circle',{cx:x(d),cy,r:6.5,fill:c,stroke:'#fff','stroke-width':2},g);
    el('text',{x:d>0?x(a)-9:x(b)+9,y:cy+4,'text-anchor':d>0?'end':'start'},g,sg);
    tip(box,g,[m,`Difference: ${sg} points`,`95% interval: ${n(a)} to ${n(b)}`]); }); }

// 4 and 5. Bars
function bars(box,rows,max,fmt,ok){ if(box.children.length!==rows.length){ box.replaceChildren(); rows.forEach(()=>{ const r=h('div','b','',box); h('span','','',r); h('div','f','',h('div','t','',r)); h('output','','',r); }); }
  rows.forEach(([n,v],i)=>{ const r=box.children[i]; r.classList.toggle('ok',i===ok); r.children[0].textContent=n; r.querySelector('.f').style.width=100*v/max+'%'; r.children[2].textContent=fmt(v); }); }
const sim=k=>{ const o=SIM[k]; bars($('#sim'),o.rows,o.max,v=>f(v,o.d)+o.u,-1); $('#simnote').textContent=o.note; };
const cls=i=>{ bars($('#cm'),CL.map((c,j)=>[c,CM[i][j]]),100,v=>f(v,1)+'%',i); $('#cmnote').textContent=CN[i]; };
seg($('#simctl'),(k,v)=>sim(v)); seg($('#cmctl'),(k,v)=>cls(+v)); sim('SSIM'); cls(2);

// 6. Saliency maps
const L={leaf:'1',view:'input'};
const say=()=>{ const {leaf,view}=L, img=$('#leafimg'), name={input:'Input photograph',frozen:'Frozen DINOv2',full:'DINOv2 with all weights trained'}[view];
  img.src=`static/images/web/leaf${leaf}_${view}.jpg`; img.alt=`${name}, blast leaf ${leaf} from 2026`;
  const right=leaf==='1'&&view==='frozen'; $('#leafname').textContent=name;
  $('#leafv').textContent= view==='input'?'True label: Rice blast':right?'✓ Prediction: Rice blast (correct)':'✗ Prediction: Brown spot (error)';
  $('#leafv').style.color= view==='input'?'':right?'var(--good)':'var(--bad)';
  $('#leaft').textContent= view==='input'?'Choose a model to see which regions influence its prediction.':leaf==='2'?'Both models label this blast leaf brown spot, the most common error in 2026.':right?'The strongest response is on the lesion.':'The strongest responses are on the background, not on the lesion.'; };
seg($('#leafctl'),(k,v)=>{ L[k]=v; say(); }); say();

$('#copy').onclick=async e=>{ try{ await navigator.clipboard.writeText($('#bib').textContent); e.target.textContent='Copied'; }catch{ e.target.textContent='Select the text to copy'; } setTimeout(()=>e.target.textContent='Copy BibTeX',1800); };
let w=0; const draw=()=>{ if(innerWidth!==w){ w=innerWidth; dumb(); regime(); } }; addEventListener('resize',draw); draw();
})();
