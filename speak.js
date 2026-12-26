/* Đọc to và chấm: Từ/cụm rồi Câu. Bộ chấm chạy ngay trên máy (speech/engine.js), bản ghi không rời khỏi máy. */
'use strict';
const VC={ok:false,wait:null,pc:0,dict:null};
const canScore=()=>typeof WebAssembly==='object'&&typeof BigInt64Array==='function'&&!!window.MediaRecorder&&!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);
const VFILES={dict:['speech/en.txt',.9],enc:['speech/enc.onnx',4.6],dec:['speech/dec.onnx',.8],joi:['speech/joi.onnx',.1]};
function script(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error(src));document.head.appendChild(s)})}
/* tải một lần, giữ trong cache riêng để lần sau mở là dùng được, kể cả khi mất mạng */
async function voiceLoad(){if(VC.ok)return;if(VC.wait)return VC.wait;
 VC.wait=(async()=>{if(!window.ort)await script('speech/ort.js');if(!window.SkyEngine)await script('speech/engine.js');
  ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths=new URL('speech/',location.href).href;ort.env.logLevel='error';
  const f={};await Promise.all(Object.keys(VFILES).map(async k=>{const r=await fetch(VFILES[k][0]);if(!r.ok)throw new Error(VFILES[k][0]);f[k]=k==='dict'?await r.text():new Uint8Array(await r.arrayBuffer())}));
  const m=new Map();f.dict.split('\n').forEach(l=>{const i=l.indexOf(' ');if(i>0)m.set(l.slice(0,i),l.slice(i+1))});const X=window.EXTRA_PH||{};Object.keys(X).forEach(k=>m.set(k,X[k]));VC.dict=m;
  await SkyEngine.load(ort,f);VC.ok=true})().catch(e=>{VC.wait=null;throw e});return VC.wait}
/* từ điển: tra thẳng, rồi thử đuôi s, ed, ing, 's */
const fold=t=>(t.normalize?t.normalize('NFD').replace(/[\u0300-\u036f]/g,''):t).replace(/đ/g,'d').replace(/Đ/g,'D');
function phones(w){const D=VC.dict;w=fold(w).toLowerCase();if(D.has(w))return D.get(w).split(' ');
 const add=(b,x)=>D.has(b)?D.get(b).split(' ').concat(x):null,z=b=>{const p=D.has(b)?D.get(b).split(' ').pop():'';return/^(S|Z|SH|CH|JH|ZH)$/.test(p)?['IH0','Z']:/^(P|T|K|F|TH)$/.test(p)?['S']:['Z']},d=b=>{const p=D.has(b)?D.get(b).split(' ').pop():'';return/^[TD]$/.test(p)?['IH0','D']:/^(P|K|F|S|SH|CH|TH)$/.test(p)?['T']:['D']};
 for(const [re,fn] of [[/'s$/,b=>add(b,z(b))],[/s$/,b=>add(b,z(b))],[/es$/,b=>add(b,z(b))],[/ed$/,b=>add(b,d(b))||add(b+'e',d(b+'e'))||add(b.slice(0,-1),d(b.slice(0,-1)))],[/ing$/,b=>add(b,['IH0','NG'])||add(b+'e',['IH0','NG'])||add(b.slice(0,-1),['IH0','NG'])],[/ly$/,b=>add(b,['L','IY0'])]])if(re.test(w)){const r=fn(w.replace(re,''));if(r)return r}
 return null}
/* câu → từng từ hiện trên màn hình, mỗi từ gồm một hay nhiều từ tra được */
function tokens(t){const o=[];t.replace(/\.\.\./g,' ').split(/\s+/).filter(x=>/[A-Za-z]/.test(x)).forEach(raw=>{const parts=fold(raw).replace(/[‘’]/g,"'").split(/[-–/]/).map(x=>x.replace(/^[^A-Za-z]+|[^A-Za-z]+$/g,'')).filter(Boolean);o.push({raw,parts:parts.map(w=>({w,ph:phones(w)}))})});return o}
function resample(x,sr){if(sr===16000)return x;const R=sr/16000,n=Math.floor(x.length/R),y=new Float32Array(n),hw=16,c=Math.min(1,1/R)*.95;
 const H=Math.ceil(hw/c);for(let i=0;i<n;i++){const p=i*R,k0=Math.ceil(p-H),k1=Math.floor(p+H);let s=0,z=0;for(let k=Math.max(0,k0);k<=Math.min(x.length-1,k1);k++){const d=(k-p)*c,a=Math.PI*d,w=(Math.abs(d)<1e-6?1:Math.sin(a)/a)*(.5+.5*Math.cos(Math.PI*(k-p)/H));s+=x[k]*w;z+=w}y[i]=z?s/z:0}return y}
async function toPcm(blob){AC=AC||new (window.AudioContext||window.webkitAudioContext)();const b=await blob.arrayBuffer(),a=await new Promise((ok,no)=>{const r=AC.decodeAudioData(b,ok,no);if(r&&r.catch)r.catch(no)});
 const x=new Float32Array(a.length);for(let c=0;c<a.numberOfChannels;c++){const d=a.getChannelData(c);for(let i=0;i<d.length;i++)x[i]+=d[i]/a.numberOfChannels}
 let y=resample(x,a.sampleRate),m=0;for(let i=0;i<y.length;i++)m=Math.max(m,Math.abs(y[i]));if(m<.004)return null;const g=Math.min(20,.6/m);for(let i=0;i<y.length;i++)y[i]*=g;return y}
async function judge(pcm,text){const tk=tokens(text),fl=[];tk.forEach((t,i)=>t.parts.forEach(p=>{if(p.ph)fl.push({w:p.w,ph:p.ph,i})}));if(!fl.length)return{none:true};
 const r=await SkyEngine.score(pcm,fl);if(r.short)return r;tk.forEach((t,i)=>{const l=r.words.filter((_,j)=>fl[j].i===i);t.s=l.length?Math.round(l.reduce((a,x)=>a+x.s,0)/l.length):null;t.ph=[].concat(...l.map(x=>x.ph));t.w=t.raw.replace(/^[^A-Za-zÀ-ỹ]+|[^A-Za-zÀ-ỹ]+$/g,'')});
 /* chỗ ngắt dài giữa hai từ, bỏ qua chỗ có dấu câu */
 const gaps=[];for(let i=1;i<tk.length;i++){const a=tk[i-1].ph,b=tk[i].ph;if(a.length&&b.length&&(b[0].t-a[a.length-1].t)*.04>.75&&!/[,.;:!?]["']?$/.test(tk[i-1].raw))gaps.push(tk[i].w)}
 return{s:r.s,tk,gaps}}
const IPA={AA:'ɑː',AE:'æ',AH:'ʌ',AO:'ɔː',AW:'aʊ',AY:'aɪ',B:'b',CH:'tʃ',D:'d',DH:'ð',EH:'e',ER:'ɜː',EY:'eɪ',F:'f',G:'ɡ',HH:'h',IH:'ɪ',IY:'iː',JH:'dʒ',K:'k',L:'l',M:'m',N:'n',NG:'ŋ',OW:'əʊ',OY:'ɔɪ',P:'p',R:'r',S:'s',SH:'ʃ',T:'t',TH:'θ',UH:'ʊ',UW:'uː',V:'v',W:'w',Y:'j',Z:'z',ZH:'ʒ'};
const ipa=p=>p==='AH0'||p==='ER0'?'ə':p==='IY0'?'i':IPA[p.replace(/\d/,'')]||p;
const GOOD=75;
const ring=(s,c)=>`<svg class="ring" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34" class="r0"/><circle cx="40" cy="40" r="34" class="${c}" stroke-dasharray="${(213.6*s/100).toFixed(1)} 214" transform="rotate(-90 40 40)"/><text x="40" y="47" text-anchor="middle">${s}</text></svg>`;
/* ghi âm ngắn để chấm */
async function capture(max,onlevel){const ms=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:false,noiseSuppression:false,autoGainControl:true}});
 const ty=['audio/mp4','audio/webm'].find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t)),mr=new MediaRecorder(ms,ty?{mimeType:ty}:{}),ch=[];let kill=false,res;const done=new Promise(r=>res=r);
 mr.ondataavailable=e=>e.data.size&&ch.push(e.data);mr.onstop=()=>{clearTimeout(tm);ms.getTracks().forEach(t=>t.stop());res(kill?null:new Blob(ch,{type:mr.mimeType||ty||'audio/mp4'}))};
 const tm=setTimeout(()=>me.stop(),max),me={stop:()=>mr.state!=='inactive'&&mr.stop(),kill:()=>{kill=true;mr.state!=='inactive'&&mr.stop()},done};mr.start();return me}
/* thẻ học: o={en,vi,ex,xv,nt,tab,only}; next: xong thẻ */
function speakCard(o,next){let tab=o.tab||(o.en?0:1),seen={0:false,1:false},busy=false,url='',best={};const two=o.en&&o.ex&&!o.only,cur=()=>tab?plain(o):o.en.replace(/\s*\.\.\.\s*/g,' ').replace(/\s+/g,' ').trim();
 const P0=()=>L?pct():0,h=o.head||'';
 const last=()=>!two||tab===1;
 const paint=()=>{const t=cur();if(url){URL.revokeObjectURL(url);url=''}
  frame(P0(),`${h}${two?`<div class="seg" role="tablist"><button role="tab" data-g="0" aria-selected="${!tab}">Từ, cụm</button><button role="tab" data-g="1" aria-selected="${!!tab}">Câu</button></div>`:''}
  <div class="intro sc">${tab?`<p class="en sbig ${o.en?"":"ph"}">${o.ex?hi(o):esc(t)}</p><p class="vi">${esc(o.xv||'')}</p>`:`<p class="en wbig">${esc(o.en)}</p><p class="vi">${esc(o.vi||'')}</p>`}<button class="btn ghost" data-say="${esc(t)}">${ic('spk')}Nghe mẫu</button>${!tab&&o.nt?`<p class="note">${esc(o.nt)}</p>`:''}${o.foot?`<p class="note"><b>Nâng ở đâu:</b> ${esc(o.foot)}</p>`:''}</div>
  <div class="micw"><button class="mbtn" id="mb" aria-label="Ghi âm">${ic('mic')}</button><b id="ml">Bấm để ghi, bấm lần nữa để chấm</b><span class="soft sm" id="ms">Chấm ngay trên máy, bản ghi không gửi đi đâu</span></div><div id="mr" aria-live="polite"></div>`,
  `<div class="row">${two&&tab?'<button class="btn ghost" id="bk">Xem lại cụm</button>':''}<button class="btn" id="nx">${last()?(o.end||'Cụm tiếp theo'):'Sang câu ví dụ'}</button></div>`);
  document.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{tab=+b.dataset.g;paint()});if($('bk'))$('bk').onclick=()=>{tab=0;paint()};
  $('nx').onclick=()=>{if(url)URL.revokeObjectURL(url);if(last()){stopSay();stopRec();next(best)}else{tab=1;paint()}};
  $('mb').onclick=go;if(!seen[tab]){seen[tab]=true;const k=$('mb');setTimeout(()=>k.isConnected&&!REC&&!busy&&say(t),250)}
  if(canScore())voiceLoad().catch(()=>{})};
 const st=(a,b)=>{if($('ml')){$('ml').textContent=a;$('ms').textContent=b||''}};
 async function go(){const mb=$('mb');if(busy)return;if(REC){REC.stop();return}stopSay();const t=cur();
  try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state!=='running')AC.resume()}catch(e){}
  if(!window.MediaRecorder||!navigator.mediaDevices)return st('Trình duyệt này không ghi âm được','Mở trang bằng Safari hoặc Chrome bản mới nhé.');
  busy=true;let c;try{c=await capture(tab?30000:8000)}catch(e){busy=false;return st('Chưa mở được micro','Hãy cho phép micro cho trang này trong cài đặt trình duyệt, rồi bấm lại.')}busy=false;
  if(!mb.isConnected){c.kill();return}REC=c;mb.classList.add('on');mb.innerHTML=ic('stop');$('mr').innerHTML='';st('Đang ghi, đọc to nhé','Đọc xong thì bấm lần nữa');
  const blob=await c.done;if(REC===c)REC=null;if(!blob||!mb.isConnected)return;mb.classList.remove('on');mb.innerHTML=ic('mic');busy=true;mb.disabled=true;if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(blob);
  const fin=(a,b)=>{busy=false;if(mb.isConnected){mb.disabled=false;st(a||'Bấm để đọc lại',b||'')}};const au=`<audio controls playsinline src="${url}" class="mine" aria-label="Bản ghi của bạn"></audio>`;
  if(!canScore()){$('mr').innerHTML=`<div class="res">${au}<p class="soft sm">Máy này chưa chạy được bộ chấm (cần iOS 15 trở lên). Bạn nghe lại rồi so với mẫu nhé.</p></div>`;return fin()}
  try{if(!VC.ok){st('Đang tải bộ chấm, chỉ lần đầu','Khoảng 10 MB, sau đó dùng được cả khi mất mạng');await voiceLoad()}st('Đang chấm...','');await new Promise(r=>setTimeout(r,40));
   const pcm=await toPcm(blob),r=pcm?await judge(pcm,t):{short:true};if(!mb.isConnected)return;
   if(r.none||r.short){$('mr').innerHTML=`<div class="res">${au}</div>`;return fin(r.none?'Cụm này chưa có trong từ điển chấm':'Chưa nghe đủ câu',r.none?'Bạn nghe lại rồi so với mẫu nhé':'Đọc to hơn một chút, đọc hết rồi hãy bấm dừng')}
   result(r,au);best[tab]=Math.max(best[tab]||0,r.s);if(o.id){S.say=S.say||{};S.say[o.id]=Math.max(S.say[o.id]||0,r.s);save()}fin('Bấm để đọc lại')}
  catch(e){console.error(e);$('mr').innerHTML=`<div class="res">${au}</div>`;fin('Chưa chấm được lần này',VC.ok?'Bấm micro để thử lại':'Kiểm tra mạng rồi bấm lại. Bạn vẫn nghe lại được bản ghi')}}
 function result(r,au){const w=r.tk.filter(x=>x.s!==null),cl=w.filter(x=>x.s>=GOOD).length,off=r.s<58;const sc=r.s>=GOOD?'r1':'r2';
  const msg=off?'Máy nghe khác câu trên màn hình. Đọc lại đúng câu này nhé.':cl===w.length?(r.gaps.length?'Âm rõ hết. Giờ nối các cụm liền hơn.':'Rõ và liền mạch.'):'Đọc lại chậm các từ màu cam.';
  $('mr').innerHTML=`<div class="res"><div class="rh">${ring(r.s,sc)}<div><h2>Độ rõ ${r.s}%</h2><p class="soft">${cl}/${w.length} từ rõ. ${msg}</p></div></div>${r.gaps.length?`<p class="sm" style="margin-top:10px">Ngắt hơi dài trước: <b class="en">${r.gaps.map(esc).join(', ')}</b></p>`:''}
   <p class="rw en">${r.tk.map((x,i)=>`<button data-k="${i}" class="${x.s===null?'na':x.s>=GOOD?'g':'b'}">${esc(x.raw)}</button>`).join(' ')}</p><div id="rs"></div>${au}<p class="soft sm" style="margin-top:8px">Điểm là ước lượng của máy, không phải band IELTS. Chỗ ồn hoặc đọc quá nhỏ sẽ bị trừ oan.</p></div>`;
  const low=r.tk.map((x,i)=>[x.s,i]).filter(x=>x[0]!==null).sort((a,b)=>a[0]-b[0])[0];
  const det=i=>{const x=r.tk[i];document.querySelectorAll('[data-k]').forEach(b=>b.classList.toggle('sel',+b.dataset.k===i));if(!x||x.s===null){$('rs').innerHTML='<div class="snd"><p class="soft sm">Từ này chưa có trong từ điển nên không chấm.</p></div>';return}
   const bad=x.ph.filter(p=>!p.skip&&p.s<60&&p.heard&&p.heard!==p.p.replace(/\d/,''))[0];
   $('rs').innerHTML=`<div class="snd"><div style="display:flex;align-items:center"><b class="en" style="flex:1;font-size:19px">${esc(x.w)} <span class="soft">${x.s}%</span></b>${spk(x.w,'s')}</div><div class="phs">${x.ph.map(p=>`<span class="${p.skip?'na':p.s>=60?'g':'b'}">/${ipa(p.p)}/${p.skip?' lướt':' '+p.s+'%'}</span>`).join('')}</div>${bad?`<p class="sm" style="margin-top:8px">Âm /${ipa(bad.p)}/ nghe gần với /${ipa(bad.heard)}/ hơn.</p>`:''}</div>`};
  document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>det(+b.dataset.k));det(low[1]);tone(r.s>=GOOD?[660,880]:[440]);$('mr').scrollIntoView({block:'nearest',behavior:'smooth'})}
 paint()}
const learnQ=(p,o)=>({t:'custom',go:next=>speakCard(Object.assign({},p,{end:'Tiếp'},o),()=>{srsAdd(p.id);save();next()})});
function drillSay(){const ids=Object.keys(S.srs).filter(getP),sc=S.say||{};let ps=(ids.length>=6?ids.map(getP):unitP(UNITS[0])).filter(p=>/\{/.test(p.ex));
 ps=shuf(ps).sort((a,b)=>(sc[a.id]||0)-(sc[b.id]||0)).slice(0,8);run(ps.map(p=>learnQ(p,{tab:0})),'Đọc và chấm',gymEnd)}

/* Nâng câu: thấy câu band 6, tự nói lại, xem câu band 9, đọc và chấm */
function drillUp(){const sc=S.up||{},g=shuf(UPGRADE.map((x,i)=>[x,i])).sort((a,b)=>(sc[a[1]]||0)-(sc[b[1]]||0)).slice(0,6);
 run(g.map(([u,i])=>({t:'custom',go:next=>{const hd=`<p><span class="tag b6">Band 6</span></p><p class="en say" style="margin:8px 0 16px">${esc(u[0])}</p>`;
  frame(pct(),`<p class="task">Nâng câu này lên band 9</p>${hd}<p class="soft">Nói thành tiếng một câu cụ thể hơn, có lý do hoặc hình ảnh riêng. Bí thì mở đầu bằng:</p><p class="en say" style="margin-top:8px"><mark>${esc(u[4])}</mark></p><div id="rb"></div>`,`<button class="btn full" id="nx">Xem câu band 9</button>`);recorder($('rb'));
  $('nx').onclick=()=>{keepRec();speakCard({ex:u[1],xv:u[2],end:'Câu tiếp theo',head:`${hd}<p style="margin-bottom:8px"><span class="tag b9">Band 9</span></p>`,foot:u[3]},()=>{S.up=S.up||{};S.up[i]=(S.up[i]||0)+1;save();next()})}}})),'Nâng câu',gymEnd)}
