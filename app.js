'use strict';
/* ---------- tiện ích ---------- */
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const day=(d=0)=>{const x=new Date();x.setDate(x.getDate()+d);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const norm=s=>String(s).toLowerCase().replace(/[‘’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const lev=(a,b)=>{let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=q}return p[b.length]};
const IC={tag:'M4 5h7l9 9-7 7-9-9zM8 9h.01',home:'M4 11l8-7 8 7v9h-5v-6H9v6H4z',map:'M9 5L4 7v13l5-2 6 2 5-2V5l-5 2zM9 5v13M15 7v13',bulb:'M9 18h6M10 21h4M8 14a6 6 0 1 1 8 0c-.8.800-1 1.300-1 2H9c0-.7-.2-1.200-1-2z',mic:'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v4',book:'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11',gear:'M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M6 14v6',fire:'M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3-1-5 1-9z',star:'M12 4l2.500 5 5.500.8-4 3.900 1 5.500-5-2.600-5 2.600 1-5.500-4-3.900 5.500-.8z',spk:'M5 10v4h3l5 4V6L8 10zM16 9a4 4 0 0 1 0 6',x:'M6 6l12 12M18 6L6 18',ok:'M5 13l4 4L19 7',go:'M9 5l7 7-7 7',redo:'M5 12a7 7 0 1 0 2-5L5 9M5 4v5h5',pen:'M4 20l1-5L16 4l4 4L9 19z',swap:'M4 8h14l-4-4M20 16H6l4 4',puz:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',bolt:'M13 3L5 14h6l-1 7 8-11h-6z',flag:'M6 21V4h12l-3 4 3 4H6',doc:'M6 3h9l4 4v14H6zM9 11h7M9 15h7',stop:'M7 7h10v10H7z',play:'M8 5l11 7-11 7z'};
const ic=(n,c='')=>`<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
const sky=c=>`<svg class="${c||''}" viewBox="0 0 120 96" aria-hidden="true"><use href="#sky"/></svg>`;
let tt;const toast=m=>{const t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)};

/* ---------- lưu tiến độ ---------- */
const KEY='skynine_v1';
const FRESH={done:{},srs:{},days:{},xp:0,own:[],goal:3,rate:.92,voice:'',sfx:true,clock:false,scr:{},log:[]};
let S;try{S=Object.assign({},FRESH,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){S=Object.assign({},FRESH)}
if(!S.v3){S.v3=1;S.voice=''}/* đổi sang giọng đọc nữ có sẵn */
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Máy không lưu được tiến độ. Hãy tắt chế độ ẩn danh.')}};
const bump=xp=>{const k=day();S.days[k]=(S.days[k]||0)+1;S.xp+=xp;save()};
const streak=()=>{let n=0,i=S.days[day()]?0:-1;while(S.days[day(i)]){n++;i--}return n};
const GAPS=[0,1,3,7,14,30,60,120];

/* ---------- dữ liệu ---------- */
const P={};UNITS.forEach(u=>u.items.forEach((it,i)=>{P[u.n+'.'+i]={id:u.n+'.'+i,u,en:it[0],vi:it[1],ex:it[2],xv:it[3],nt:it[4]}}));
/* cụm Writing và Speaking ôn riêng, không lẫn vào nhau */
const mine=p=>!!(p.u&&p.u.wr)===(S.sk==='w');
const allP=()=>Object.keys(P).map(k=>P[k]).filter(p=>!p.u.wr).concat(S.own.map(o=>Object.assign({own:1,u:null},o)));
const getP=id=>P[id]||S.own.find(o=>o.id===id);
const unitP=u=>u.items.map((_,i)=>P[u.n+'.'+i]);
const ans=p=>{const m=p.ex.match(/\{(.+?)\}/g)||[];return m.map(x=>x.slice(1,-1))};
const plain=p=>p.ex.replace(/[{}]/g,'');
const lowEn=p=>{const a=ans(p).join(' ... ');return /^[a-z]/.test(p.en)&&!/^I\b/.test(a)?a[0].toLowerCase()+a.slice(1):a};
const hi=p=>esc(p.ex).replace(/\{(.+?)\}/g,'<mark>$1</mark>');
const PLAB=['','Part 1','Part 2','Part 3'];
/* script: gồm script soạn riêng và bài mẫu của từng unit */
const SC=SCRIPTS.map((s,i)=>Object.assign({id:'s'+i},s));
UNITS.forEach(u=>u.q.forEach((q,i)=>{if(q[3])SC.push({id:'m'+u.n,l:q[0]+1,p:q[0],q:q[1],un:u.n,s:q[3].match(/[^.!?]+[.!?]+/g).map(x=>['',x.trim(),''])})}));
const scById=id=>SC.find(s=>s.id===id);
const KIND={w1:['Cụm mới 1','star','Từ vựng'],w2:['Cụm mới 2','star','Từ vựng'],fix:['Dùng cho đúng','pen','Ngữ pháp'],build:['Ghép câu','puz','Ngữ pháp'],para:['Nói cách khác','swap','Diễn đạt lại'],reflex:['Phản xạ Việt sang Anh','bolt','Trôi chảy'],talk:['Nói thật','mic','Trôi chảy, mạch lạc'],boss:['Thử thách','flag','Tổng hợp']};
/* các bước của lộ trình, theo thứ tự học */
const MODS=PROGRAM.map((m,mi)=>{const steps=[],ids=m.i.slice(),scr=SC.filter(s=>/^s/.test(s.id)&&s.l===m.l);
 const same=PROGRAM.filter(x=>x.l===m.l),k=same.indexOf(m),sc=scr.filter((_,i)=>i%same.length===k);
 m.u.forEach((n,x)=>{const U=k2=>steps.push({id:'u'+n+'.'+k2,k:k2,u:n});
  U('w1');U('w2');U('fix');if(ids.length)steps.push({id:'i'+ids[0],k:'idea',i:ids.shift(),u:n});U('build');U('para');
  const c=Math.ceil((sc.length)/(m.u.length-x));sc.splice(0,c).forEach(s=>steps.push({id:s.id,k:'script',u:n}));
  U('reflex');U('talk');U('boss')});
 ids.forEach(i=>steps.push({id:'i'+i,k:'idea',i,u:m.u[m.u.length-1]}));return Object.assign({n:mi+1,steps},m)});
const STEPS=[].concat(...MODS.map(m=>m.steps));
const stepName=s=>s.k==='idea'?'Phát triển ý: '+IDEAS[s.i].t:s.k==='script'?'Đọc script':KIND[s.k][0];
const stepIcon=s=>s.k==='idea'?'bulb':s.k==='script'?'doc':KIND[s.k][1];
const nextStep=()=>STEPS.find(s=>!S.done[s.id])||STEPS.find(s=>S.done[s.id]<3)||STEPS[STEPS.length-1];
const modOf=s=>MODS.find(m=>m.steps.includes(s));
const due=()=>Object.keys(S.srs).filter(id=>S.srs[id].d<=day()&&getP(id)&&mine(getP(id))).sort((a,b)=>S.srs[a].d<S.srs[b].d?-1:1);
function srsAdd(id){if(!S.srs[id])S.srs[id]={b:1,d:day(1)}}
function srsMark(id,ok){const r=S.srs[id];if(!r)return;if(ok){if(r.d<=day()){r.b=Math.min(r.b+1,7);r.d=day(GAPS[r.b])}}else{r.b=1;r.d=day(1)}}

/* ---------- âm thanh ---------- */
let VO=null;
const enVoices=()=>{try{return speechSynthesis.getVoices().filter(v=>/^en[-_](GB|US|AU|IE)/i.test(v.lang))}catch(e){return[]}};
function pickVoice(){const v=enVoices(),nice=/Natural|Enhanced|Premium|Google UK English Female|Sonia|Libby|Serena|Kate|Daniel|Samantha|Karen/i;VO=v.find(x=>x.name===S.voice)||v.find(x=>/GB/i.test(x.lang)&&nice.test(x.name))||v.find(x=>nice.test(x.name))||v.find(x=>/GB/i.test(x.lang))||v[0]||null}
try{pickVoice();speechSynthesis.onvoiceschanged=pickVoice}catch(e){}
let UTT=null;
/* phần Writing chỉ đọc từ và cụm mới (WOK, tạo trong writing.js), không đọc cả câu */
const mute=t=>S.sk==='w'&&!(window.WOK&&WOK.has(norm(t)));
function say(t,after,rate){stopSay();if(mute(t))return after&&after();const hs=S.voice?null:vParts(t);if(hs)vPlay(hs,(rate||S.rate)/.92,after,()=>sayDevice(t,after,rate));else sayDevice(t,after,rate)}
/* đọc đáp án vừa bấm; dấu ba chấm chỉ là chỗ trống */
const sayOpt=t=>say(t.replace(/\s*\.\.\.\s*/g,' ').trim());
function sayDevice(t,after,rate){try{const u=new SpeechSynthesisUtterance(t);UTT=u;if(VO)u.voice=VO;u.lang=VO?VO.lang:'en-GB';u.rate=rate||S.rate;let f=0;const end=()=>{if(!f){f=1;after&&after()}};u.onend=end;u.onerror=end;speechSynthesis.speak(u)}catch(e){after&&after()}}
function stopSay(){vStop();if(UTT){UTT.onend=UTT.onerror=null;UTT=null}try{speechSynthesis.cancel()}catch(e){}}
let unlocked=false;addEventListener('touchend',()=>{if(unlocked)return;unlocked=true;try{speechSynthesis.speak(new SpeechSynthesisUtterance(''))}catch(e){}},{passive:true});
let AC;function tone(f){if(!S.sfx)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();f.forEach((x,i)=>{const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+i*.1;o.frequency.value=x;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.22);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+.25)})}catch(e){}}
const spk=(t,c='')=>mute(t)?'':`<button class="spk ${c}" data-say="${esc(t)}" aria-label="Nghe câu tiếng Anh">${ic('spk')}</button>`;

/* ---------- ghi âm và chép lời ---------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const iOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
let REC=null;
function stopRec(){if(REC){const r=REC;REC=null;r.kill()}}
/* chuyển câu khi đang ghi: dừng và giữ lại bản ghi */
function keepRec(){if(REC){const r=REC;REC=null;r.stop()}}
/* iPhone và iPad không cho ghi âm và nhận giọng cùng lúc, nên ở đó chỉ ghi âm */
function recorder(box,done){
 box.innerHTML=`<div class="rec"><button class="btn mic" data-r="go">${ic('mic')}Ghi âm</button><span class="soft" data-r="st">Không bắt buộc. Ghi để tự nghe lại.</span></div><div data-r="out"></div>`;
 const q=k=>box.querySelector(`[data-r=${k}]`),btn=q('go'),st=q('st'),out=q('out');
 btn.onclick=async()=>{
  if(REC){REC.stop();return}stopSay();
  if(!navigator.mediaDevices||!window.MediaRecorder){st.textContent='Trình duyệt này không ghi âm được. Bạn cứ nói to rồi bấm tiếp nhé.';return}
  let ms;try{ms=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){st.textContent='Chưa mở được micro. Hãy cho phép micro cho trang này trong cài đặt trình duyệt.';return}
  if(!box.isConnected){ms.getTracks().forEach(t=>t.stop());return}
  const ty=['audio/mp4','audio/webm'].find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t));
  const mr=new MediaRecorder(ms,ty?{mimeType:ty}:{}),ch=[],t0=Date.now();let fin='',live='',sr=null,on=true,killed=false;
  mr.ondataavailable=e=>e.data.size&&ch.push(e.data);
  const tick=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1000);st.textContent=`Đang ghi ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`},500);
  if(SR&&!iOS){const go=()=>{try{sr=new SR();sr.lang='en-US';sr.continuous=true;sr.interimResults=true;sr.onresult=e=>{live='';for(let i=e.resultIndex;i<e.results.length;i++){const r=e.results[i];if(r.isFinal)fin+=r[0].transcript+' ';else live+=r[0].transcript}};sr.onerror=e=>{if(/not-allowed|service|network/.test(e.error))sr=null};sr.onend=()=>{if(on&&sr)go()};sr.start()}catch(e){sr=null}};go()}
  mr.onstop=()=>{on=false;clearInterval(tick);ms.getTracks().forEach(t=>t.stop());if(sr){try{sr.stop()}catch(e){}}if(killed)return;if(REC===me)REC=null;btn.innerHTML=ic('redo')+'Ghi lại';
   const secs=Math.round((Date.now()-t0)/1000),url=URL.createObjectURL(new Blob(ch,{type:mr.mimeType||ty||'audio/mp4'}));st.textContent=`Bạn đã nói ${secs} giây.`;
   setTimeout(()=>{const text=(fin+live).trim();out.innerHTML=`<div class="rec"><audio controls playsinline src="${url}"></audio></div>${text?`<div class="live"><h3>Máy nghe được</h3><p class="en">${esc(text)}</p>${analyse(text,secs)}</div>`:''}`;done&&done({text,secs,url})},sr?700:0)};
  mr.start();btn.innerHTML=ic('stop')+'Dừng';out.innerHTML='';const me={stop:()=>mr.state!=='inactive'&&mr.stop(),kill:()=>{killed=true;mr.state!=='inactive'&&mr.stop()}};REC=me}}
const SWAP={good:'rewarding, second to none, well made',nice:'cosy, full of character, thoughtful',very:'really, absolutely, incredibly',bad:'a bit of a letdown, cumbersome',happy:'over the moon, thrilled to bits',boring:'monotonous, mundane',beautiful:'breathtaking, charming',important:'essential, it plays a vital role',people:'families, students, my neighbours',things:'gọi tên cụ thể từng thứ'};
function analyse(t,secs){const w=norm(t).split(' ').filter(Boolean);if(w.length<8)return'';const n=norm(t),c={};w.forEach(x=>c[x]=(c[x]||0)+1);
 const over=Object.keys(SWAP).filter(k=>c[k]>=2),hit=allP().filter(p=>{const k=norm(p.en.replace(/\.\.\..*/,'')).replace(/^(a|be|the) /,'');return k.length>4&&(' '+n+' ').includes(' '+k+' ')}).slice(0,8);
 return `<p class="sm soft" style="margin-top:8px">${w.length} từ trong ${secs} giây.</p>${hit.length?`<p class="sm">Cụm bạn đã dùng: <b class="en">${hit.map(p=>esc(p.en)).join(', ')}</b></p>`:''}${over.map(k=>`<p class="sm">Bạn lặp <b class="en">${k}</b> ${c[k]} lần. Thử: <span class="en">${esc(SWAP[k])}</span></p>`).join('')}`}

/* ---------- câu hỏi trong bài ---------- */
const other=(p,n,f)=>{const seen=new Set([f(p)]),o=[];for(const x of shuf(p.u?unitP(p.u):allP()).concat(shuf(Object.keys(P).map(k=>P[k])))){const v=f(x);if(!seen.has(v)){seen.add(v);o.push(v);if(o.length===n)break}}return o};
const gapHtml=(p,fn)=>{let i=0;return esc(p.ex).replace(/\{(.+?)\}/g,(_,a)=>fn(a,i++))};
const vo=p=>p.u&&p.u.wr?p.en.replace(/\.\.\./g,', '):plain(p);
const Q={
 intro:p=>({t:'info',p,html:`<p class="task">Cụm mới</p><div class="intro"><div style="display:flex;align-items:flex-start"><div style="flex:1"><div class="en big">${esc(p.en)}</div><p class="vi" style="font-size:18px">${esc(p.vi)}</p></div>${spk(p.en.replace(/\.\.\./g,', '))}</div><hr><p class="en say">${hi(p)}</p><p class="vi">${esc(p.xv||'')}</p><div style="margin-top:10px">${spk(plain(p),'s')}</div>${p.nt?`<p class="note">${esc(p.nt)}</p>`:''}</div><p class="soft" style="margin-top:14px">${p.u&&p.u.wr?'Đọc câu ví dụ, để ý cụm đứng ở đâu, rồi bấm tiếp.':'Đọc to câu ví dụ một lần rồi bấm tiếp.'}</p>`,auto:vo(p)}),
 en2vi:p=>opt('Cụm này nghĩa là gì?',`<div style="display:flex;align-items:center"><p class="en say" style="flex:1;font-size:27px">${esc(p.en)}</p>${spk(p.en.replace(/\.\.\./g,', '))}</div>`,p.vi,other(p,3,x=>x.vi),p,`${p.en}: ${p.vi}`,false),
 vi2en:p=>opt('Chọn cụm tiếng Anh',`<p class="say">${esc(p.vi)}</p>`,p.en,other(p,3,x=>x.en),p,plain(p),true),
 gap:p=>opt('Điền cụm hợp nghĩa',`<p class="en sent">${gapHtml(p,()=>'<span class="gap">&nbsp;</span>')}</p><p class="vi">${esc(p.xv||p.vi)}</p>`,lowEn(p),other(p,3,lowEn),p,plain(p),true),
 hear:p=>Object.assign(opt('Nghe rồi chọn cụm bạn nghe thấy',`<div>${spk(vo(p))}</div>`,p.en,other(p,3,x=>x.en),p,plain(p),true),{auto:vo(p)}),
 type:(p,hint)=>typed('Viết cụm còn thiếu',`<p class="en sent">${gapHtml(p,(a)=>`<input class="en" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" aria-label="Cụm còn thiếu" style="width:${Math.max(6,a.length+3)}ch" placeholder="${hint?esc(a.split(' ').map(w=>w[0]+'…').join(' ')):''}">`)}</p><p class="vi">${esc(p.xv||p.vi)}</p>`,ans(p),p,plain(p)),
 dict:p=>Object.assign(typed('Nghe và viết lại cụm còn thiếu',`<div>${spk(vo(p))}</div><p class="en sent">${gapHtml(p,a=>`<input class="en" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" aria-label="Cụm nghe được" style="width:${Math.max(6,a.length+3)}ch">`)}</p>`,ans(p),p,plain(p)),{auto:vo(p)}),
 build:p=>build(p),
 match:ps=>({t:'match',ps}),
 fam:f=>typed('Chia đúng dạng của từ in hoa',`<p class="en sent">${esc(f[0]).replace('___',`<input class="en" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" aria-label="Dạng đúng" style="width:15ch">`)}</p><p class="tag en" style="font-size:16px">${esc(f[1])}</p>`,[f[2]],null,f[0].replace('___',f[2]),true),
 tap:f=>tapQ(f),
 judge:f=>{const bad=Math.random()<.6;const o=opt('Câu này đúng hay sai?',`<p class="en sent">${esc(bad?f[0]:f[1])}</p>`,bad?'Sai':'Đúng',[bad?'Đúng':'Sai'],null,f[1],false,true);o.why=f[2];return o},
 fixtype:f=>{const q=typed('Sửa lại cả câu cho đúng',`<p class="en sent">${esc(f[0])}</p><input class="en" style="margin-top:12px" value="${esc(f[0])}" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" aria-label="Câu đã sửa">`,[f[1]],null,f[1],true);q.why=f[2];return q},
 para:x=>{const o=opt('Cách nói nào tự nhiên nhất khi thi?',`<p class="soft">Ý gốc</p><p class="en say">${esc(x[0])}</p>`,x[1],[x[2],x[3]],null,x[1],true);o.why=x[4];return o},
 next:n=>{const o=opt('Câu nào nối tiếp hay nhất?',`<p class="soft en">${esc(n[0])}</p><p class="en say" style="margin-top:6px">${esc(n[1])} <span class="gap">&nbsp;</span></p>`,n[2],[n[3],n[4]],null,n[1]+' '+n[2],true);o.why=n[5];return o},
 flash:(vi,en,p)=>({t:'flash',vi,en,p})
};
function opt(task,body,right,wrong,p,full,isEn,fixed){return{t:'opt',task,body,right,o:fixed?['Đúng','Sai']:shuf([right].concat(wrong)),p,full,isEn}}
function typed(task,body,a,p,full,strict){return{t:'type',task,body,a,p,full,strict}}
function build(p){const w=plain(p).split(' ');let g=[],size=w.length>16?3:w.length>8?2:1;for(let i=0;i<w.length;i+=size)g.push(w.slice(i,i+size).join(' '));
 const low=g.map((x,i)=>i===0&&!/^I\b|^I'/.test(x)&&/^[A-Z][a-z]/.test(x)&&/^[a-z]/.test(x[0].toLowerCase())?x:x);
 const ex=other(p,2,lowEn).map(x=>x.split(' ').slice(0,Math.max(1,size)).join(' ')).filter(x=>!low.includes(x));return{t:'build',p,ok:g,tiles:shuf(low.concat(ex)),full:plain(p)}}
function tapQ(f){const A=f[0].split(' '),B=f[1].split(' '),n=A.length,m=B.length,T=Array.from({length:n+1},()=>Array(m+1).fill(0)),c=x=>x.toLowerCase();
 for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)T[i][j]=c(A[i])===c(B[j])?T[i+1][j+1]+1:Math.max(T[i+1][j],T[i][j+1]);
 let i=0,j=0;const bad=new Set(),ins=new Set();while(i<n||j<m){if(i<n&&j<m&&c(A[i])===c(B[j])){i++;j++}else if(j<m&&(i>=n||T[i][j+1]>=T[i+1][j])){if(i>0)ins.add(i-1);if(i<n)ins.add(i);j++}else{bad.add(i);i++}}
 return{t:'tap',w:A,bad:bad.size?bad:ins,full:f[1],why:f[2]}}

/* ---------- máy chạy bài ---------- */
let L=null;
function openPlay(){document.body.style.overflow='hidden';$('play').classList.add('on');$('app').setAttribute('aria-hidden','true')}
function closePlay(){stopSay();stopRec();clearInterval(clk);L=null;document.body.style.overflow='';$('play').classList.remove('on');$('app').removeAttribute('aria-hidden');$('play').innerHTML='';draw()}
function frame(pct,body,foot){stopRec();$('play').innerHTML=`<div class="pt"><button class="icb" data-close aria-label="Đóng bài">${ic('x')}</button><div class="bar"><i style="width:${pct}%"></i></div></div><div class="pb"><div class="pi">${body}</div></div><div class="pf" id="pf"><div>${foot}</div></div>`}
function run(qs,title,end){L={q:qs,i:0,n:qs.length,right:0,tot:0,miss:new Set(),title,end};openPlay();show()}
const pct=()=>Math.round(L.i/L.q.length*100);
function show(){const q=L.q[L.i];stopSay();L.sel=null;L.lock=false;
 if(!q){return L.end({acc:L.tot?L.right/L.tot:1})}
 if(q.t==='custom')return q.go(()=>{L.i++;show()});
 let b='',f=`<button class="btn full" id="ck" disabled>Kiểm tra</button>`;
 if(q.t==='info'){b=q.html;f=`<button class="btn full" id="nx">Tiếp</button>`}
 else if(q.t==='opt')b=`<p class="task">${q.task}</p>${q.body}<div class="opts">${q.o.map(o=>`<button class="opt ${q.isEn?'en':''}" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
 else if(q.t==='type')b=`<p class="task">${q.task}</p>${q.body}`;
 else if(q.t==='build')b=`<p class="task">Ghép thành câu tiếng Anh</p><p class="say">${esc(q.p.xv||q.p.vi)}</p><p class="soft sm">Có vài mảnh thừa.</p><div class="tiles drop" id="dr"></div><div class="tiles" id="tl">${q.tiles.map((t,i)=>`<button class="tile en" data-t="${i}">${esc(t)}</button>`).join('')}</div>`;
 else if(q.t==='tap')b=`<p class="task">Bấm vào chỗ sai trong câu</p><p class="en sent words">${q.w.map((w,i)=>`<button data-w="${i}">${esc(w)}</button>`).join(' ')}</p>`;
 else if(q.t==='match'){const l=shuf(q.ps),r=shuf(q.ps);b=`<p class="task">Nối cụm với nghĩa</p><div class="match"><div class="stack" style="gap:10px">${l.map(p=>`<button class="opt en" data-m="e" data-id="${p.id}">${esc(p.en)}</button>`).join('')}</div><div class="stack" style="gap:10px">${r.map(p=>`<button class="opt" data-m="v" data-id="${p.id}">${esc(p.vi)}</button>`).join('')}</div></div>`;f=`<p class="soft">Chọn một ô bên trái và một ô bên phải.</p>`}
 else if(q.t==='flash'){b=`<p class="task">Nói câu này bằng tiếng Anh</p><p class="say" style="font-size:25px">${esc(q.vi)}</p><p class="soft" style="margin-top:14px">Cứ từ từ. Nói thành tiếng trước, rồi mới mở đáp án.</p><div id="fa"></div>${SR&&!iOS?`<div class="rec"><button class="btn ghost" id="fm">${ic('mic')}Cho máy nghe thử</button><span class="soft" id="fs"></span></div>`:''}`;f=`<button class="btn full" id="rv">Mở đáp án</button>`}
 frame(pct(),b,f);bind(q);if(q.auto)setTimeout(()=>L&&L.q[L.i]===q&&!L.lock&&say(q.auto),250)}
function bind(q){const pl=$('play'),ck=$('ck'),go=()=>{L.i++;show()};
 if($('nx')){$('nx').onclick=()=>{if(q.p)srsAdd(q.p.id);go()}}
 if(q.t==='opt')pl.querySelectorAll('.opt').forEach(o=>o.onclick=()=>{if(L.lock)return;pl.querySelectorAll('.opt').forEach(x=>x.classList.toggle('sel',x===o));L.sel=o.dataset.v;ck.disabled=false;if(q.isEn)sayOpt(o.dataset.v)});
 if(q.t==='type'){const ins=[...pl.querySelectorAll('.pi input')];ins.forEach((i,k)=>{i.oninput=()=>ck.disabled=ins.some(x=>!x.value.trim());i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();if(ins[k+1])ins[k+1].focus();else if(!ck.disabled)$('ck')?$('ck').click():0}}});if(ins[0].value)ck.disabled=false;if(!iOS)ins[0].focus()}
 if(q.t==='build'){L.pk=[];const paint=()=>{$('dr').innerHTML=L.pk.map((t,i)=>`<button class="tile en" data-d="${i}">${esc(q.tiles[t])}</button>`).join('');pl.querySelectorAll('[data-t]').forEach(x=>x.classList.toggle('used',L.pk.includes(+x.dataset.t)));ck.disabled=!L.pk.length;$('dr').querySelectorAll('[data-d]').forEach(x=>x.onclick=()=>{if(!L.lock){L.pk.splice(+x.dataset.d,1);paint()}})};pl.querySelectorAll('[data-t]').forEach(x=>x.onclick=()=>{if(!L.lock){L.pk.push(+x.dataset.t);paint()}})}
 if(q.t==='tap')pl.querySelectorAll('[data-w]').forEach(x=>x.onclick=()=>{if(L.lock)return;pl.querySelectorAll('[data-w]').forEach(y=>y.classList.toggle('sel',y===x));L.sel=+x.dataset.w;ck.disabled=false});
 if(q.t==='match'){let a=null,left=q.ps.length;pl.querySelectorAll('.opt').forEach(o=>o.onclick=()=>{if(o.dataset.m==='e')sayOpt(o.textContent);if(!a||a.dataset.m===o.dataset.m){a&&a.classList.remove('sel');a=o;o.classList.add('sel');return}
   if(a.dataset.id===o.dataset.id){[a,o].forEach(x=>{x.classList.remove('sel');x.classList.add('gone')});tone([660]);a=null;if(!--left)setTimeout(go,350)}else{const b=a;a=null;[b,o].forEach(x=>{x.classList.remove('sel');x.classList.add('wrong')});tone([220]);srsMark(o.dataset.id,false);setTimeout(()=>[b,o].forEach(x=>x.classList.remove('wrong')),600)}})}
 if(q.t==='flash'){$('rv').onclick=()=>{L.lock=true;$('fa').innerHTML=`<div class="intro" style="margin-top:18px"><div style="display:flex;align-items:flex-start"><p class="en say" style="flex:1">${q.p?hi(q.p):esc(q.en)}</p>${spk(q.en)}</div></div>`;say(q.en);$('pf').firstChild.innerHTML=`<div class="row"><button class="btn ghost" id="f0">Chưa bật ra</button><button class="btn good" id="f1">Nói được rồi</button></div>`;
   const d=ok=>{L.tot++;if(ok)L.right++;else if(!q.again)L.q.push(Object.assign({},q,{again:1}));if(q.p&&!q.again)srsMark(q.p.id,ok);save();go()};$('f0').onclick=()=>d(false);$('f1').onclick=()=>d(true)};
  if($('fm'))$('fm').onclick=()=>{stopSay();try{const r=new SR();r.lang='en-US';r.interimResults=true;$('fs').textContent='Đang nghe...';r.onresult=e=>{$('fs')&&($('fs').textContent='Máy nghe được: '+[...e.results].map(x=>x[0].transcript).join(' '))};r.onerror=()=>{$('fs')&&($('fs').textContent='Máy chưa nghe được. Bạn vẫn tự đánh giá được nhé.')};r.start()}catch(e){}}}
 if(ck)ck.onclick=()=>check(q)}
function check(q){if(L.lock)return;L.lock=true;stopSay();let ok=false,soft='';const pl=$('play');
 if(q.t==='opt'){ok=L.sel===q.right;pl.querySelectorAll('.opt').forEach(o=>{if(o.dataset.v===q.right)o.classList.add('right');else if(o.classList.contains('sel'))o.classList.add('wrong')})}
 if(q.t==='type'){const v=[...pl.querySelectorAll('.pi input')].map(i=>{i.blur();i.readOnly=true;return norm(i.value)}),d=v.map((x,i)=>lev(x,norm(q.a[i])));ok=d.every(x=>x===0);if(!ok&&!q.strict&&d.every((x,i)=>x<=(q.a[i].length>7?1:0))){ok=true;soft='Gần đúng, chú ý chính tả.'}}
 if(q.t==='build')ok=norm(L.pk.map(t=>q.tiles[t]).join(' '))===norm(q.full);
 if(q.t==='tap'){ok=q.bad.has(L.sel);pl.querySelectorAll('[data-w]').forEach(x=>{if(q.bad.has(+x.dataset.w)){x.classList.remove('sel');x.classList.add('bad')}})}
 if(!q.again){L.tot++;if(ok)L.right++;if(q.p)srsMark(q.p.id,ok)}save();
 if(!ok)L.q.push(Object.assign({},q,{again:1},q.t==='opt'&&q.o.length>2?{o:shuf(q.o)}:{}));
 tone(ok?[660,880]:[240,200]);const pf=$('pf');pf.classList.add(ok?'ok':'no');
 pf.firstChild.innerHTML=`<div class="fb"><b>${ok?soft||pick(['Chuẩn rồi','Đúng, tự nhiên lắm','Chính xác']):'Chưa đúng, câu này sẽ quay lại'}</b><p class="en" style="font-size:18px;margin-top:4px">${esc(q.full)}</p>${q.why?`<p style="margin-top:4px">${esc(q.why)}</p>`:q.p&&q.p.nt?`<p style="margin-top:4px">${esc(q.p.nt)}</p>`:''}</div><div class="row">${!ok&&(q.t==='build'||(q.t==='type'&&!q.strict))?`<button class="btn ghost" id="me">Câu của tôi cũng đúng</button>`:''}<button class="btn ${ok?'good':''}" id="go">Tiếp</button></div>`;
 if($('me'))$('me').onclick=()=>{L.q.pop();if(!q.again){L.right++}L.i++;show()};
 $('go').onclick=()=>{L.i++;show()};if(!iOS)$('go').focus();if(q.t!=='opt'||q.isEn)say(q.p?S.sk==='w'?vo(q.p):q.full:q.full)}
function finish(id,title,line){return r=>{const n=S.done[id]=(S.done[id]||0)+1;bump(10+(r.acc>=.9?5:0));tone([523,659,784]);const nx=nextStep();
 frame(100,`<div class="end">${sky()}<h1>${n>=3?'Đã thành thạo':'Xong '+esc(title)}</h1><p class="soft">${line||(L&&L.tot?`Đúng ngay lần đầu ${L.right}/${L.tot} câu.`:'')} ${n<3?`Làm lại ${3-n} lần nữa ở mức khó hơn để đạt đủ ba chấm.`:''}</p></div>`,`<div class="row"><button class="btn ghost" data-close>Nghỉ</button><button class="btn" id="cn">Bài tiếp theo</button></div>`);
 $('cn').onclick=()=>openStep(nx)}}

/* ---------- soạn bài theo unit ---------- */
function openStep(s){if(!s)return;stopSay();if(s.k==='idea')return openIdea(s.i);if(s.k==='script')return openScript(s.id);
 const u=UNITS[s.u-1],ps=unitP(u),r=Math.min(S.done[s.id]||0,2);let q=[];
 if(s.k==='w1'||s.k==='w2'){const g=s.k==='w1'?ps.slice(0,6):ps.slice(6);g.forEach(p=>srsAdd(p.id));
  if(r===0){for(let i=0;i<6;i+=2){const a=g.slice(i,i+2);q.push(...a.map(p=>learnQ(p)),...shuf(a).map(Q.vi2en))}q.push(Q.match(g.slice(0,5)),...shuf(g).map(Q.gap),...shuf(g).slice(0,3).map(p=>Q.type(p,true)))}
  else if(r===1)q=[...shuf(g).slice(0,3).map(Q.en2vi),...shuf(g).slice(0,3).map(Q.hear),Q.match(shuf(g).slice(0,5)),...shuf(g).map(p=>Q.type(p,true)),...shuf(g).slice(0,2).map(Q.build),...shuf(g).slice(0,2).map(p=>learnQ(p,{tab:1}))];
  else q=[...shuf(g).slice(0,4).map(Q.dict),...shuf(g).map(p=>Q.type(p)),...shuf(g).slice(0,3).map(Q.build),...shuf(g).slice(0,3).map(p=>Q.flash(p.xv,plain(p),p)),...shuf(g).slice(0,2).map(p=>learnQ(p,{tab:1}))]}
 if(s.k==='fix')q=[...shuf(u.fix).map(r===0?Q.tap:r===1?Q.judge:Q.fixtype),...shuf(u.fam).map(Q.fam)];
 if(s.k==='para')u.para.forEach(x=>q.push(Q.para(x),Q.flash('Nói lại cho tự nhiên hơn: '+x[0],x[1])));
 if(s.k==='build')q=[...shuf(ps).slice(0,r+5).map(Q.build),...shuf(ps).slice(0,4).map(Q.dict)];
 if(s.k==='reflex')q=shuf(ps).slice(0,8+r*2).map(p=>Q.flash(p.xv,plain(p),p));
 if(s.k==='talk'){const a=u.q.slice();const two=r===0?[a[0],a[1]]:r===1?[a[2],a[3]]:shuf(a).slice(0,2);q=two.map(x=>builderQ({p:x[0],q:x[1],angles:x[2].split('|'),model:x[3],chunks:shuf(ps).slice(0,3)}))}
 if(s.k==='boss'){const old=shuf(Object.keys(S.srs).filter(id=>P[id]&&P[id].u!==u&&!P[id].u.wr)).slice(0,5).map(id=>P[id]);
  q=[...shuf([...shuf(ps).slice(0,4).map(p=>Q.type(p)),...shuf(ps).slice(0,2).map(Q.build),...old.map(p=>Q.gap(p)),...shuf(u.fix).slice(0,2).map(Q.judge),...shuf(u.fam).slice(0,2).map(Q.fam),...shuf(u.para).slice(0,2).map(Q.para)]),...shuf(ps).slice(0,3).map(p=>Q.flash(p.xv,plain(p),p))]}
 save();run(q,KIND[s.k][0],finish(s.id,KIND[s.k][0],s.k==='talk'?'Bạn vừa tự nói trọn câu trả lời của mình.':''))}

/* ---------- thang ý: dựng câu trả lời từng tầng ---------- */
const FR=[null,IDEAS[0].steps,IDEAS[7].steps,IDEAS[9].steps];
function builderQ(o){return{t:'custom',go:next=>builder(o,next)}}
function builder(o,next){const st=o.steps||FR[o.p]||FR[1],nt=st.map(()=>'');let k=0;const parts=o.q.split(/[:;]/).map(x=>x.trim());
 const head=`<p><span class="tag">${PLAB[o.p]||'Luyện ý'}</span></p><p class="en say" style="font-size:24px;margin:8px 0 6px">${esc(parts[0])}</p>${parts.length>1?`<ul class="en" style="margin:0 0 8px;padding-left:20px">${parts.slice(1).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}<div style="margin-bottom:12px">${spk(o.ask||parts.join(', '),'s')}</div>`;
 const hints=(o.angles?`<p class="sm" style="margin-top:14px"><b>Góc để nghĩ:</b> ${o.angles.map(esc).join(', ')}</p>`:'')+(o.chunks?`<p class="sm" style="margin-top:6px"><b>Thử cài một cụm:</b> <span class="en">${o.chunks.map(p=>esc(p.en)).join(', ')}</span></p>`:'');
 const P0=()=>L?pct():0;
 const step=()=>{frame(P0(),head+`<div class="steps">${st.map((s,i)=>`<div class="st ${i===k?'now':i>k?'wait':''}"><h3>${esc(s[0])}</h3><p class="en">${esc(s[1])}</p>${i===k?`<p class="soft sm">${esc(s[2])}</p><input id="nt" placeholder="Ghi vài từ khóa, tiếng Việt cũng được" value="${esc(nt[i])}" aria-label="Từ khóa">`:nt[i]?`<p class="sm">${esc(nt[i])}</p>`:''}</div>`).join('')}</div>${hints}`,`<div class="row">${k?`<button class="btn ghost" id="bk">Tầng trước</button>`:''}<button class="btn" id="nx">${k<st.length-1?'Đã nói xong, tầng tiếp':'Nối cả câu lại'}</button></div>`);
  const keep=()=>nt[k]=$('nt').value;$('nt').onkeydown=e=>{if(e.key==='Enter')$('nx').click()};$('nx').onclick=()=>{keep();k++;k<st.length?step():whole()};if($('bk'))$('bk').onclick=()=>{keep();k--;step()};const n=document.querySelector('.st.now');n&&k>1&&n.scrollIntoView({block:'center'})};
 const whole=()=>{frame(P0(),head+`<p class="task" style="margin-top:6px">Giờ nói liền một mạch</p><p class="soft">Chỉ nhìn từ khóa. Quên thì dừng, thở, nói tiếp. Không cần giống lần đầu.</p><div class="steps" style="margin-top:12px">${st.map((s,i)=>`<div class="st"><h3>${esc(s[0])}</h3>${nt[i]?`<p>${esc(nt[i])}</p>`:''}</div>`).join('')}</div>${S.clock?'<p class="tag" id="ck2" style="margin-top:12px">0:00</p>':''}<div id="rb"></div><div id="md"></div>`,`<div class="row">${o.model?'<button class="btn ghost" id="sm">Xem bài mẫu</button>':''}<button class="btn ghost" id="ag">Nói lại từ đầu</button><button class="btn" id="nx">Xong câu này</button></div>`);
  recorder($('rb'),r=>logTalk(o.q,r));if(S.clock)clock($('ck2'));$('ag').onclick=()=>{k=0;step()};$('nx').onclick=()=>{clearInterval(clk);keepRec();next()};
  if($('sm'))$('sm').onclick=()=>{$('md').innerHTML=`<div class="intro" style="margin-top:16px"><p class="soft sm">Bài mẫu để tham khảo cách triển khai, không phải để học thuộc.</p><p class="en" style="font-size:18.5px;line-height:1.65;margin:8px 0">${esc(o.model)}</p>${spk(o.model,'s')}</div>`;$('md').scrollIntoView({block:'start'})}};
 step()}
let clk;function clock(el){clearInterval(clk);const t=Date.now();clk=setInterval(()=>{if(!el.isConnected)return clearInterval(clk);const s=Math.floor((Date.now()-t)/1000);el.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')},500)}
function logTalk(q,r){S.log.unshift({d:day(),q:q.split(':')[0],s:r.secs,w:r.text?r.text.split(/\s+/).length:0});S.log=S.log.slice(0,60);save()}

/* ---------- bài phát triển ý ---------- */
function openIdea(i){const d=IDEAS[i],r=S.done['i'+i]||0;const q=[
 {t:'info',html:`<p><span class="tag">Bài ${i+1}</span></p><h1 style="margin:8px 0">${esc(d.t)}</h1><p style="font-size:18px">${esc(d.why)}</p><div class="steps" style="margin-top:20px">${d.steps.map(s=>`<div class="st"><h3>${esc(s[0])}</h3><p class="en">${esc(s[1])}</p><p class="soft sm">${esc(s[2])}</p></div>`).join('')}</div>`},
 {t:'custom',go:next=>{let k=1;const f=()=>{frame(pct(),`<p class="task">Xem câu trả lời lớn dần</p><p class="en say">${esc(d.demoQ)}</p><div class="steps" style="margin-top:16px">${d.demo.slice(0,k).map(x=>`<div class="st"><h3>${esc(x[0])}</h3><div style="display:flex"><p class="en" style="flex:1">${esc(x[1])}</p>${spk(x[1],'s')}</div><p class="soft sm">${esc(x[2])}</p></div>`).join('')}</div>${k<d.demo.length?`<p class="soft" style="margin-top:14px">Tầng tiếp theo là <b>${esc(d.demo[k][0])}</b>. Bạn thử tự nghĩ một câu trước khi mở.</p>`:'<p class="soft" style="margin-top:14px">Giờ đọc to cả câu trả lời một lượt.</p>'}`,`<button class="btn full" id="nx">${k<d.demo.length?'Mở tầng tiếp':'Tiếp'}</button>`);const a=document.querySelectorAll('.st');k>1&&a[a.length-1].scrollIntoView({block:'center'});say(d.demo[k-1][1]);$('nx').onclick=()=>{if(k<d.demo.length){k++;f()}else next()}};f()}},
 ...d.next.map(Q.next),
 {t:'custom',go:next=>orderQ(d,next)},
 builderQ({p:0,q:d.q[r%d.q.length],steps:d.steps})];
 run(q,d.t,finish('i'+i,'bài phát triển ý','Khung này dùng lại được cho mọi chủ đề.'))}
function orderQ(d,next){const it=shuf(d.demo.map((x,i)=>i));let k=0;frame(pct(),`<p class="task">Bấm các câu theo đúng mạch ý</p><p class="en say">${esc(d.demoQ)}</p><div class="opts">${it.map(i=>`<button class="opt en" data-o="${i}">${esc(d.demo[i][1])}</button>`).join('')}</div>`,`<p class="soft" id="om">Câu đầu tiên là <b>${esc(d.demo[0][0])}</b>.</p>`);
 document.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{sayOpt(b.textContent);if(b.classList.contains('right'))return;if(+b.dataset.o===k){b.classList.add('right');tone([660]);k++;if(k<d.demo.length)$('om').innerHTML=`Tiếp theo là <b>${esc(d.demo[k][0])}</b>.`;else{$('om').parentElement.innerHTML='<button class="btn full good" id="nx">Tiếp</button>';$('nx').onclick=next}}else{b.classList.add('wrong');tone([220]);setTimeout(()=>b.classList.remove('wrong'),500)}})}

/* ---------- script chạy màn hình ---------- */
const MODE=[['Đọc theo','Nghe từng câu rồi đọc to.'],['Mờ dần','Một phần từ bị ẩn. Bấm vào dòng để xem lại.'],['Ba từ đầu','Chỉ còn ba từ mở đầu mỗi câu.'],['Chỉ còn ý','Chỉ thấy nghĩa hoặc tầng ý, tự nói tiếng Anh.'],['Của bạn','Giữ khung, thay bằng chuyện thật của bạn.']];
function hideLine(t,m,i){const w=t.split(' ');if(m===1)return w.map((x,j)=>norm(x).length>3&&(j+i)%2===0?`<span class="hid">${esc(x)}</span>`:esc(x)).join(' ');if(m===2)return esc(w.slice(0,3).join(' '))+' …';return esc(t)}
function openScript(id,chain){const s=scById(id);if(!s)return;L=null;openPlay();readScript(s,Math.min(S.done[id]||0,s.s[0][0]?4:s.s[0][2]?3:2),chain)}
function readScript(s,m,chain,at){let k=at||0;stopSay();const own=m===4;
 if(own)return builder({p:0,q:s.q,steps:s.s.filter((x,i)=>i===0||x[0]!==s.s[i-1][0]).map(x=>[x[0],x[1].split(' ').slice(0,3).join(' ')+' ...',x[2]]),model:s.s.map(x=>x[1]).join(' ')},()=>rate());
 const line=(x,i)=>{const lab=x[0]||(m===3?'Câu '+(i+1):''),t=m===3?(x[2]||'...'):hideLine(x[1],m,i);return `<button class="ln" data-l="${i}">${lab?`<span class="lay">${esc(lab)}</span>`:''}<span class="${m===3?'':'en'}" data-x>${t}</span>${m<3&&x[2]?`<span class="tv">${esc(x[2])}</span>`:''}</button>`};
 frame(0,`<div class="chips" style="margin-bottom:14px">${MODE.map((x,i)=>(i===4&&!s.s[0][0])||(i===3&&!s.s[0][0]&&!s.s[0][2])?'':`<button class="chip" data-mo="${i}" aria-pressed="${i===m}">${x[0]}</button>`).join('')}</div><p class="soft sm">${PLAB[s.p]}. ${MODE[m][1]}</p><p class="en" style="font-size:23px;font-weight:700;line-height:1.35;margin:6px 0 16px">${esc(s.q)}</p>${s.s.map(line).join('')}<div id="rb"></div>`,`<div class="row"><button class="btn ghost" id="hr">${ic('spk')}Nghe câu</button><button class="btn ghost" id="sg">${ic('mic')}Chấm câu</button><button class="btn" id="nx">Câu tiếp</button></div>`);
 const ls=[...document.querySelectorAll('.ln')],mv=sp=>{ls.forEach((l,i)=>{l.classList.toggle('now',i===k);l.classList.toggle('past',i<k)});document.querySelector('.pt .bar i').style.width=(k/ls.length*100)+'%';if(k<ls.length){ls[k].scrollIntoView({block:'center',behavior:'smooth'});if(sp&&m===0)say(s.s[k][1]);$('nx').textContent=k===ls.length-1?'Hết bài':'Câu tiếp'}else{stopSay();rate()}};
 document.querySelectorAll('[data-mo]').forEach(b=>b.onclick=()=>readScript(s,+b.dataset.mo,chain));
 ls.forEach((l,i)=>l.onclick=()=>{if(i!==k){k=i;mv(true)}else{l.querySelector('[data-x]').innerHTML=`<span class="en">${esc(s.s[i][1])}</span>`;say(s.s[i][1])}});
 $('sg').onclick=()=>{if(k<ls.length)speakCard({ex:s.s[k][1],xv:s.s[k][2],end:'Về script'},()=>readScript(s,m,chain,k))};
 $('hr').onclick=()=>k<ls.length&&say(s.s[k][1]);$('nx').onclick=()=>{k++;mv(true)};recorder($('rb'),r=>logTalk(s.q,r));mv(m===0&&!at);
 function rate(){const fr=S.scr[s.id]||0;frame(100,`<div class="end">${sky()}<h1>Lượt này thế nào?</h1><p class="soft">Script khó sẽ được bốc lại thường xuyên hơn.</p></div>`,`<div class="row"><button class="btn ghost" data-v="0">Còn vấp</button><button class="btn ghost" data-v="1">Tạm ổn</button><button class="btn good" data-v="2">Trôi chảy</button></div>`);
  document.querySelectorAll('#pf [data-v]').forEach(b=>b.onclick=()=>{const v=+b.dataset.v;S.scr[s.id]=Math.max(0,Math.min(6,fr+(v?v:-1)));if(v)S.done[s.id]=(S.done[s.id]||0)+1;bump(8);
   if(chain&&chain.length)return openScript(chain[0],chain.slice(1));
   frame(100,`<div class="end">${sky()}<h1>${v?'Xong script':'Không sao, đọc lại lần nữa nhé'}</h1><p class="soft">${v&&(S.done[s.id]<5)?'Lần sau màn hình sẽ ẩn bớt chữ hơn.':''}</p></div>`,`<div class="row"><button class="btn ghost" id="r1">Đọc lại bài này</button><button class="btn ghost" id="r2">Bốc bài khác</button><button class="btn" id="r3">${s.tp===undefined?'Về lộ trình':'Về Topics'}</button></div>`);
   $('r1').onclick=()=>openScript(s.id);$('r2').onclick=()=>openScript(randScripts(1,s.id)[0]);$('r3').onclick=()=>{if(s.tp===undefined)return tabTo('path');tabTo('topic')}})}}
function maxL(){const m=modOf(nextStep());return m?m.l:4}
function randScripts(n,not){const pool=SC.filter(s=>s.l<=maxL()&&s.id!==not).map(s=>({s,w:Math.random()/(1+(S.scr[s.id]||0))}));return pool.sort((a,b)=>b.w-a.w).slice(0,n).map(x=>x.s.id)}

/* ---------- phòng luyện ---------- */
function drillChunks(){let ids=shuf(Object.keys(S.srs).filter(id=>getP(id)&&mine(getP(id))));const ps=(ids.length>=6?ids.map(getP):unitP(UNITS[0])).filter(p=>p.xv&&/\{/.test(p.ex)).slice(0,10);run(ps.map(p=>Q.flash(p.xv,plain(p),p)),'Bật cụm',gymEnd)}
function gymEnd(){bump(10);tone([523,659,784]);frame(100,`<div class="end">${sky()}<h1>Xong lượt luyện</h1><p class="soft">Nói ra được là đã tiến. Mai lặp lại sẽ nhẹ hơn.</p></div>`,`<button class="btn full" data-close>Về trang</button>`)}
function drillLens(){const u=pick(UNITS.slice(20,31)),qq=pick(u.q.filter(x=>x[0]===3)),ls=shuf(BANK.lens).slice(0,4);
 run([...ls.map((l,i)=>({t:'info',html:`<p class="tag">Góc ${i+1} trên ${ls.length}</p><p class="en say" style="font-size:24px;margin:10px 0 18px">${esc(qq[1])}</p><div class="intro"><h1>${esc(l[0])}</h1><p style="margin:8px 0 14px;font-size:18px">${esc(l[1])}</p><p class="en say"><mark>${esc(l[2])}</mark></p></div><p class="soft" style="margin-top:14px">Nói một câu duy nhất từ góc này. Câu đơn giản cũng tính.</p>`})),builderQ({p:3,q:qq[1],angles:ls.map(l=>l[0]),model:qq[3]})],'Góc ý',gymEnd)}
function drillTaboo(){run(shuf(BANK.taboo).slice(0,6).map(t=>({t:'custom',go:next=>{frame(pct(),`<p class="task">Tả từ này mà không nói ra nó</p><div class="intro"><p class="en big">${esc(t[0])}</p><p class="vi">${esc(t[1])}</p><hr><p>Không dùng: <b class="en">${t[2].map(esc).join(', ')}</b></p></div><p class="soft" style="margin-top:14px">Mẫu mở đầu: <span class="en">It's something you use when ... It's a kind of ... You usually find it ...</span></p><div id="rb"></div>`,`<button class="btn full" id="nx">Đã tả xong</button>`);recorder($('rb'));$('nx').onclick=()=>{keepRec();next()}}})),'Nói vòng',gymEnd)}
function cardHtml(c){return `<div class="intro"><p class="en" style="font-size:23px;line-height:1.35;font-weight:700">${esc(c.c)}</p><p style="margin-top:10px">You should say:</p><ul class="en" style="margin:4px 0;padding-left:22px;font-size:18px">${c.b.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p class="en" style="font-size:18px">${esc(c.e)}</p></div>`}
function drill321(){const c=pick(BANK.p2),R=['Lượt 1: cứ thong thả, kể đầy đủ','Lượt 2: cùng câu chuyện, bỏ bớt chỗ lan man','Lượt 3: cùng câu chuyện, gọn và mượt nhất'];
 run([{t:'custom',go:next=>{frame(pct(),`<p class="task">Ghi bốn từ khóa trước</p>${cardHtml(c)}<div class="steps" style="margin-top:14px">${FR[2].map(s=>`<div class="st"><h3>${esc(s[0])}</h3><p class="soft sm">${esc(s[2])}</p><input class="kw" aria-label="${esc(s[0])}"></div>`).join('')}</div>`,`<button class="btn full" id="nx">Bắt đầu lượt 1</button>`);$('nx').onclick=()=>{c.kw=[...document.querySelectorAll('.kw')].map(x=>x.value);next()}}},
 ...R.map((t,i)=>({t:'custom',go:next=>{frame(pct(),`<p class="task">${t}</p>${cardHtml(c)}<p style="margin-top:12px"><b>Từ khóa:</b> ${(c.kw||[]).filter(Boolean).map(esc).join(', ')||'không ghi'}</p>${S.clock?`<p class="tag" id="ck2" style="margin-top:10px">0:00</p><span class="soft sm"> Mốc: ${['2:00','1:30','1:00'][i]}</span>`:''}<div id="rb"></div>`,`<button class="btn full" id="nx">${i<2?'Sang lượt '+(i+2):'Hoàn thành'}</button>`);recorder($('rb'),r=>logTalk(c.c,r));if(S.clock)clock($('ck2'));$('nx').onclick=()=>{keepRec();next()}}}))],'Kể ba lần',gymEnd)}
function mock(){const t=[BANK.p1[pick([0,1,2])]].concat(shuf(BANK.p1.slice(3)).slice(0,2)),c=pick(BANK.p2),A=[],ask=(lab,q,extra)=>({t:'custom',go:next=>{frame(pct(),`<p class="tag">${lab}</p>${extra||`<p class="en say" style="font-size:26px;margin:14px 0">${esc(q)}</p>`}<div>${spk(q,'s')}</div>${S.clock?'<p class="tag" id="ck2" style="margin-top:10px">0:00</p>':''}<div id="rb"></div><details class="pr" style="margin-top:18px"><summary>Bí quá, cho tôi một câu cứu</summary><div class="in en">${BANK.rescue.map(esc).join('<br>')}</div></details>`,`<button class="btn full" id="nx">Câu tiếp theo</button>`);let a={lab,q};A.push(a);recorder($('rb'),r=>{a.r=r;logTalk(q,r)});if(S.clock)clock($('ck2'));setTimeout(()=>L&&say(q),300);$('nx').onclick=()=>{keepRec();next()}}});
 const q=[{t:'info',html:`<h1>Thi thử đủ ba phần</h1><p style="font-size:18px;margin-top:10px">Part 1 có ba chủ đề, Part 2 một thẻ, Part 3 bốn câu. Giám khảo đọc câu hỏi, bạn ghi âm từng câu rồi nghe lại ở cuối.</p><p class="soft" style="margin-top:10px">Không giới hạn giờ. Muốn giống thi thật, bật đồng hồ trong Cài đặt.</p>`}];
 t.forEach(x=>x.q.slice(0,3).forEach(y=>q.push(ask('Part 1: '+x.t,y))));
 q.push({t:'info',html:`<p class="tag">Part 2</p><p class="task" style="margin-top:8px">Chuẩn bị một phút, ghi từ khóa ra giấy</p>${cardHtml(c)}`},ask('Part 2',c.c,cardHtml(c)));c.t.forEach(y=>q.push(ask('Part 3',y)));
 run(q,'Thi thử',()=>{frame(100,'<p class="task">Đang gom bản ghi âm...</p>','');bump(40);setTimeout(()=>{if(!L)return;const tx=A.filter(a=>a.r&&a.r.text).map(a=>`${a.lab}\nQ: ${a.q}\nA: ${a.r.text}`).join('\n\n');
  frame(100,`<h1>Nghe lại bài thi</h1><p class="soft" style="margin:6px 0 16px">Với mỗi câu, tự hỏi: mình có trả lời thẳng không, có chi tiết thật không, có chỗ nào dừng để tìm từ không?</p>${A.map(a=>`<div class="pr"><div class="in" style="padding-top:14px"><p class="sm soft">${esc(a.lab)}</p><p class="en"><b>${esc(a.q)}</b></p>${a.r?`<audio controls playsinline src="${a.r.url}" style="width:100%;margin-top:8px"></audio>${a.r.text?`<p class="en sm" style="margin-top:6px">${esc(a.r.text)}</p>`:''}`:'<p class="soft sm">Chưa ghi âm câu này.</p>'}</div></div>`).join('')}`,`<div class="row">${tx?'<button class="btn ghost" id="cp">Chép bài nói để nhờ Claude nhận xét</button>':''}<button class="btn" data-close>Xong</button></div>`);
  if($('cp'))$('cp').onclick=()=>copy('Hãy đóng vai giám khảo IELTS Speaking. Đây là bản chép lời bài nói của tôi (máy chép, có thể sai vài từ). Nhận xét theo Fluency and Coherence, Lexical Resource, Grammatical Range and Accuracy; chỉ ra 3 chỗ phát triển ý chưa đủ và viết lại 3 câu cho tự nhiên hơn.\n\n'+tx)},1000)})}
function copy(t){const ok=()=>toast('Đã chép');if(navigator.clipboard)navigator.clipboard.writeText(t).then(ok,()=>old());else old();function old(){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');ok()}catch(e){}a.remove()}}
function review(){const ps=due().slice(0,20).map(getP).filter(p=>/\{/.test(p.ex));if(!ps.length)return toast('Chưa có cụm nào đến hạn ôn.');
 run(ps.map(p=>{const b=S.srs[p.id].b;return b<=1?Q.gap(p):b===2?Q.type(p,true):b===3?Q.dict(p):b===4||p.u&&p.u.wr?Q.type(p):Q.flash(p.xv||p.vi,plain(p),p)}),'Ôn tập',()=>{gymEnd()})}

/* ---------- các trang ---------- */
let tab=S.sk==='w'?'wtoday':'today',openM=null,kf={t:'',f:'all'},scl=0;
const MAILZ='<a href="mailto:work.lananh@gmail.com">work.lananh@gmail.com</a><a href="https://zalo.me/0901359979" target="_blank" rel="noopener">Zalo: 090 135 9979</a>';
const NAV=[['today','Hôm nay','home'],['path','Lộ trình','map'],['idea','Phát triển ý','bulb'],['talk','Luyện nói','mic'],['topic','Topics','tag'],['bank','Kho cụm','book']];
const NAVW=[['wtoday','Hôm nay','home'],['wpath','Lộ trình','map'],['wphr','Cụm từ','star'],['wmod','Bài mẫu','doc'],['wroom','Phòng viết','pen']];
const skBar=()=>`<div class="sk" role="group" aria-label="Kỹ năng"><button data-sk="s" aria-pressed="${S.sk!=='w'}">Speaking</button><button data-sk="w" aria-pressed="${S.sk==='w'}">Writing</button></div>`;
function tabTo(t){if(t!=='topic'||tab==='topic'&&!$('play').classList.contains('on'))openT=null;tab=t;if($('play').classList.contains('on'))closePlay();else draw();scrollTo(0,0)}
function draw(){const nv=S.sk==='w'?NAVW:NAV;$('nav').style.setProperty('--n',nv.length);$('nav').innerHTML=nv.map(n=>`<button data-tab="${n[0]}" ${tab===n[0]?'aria-current="page"':''}>${ic(n[2])}${n[1]}</button>`).join('');
 $('app').innerHTML=`<header class="top"><div class="brand">${sky()}<div>Sky Nine<small>IELTS ${S.sk==='w'?'Writing 8.0':'Speaking 8.0+'}</small><a class="by" href="https://zalo.me/0901359979" target="_blank" rel="noopener">by Allie (0901359979 Zalo)</a></div></div><div class="stat" title="Số ngày học liên tiếp">${ic('fire')}${streak()}</div><div class="stat" title="Điểm">${ic('star')}${S.xp}</div><button class="icb" data-set aria-label="Cài đặt">${ic('gear')}</button></header>`+skBar()+V[tab]()+`<footer class="ct"><span>Contact for tutoring:</span>${MAILZ}</footer>`;
 const s=$('kt');if(s)s.oninput=()=>{kf.t=s.value;$('kl').innerHTML=kList()}}
const V={
 topic(){return topicsPage()},
 today(){const s=nextStep(),m=modOf(s),d=due().length,dn=S.days[day()]||0,u=UNITS[s.u-1],w=(new Date().getDay()+6)%7,done=m.steps.filter(x=>S.done[x.id]).length;
  const td=(a,icn,t,sub,ok)=>`<button class="todo ${ok?'done':''}" ${a}><span class="dot">${ic(ok?'ok':icn)}</span><span><b>${t}</b><span class="soft sm">${sub}</span></span><span class="go">${ic('go')}</span></button>`;
  const pk=Object.keys(P).filter(k=>!P[k].u.wr),phr=P[pk[Math.floor(Date.now()/864e5)%pk.length]];
  return `<div class="two"><div class="stack"><section class="card next"><div style="flex:1"><p class="soft">Bài tiếp theo của bạn</p><h1 style="margin:4px 0">${esc(stepName(s))}</h1><p class="soft">${s.k==='script'?`<span class="en">${esc(scById(s.id).q)}</span>`:s.k==='idea'?esc(IDEAS[s.i].g):`Unit ${u.n}: ${esc(u.vi)}`}</p><button class="btn" data-step="${s.id}">${Object.keys(S.done).length?'Học tiếp':'Bắt đầu'}</button></div>${sky('cloud')}</section>
  <section class="card"><h2>Hôm nay</h2><p class="soft sm" style="margin-bottom:6px">${dn?`Đã xong ${dn}/${S.goal} hoạt động.`:`Mục tiêu nhẹ: ${S.goal} hoạt động, khoảng 20 phút.`}</p>
  ${d?td('data-act="review"','redo',`Ôn ${d} cụm đến hạn`,'Trả lời càng chắc, cụm càng lâu mới quay lại'):''}
  ${skillToday(m.n,td)}${td('data-act="rand3"','doc','Đọc 3 script ngẫu nhiên','Chữ ẩn dần theo số lần bạn đã đọc')}
  ${td('data-act="say"','mic','Đọc và chấm','Cụm trước, câu sau, xem từ nào chưa rõ')}
  ${td('data-act="up"','swap','Nâng câu band 6 lên band 9','Sáu câu, tự nói lại trước khi xem mẫu')}
  ${td('data-act="chunks"','bolt','Bật cụm','Nhìn câu tiếng Việt, nói thành tiếng Anh')}
  ${td('data-act="lens"','bulb','Một câu hỏi, bốn góc nhìn','Tập nghĩ ra ý khi đầu trống rỗng')}</section></div>
  <div class="stack"><section class="card"><h2>Tuần này</h2><div class="week">${['T2','T3','T4','T5','T6','T7','CN'].map((x,i)=>{const on=S.days[day(i-w)];return `<div class="${on?'on':''} ${i===w?'now':''}"><i>${on||''}</i>${x}</div>`}).join('')}</div><p class="soft sm" style="margin-top:12px">Gợi ý cho ${RHYTHM[w][0]}: <b>${RHYTHM[w][1]}</b></p></section>
  <section class="card"><h2>Giai đoạn ${m.n}: ${esc(m.t)}</h2><p class="soft sm" style="margin:4px 0 10px">${esc(m.f)}</p><div class="bar"><i style="width:${done/m.steps.length*100}%"></i></div><p class="soft sm" style="margin-top:7px">${done}/${m.steps.length} bài</p></section>
  <section class="card"><h2>Cụm của hôm nay</h2><div style="display:flex;margin-top:8px"><div style="flex:1"><p class="en ph" style="font-size:24px">${esc(phr.en)}</p><p class="soft sm">${esc(phr.vi)}</p></div>${spk(plain(phr),'s')}</div><p class="en" style="margin-top:8px">${hi(phr)}</p></section>
  ${installCard()}<section class="card"><h2>Bốn kỹ năng</h2><div class="chips" style="margin-top:8px"><button class="chip" data-sk="s" aria-pressed="true">Speaking</button><button class="chip" data-sk="w">Writing</button><button class="chip" disabled>Listening</button><button class="chip" disabled>Reading</button></div><p class="soft sm" style="margin-top:8px">Listening và Reading sẽ làm sau.</p></section></div></div>`},
 path(){const cur=nextStep(),cm=modOf(cur);if(openM===null)openM=cm.n;
  return `<div class="head"><h1>Lộ trình 18 tháng</h1><p>Đi theo tiến độ của bạn, không theo lịch. Qua được chặng kiểm tra thì sang giai đoạn sau; chưa qua thì ở lại thêm, không sao cả.</p></div>`+MODS.map(m=>{const dn=m.steps.filter(x=>S.done[x.id]).length,o=openM===m.n;let h='',lu=0;
   if(o)m.steps.forEach((s,i)=>{if(s.u!==lu){if(lu)h+='</div>';lu=s.u;const u=UNITS[s.u-1];h+=`<div class="uh"><span class="n">${u.n}</span><div><h2>${esc(u.vi)}</h2><p class="soft sm">${esc(u.goal)}</p></div></div><div class="path">`}
    const c=S.done[s.id]||0,x=[0,46,70,46,0,-46,-70,-46][i%8];h+=`<div class="node ${c>=3?'d':c?'p':''} ${s===cur?'cur':''}" style="transform:translateX(${x}px)"><button class="nb" data-step="${s.id}" aria-label="${esc(stepName(s))}">${ic(stepIcon(s))}</button><span class="lb">${esc(stepName(s))}</span><span class="pips">${[1,2,3].map(z=>`<i class="${c>=z?'on':''}"></i>`).join('')}</span></div>`});
   return `<section class="mod ${m===cm?'cur':''} ${dn===m.steps.length?'fin':''}"><button data-mod="${m.n}" aria-expanded="${o}"><span class="no">${m.n}</span><span><h2>${esc(m.t)}</h2><span class="soft sm">${m.m}. ${esc(m.f)}</span></span><span class="pc">${dn}/${m.steps.length}</span></button>${o?`<div class="mbody"><div class="info"><div><h3>Chặng kiểm tra để đi tiếp</h3><p>${esc(m.c)}</p></div></div>${skillList(m.n)}${h}</div></div>`:''}</section>`}).join('')},
 idea(){return `<div class="head"><h1>Phát triển ý</h1><p>Mười hai khung để từ một câu ngắn thành câu trả lời đầy đủ. Mỗi bài: xem khung, xem mẫu lớn dần, chọn câu nối, rồi tự nói từng tầng.</p></div><details class="card coach"><summary><h2>Người chấm nói gì trong video của bạn</h2><p class="soft sm">${COACH.length} lời khuyên, tóm từ phần nhận xét. Bấm để mở.</p></summary>${COACH.map(c=>`<div class="ci"><h3>${esc(c[0])}</h3><p>${esc(c[1])}</p><p class="soft sm">Video: ${esc(c[2])}</p></div>`).join('')}</details><div class="grid">${IDEAS.map((d,i)=>`<button class="card" style="text-align:left" data-step="i${i}"><span class="tag">Bài ${i+1}</span>${S.done['i'+i]?` <span class="soft sm">đã học ${S.done['i'+i]} lần</span>`:''}<h2 style="margin:9px 0 4px">${esc(d.t)}</h2><p class="soft">${esc(d.g)}</p></button>`).join('')}</div>`},
 talk(){const lv=scl||0,li=SC.filter(s=>s.tp===undefined&&(!lv||s.l===lv));const c=(a,icn,t,d)=>`<button class="card" style="text-align:left" data-act="${a}"><span style="color:var(--pri)">${ic(icn)}</span><h2 style="margin:6px 0 3px">${t}</h2><p class="soft sm">${d}</p></button>`;
  return `<div class="head"><h1>Luyện nói</h1><p>Bắt đầu bằng đọc script. Khi thấy quen miệng, chuyển sang tự nói.</p></div><div class="grid">${c('rand3','doc','Script ngẫu nhiên','Bốc 3 bài, bài còn vấp gặp lại nhiều hơn')}${c('say','mic','Đọc và chấm','Đọc cụm, rồi đọc cả câu. Máy chỉ ra từ và âm chưa rõ')}${c('up','swap','Band 6 lên band 9','Biến câu đơn giản thành câu có chi tiết, sắc thái')}${c('chunks','bolt','Bật cụm','Từ câu tiếng Việt sang tiếng Anh')}${c('lens','bulb','Bốn góc nhìn','Một câu Part 3, mỗi góc một câu')}${c('taboo','swap','Nói vòng','Tả từ mà không nói ra nó, để không đứng hình khi quên từ')}${c('three','redo','Kể ba lần','Cùng một câu chuyện, mỗi lần gọn và mượt hơn')}${c('mock','mic','Thi thử','Đủ ba phần, ghi âm và nghe lại')}</div>
  ${bankList()}
  <h2 style="margin:28px 0 4px">Kho script</h2><p class="soft" style="margin-bottom:12px">Đọc để quen nhịp và cách triển khai. Khi thi, hãy nói chuyện của bạn, vì học thuộc bài mẫu dễ bị nhận ra và trừ điểm.</p><div class="chips" style="margin-bottom:12px">${['Tất cả'].concat(SLEVEL.slice(1).map((x,i)=>`${i+1}. ${x}`)).map((x,i)=>`<button class="chip" data-scl="${i}" aria-pressed="${i===lv}">${x}</button>`).join('')}</div>${li.map(scRow).join('')}`},
 bank(){return `<div class="head"><h1>Kho cụm</h1><p>${allP().length} cụm. Gặp cụm hay trong podcast hay sách, thêm vào đây kèm câu gốc để ôn cùng.</p></div><div style="display:grid;grid-template-columns:1fr auto;gap:10px"><input id="kt" type="search" placeholder="Tìm tiếng Anh hoặc tiếng Việt" value="${esc(kf.t)}" aria-label="Tìm cụm"><button class="btn" data-add>Thêm cụm</button></div><div class="chips" style="margin:12px -4px">${[['all','Tất cả'],['learn','Đang học'],['due','Cần ôn'],['own','Của tôi']].map(x=>`<button class="chip" data-kf="${x[0]}" aria-pressed="${kf.f===x[0]}">${x[1]}</button>`).join('')}</div><div id="kl">${kList()}</div>`}
};
const pRow=p=>`<details class="pr"><summary><span><span class="en">${esc(p.en)}</span><br><span class="soft sm">${esc(p.vi)}</span></span><span class="r">${p.own?'của tôi':p.u.tp!==undefined||p.u.wr?'':'unit '+p.u.n}</span></summary><div class="in"><div style="display:flex"><p class="en" style="flex:1;font-size:18px">${hi(p)}</p>${spk(vo(p),'s')}</div><p class="soft">${esc(p.xv||'')}</p>${p.nt?`<p class="note">${esc(p.nt)}</p>`:''}${p.u&&p.u.wr?'':`<button class="link" data-one="${p.id}" style="margin-right:16px">Đọc và chấm${S.say&&S.say[p.id]?` (cao nhất ${S.say[p.id]}%)`:''}</button>`}${p.own?`<button class="link" data-del="${p.id}">Xóa cụm này</button>`:!S.srs[p.id]?`<button class="link" data-srs="${p.id}">Đưa vào danh sách ôn</button>`:''}</div></details>`;
const scRow=s=>`<button class="pr" style="display:flex;width:100%;text-align:left;padding:13px 16px;align-items:center" data-scr="${s.id}"><span style="flex:1"><span class="en" style="font-size:18px">${esc(s.q.split(':')[0])}</span><br><span class="soft sm">${PLAB[s.p]}, ${s.s.length} câu${s.un?', bài mẫu unit '+s.un:''}</span></span><span class="soft sm" style="margin-left:10px;white-space:nowrap">${S.done[s.id]?'đọc '+S.done[s.id]+' lần':''}</span></button>`;
function kList(){const t=kf.t.toLowerCase().trim(),dd=new Set(due());const l=allP().filter(p=>(!t||p.en.toLowerCase().includes(t)||p.vi.toLowerCase().includes(t))&&(kf.f==='all'||(kf.f==='learn'&&S.srs[p.id])||(kf.f==='due'&&dd.has(p.id))||(kf.f==='own'&&p.own)));
 if(!l.length)return `<p class="soft" style="padding:24px 0">${t?'Không tìm thấy cụm nào.':kf.f==='own'?'Bạn chưa thêm cụm nào.':kf.f==='due'?'Không có cụm nào đến hạn hôm nay.':kf.f==='learn'?'Học bài Cụm mới đầu tiên thì cụm sẽ xuất hiện ở đây.':'Không tìm thấy cụm nào.'}</p>`;
 return l.slice(0,150).map(pRow).join('')+(l.length>150?`<p class="soft">Còn ${l.length-150} cụm nữa. Gõ để tìm.</p>`:'')}

/* ---------- hộp thoại ---------- */
function modal(h){$('modal').innerHTML=`<div class="card">${h}</div>`;$('modal').classList.add('on')}
const unmodal=()=>{$('modal').classList.remove('on');$('modal').innerHTML=''};
function settings(){pickVoice();const ck=(id,t,v)=>`<label class="ck"><input type="checkbox" id="${id}" ${v?'checked':''}>${t}</label>`;
 modal(`<h1>Cài đặt</h1><div class="f"><label for="sv">Giọng đọc</label><select id="sv"><option value="">Giọng nữ tự nhiên</option><option value="*" ${S.voice==='*'?'selected':''}>Giọng của máy, tự chọn</option>${enVoices().map(v=>`<option ${v.name===S.voice?'selected':''} value="${esc(v.name)}">${esc(v.name)} (${v.lang})</option>`).join('')}</select></div>
 <div class="f"><label for="sr">Tốc độ đọc</label><select id="sr">${[[.75,'Chậm'],[.92,'Vừa'],[1.05,'Tự nhiên']].map(x=>`<option value="${x[0]}" ${x[0]===S.rate?'selected':''}>${x[1]}</option>`).join('')}</select></div>
 <div class="f"><label for="st">Màu nền</label><select id="st">${[['','Hồng pastel'],['dark','Hồng tối'],['auto','Theo máy']].map(x=>`<option value="${x[0]}" ${x[0]===(S.theme||'')?'selected':''}>${x[1]}</option>`).join('')}</select></div>
 <div class="f"><label for="sg">Số hoạt động mỗi ngày</label><select id="sg">${[1,2,3,4,6].map(x=>`<option ${x===S.goal?'selected':''}>${x}</option>`).join('')}</select></div>
 <div class="f">${ck('sc','Hiện đồng hồ khi nói',S.clock)}${ck('sf','Âm báo đúng sai',S.sfx)}</div>
 <div class="f"><label>Dùng như app và học khi mất mạng</label><button class="btn ghost" data-install>Cách cài lên điện thoại</button><button class="btn ghost" data-dl>Tải sẵn toàn bộ giọng đọc (khoảng 100 MB)</button></div><div class="f"><label>Chuyển tiến độ sang máy khác</label><p class="soft sm">Tiến độ lưu riêng trên từng máy. Chép mã ở máy này rồi dán vào máy kia.</p><button class="btn ghost" id="ex">Chép mã tiến độ</button><textarea id="im" rows="2" placeholder="Dán mã vào đây" aria-label="Mã tiến độ"></textarea><button class="btn ghost" id="ib">Nhập mã, thay tiến độ trên máy này</button></div>
 <p class="soft sm" style="margin-top:16px">Bản ghi âm chỉ nằm trong máy và mất khi đóng trang. Trên máy tính, phần chép lời dùng dịch vụ nhận giọng của trình duyệt, nên âm thanh có thể được gửi tới hãng trình duyệt.</p>
 <div class="f"><label>Liên hệ học kèm</label><div class="ctb">${MAILZ}</div></div>
 <button class="btn full" id="sx" style="margin-top:18px">Xong</button>`);
 $('sx').onclick=()=>{S.voice=$('sv').value;S.rate=+$('sr').value;S.goal=+$('sg').value;S.theme=$('st').value;document.documentElement.className=S.theme==='dark'||(S.theme==='auto'&&matchMedia('(prefers-color-scheme:dark)').matches)?'dark':'';S.clock=$('sc').checked;S.sfx=$('sf').checked;save();pickVoice();unmodal();draw()};
 $('ex').onclick=()=>copy(btoa(unescape(encodeURIComponent(JSON.stringify(S)))));
 $('ib').onclick=()=>{try{const o=JSON.parse(decodeURIComponent(escape(atob($('im').value.trim()))));if(!o||typeof o.done!=='object'||typeof o.srs!=='object')throw 0;S=Object.assign({},FRESH,o);save();unmodal();draw();toast('Đã nhập tiến độ')}catch(e){toast('Mã không đúng. Hãy chép lại toàn bộ mã.')}}}
function addForm(){modal(`<h1>Thêm cụm của tôi</h1><div class="f"><label for="a1">Cụm tiếng Anh</label><input id="a1" class="en" autocapitalize="off"></div><div class="f"><label for="a2">Nghĩa</label><input id="a2"></div><div class="f"><label for="a3">Câu gốc có chứa đúng cụm đó</label><textarea id="a3" class="en" rows="3"></textarea></div><p id="ae" style="color:var(--bad);margin-top:8px"></p><div class="row" style="margin-top:12px"><button class="btn ghost" id="ac">Hủy</button><button class="btn" id="as">Lưu cụm</button></div>`);
 $('ac').onclick=unmodal;$('as').onclick=()=>{const en=$('a1').value.trim(),vi=$('a2').value.trim(),x=$('a3').value.trim().replace(/[{}]/g,''),i=x.toLowerCase().indexOf(en.toLowerCase());if(!en||!vi)return $('ae').textContent='Cần có cụm tiếng Anh và nghĩa.';if(x&&i<0)return $('ae').textContent='Câu gốc chưa chứa đúng cụm bạn nhập.';
  const id='o'+Date.now();S.own.push({id,en,vi,ex:x?x.slice(0,i)+'{'+x.slice(i,i+en.length)+'}'+x.slice(i+en.length):'{'+en+'}',xv:x?'':vi});S.srs[id]={b:1,d:day(1)};save();unmodal();draw();toast('Đã lưu, mai sẽ có trong phần ôn')}}

/* ---------- sự kiện ---------- */
const ACT={review,rand3:()=>{const r=randScripts(3);openScript(r[0],r.slice(1))},chunks:drillChunks,lens:drillLens,taboo:drillTaboo,say:()=>drillSay(),up:()=>drillUp(),three:drill321,mock};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(e.target.id==='modal')return unmodal();if(!b)return;const d=b.dataset;
 if(d.say!==undefined){e.preventDefault();return say(d.say)}
 if('close'in d)return closePlay();if(d.tab)return tabTo(d.tab);if('set'in d)return settings();if('add'in d)return addForm();
 if(d.step){const s=STEPS.find(x=>x.id===d.step);return openStep(s||{k:'idea',i:+d.step.slice(1)})}
 if(d.act)return ACT[d.act]();if(d.one){const p=getP(d.one);return run([learnQ(p,{end:'Xong'})],'Đọc và chấm',()=>closePlay())}if(d.scr)return openScript(d.scr);
 if(d.mod){const n=+d.mod;openM=openM===n?0:n;draw();const el=document.querySelector(`[data-mod="${n}"]`);return el&&el.scrollIntoView({block:'start'})}
 if(d.scl!==undefined){scl=+d.scl;const y=scrollY;draw();return scrollTo(0,y)}
 if(d.kf){kf.f=d.kf;return draw()}
 if(d.srs){srsAdd(d.srs);save();b.remove();return toast('Đã đưa vào danh sách ôn')}
 if(d.del){S.own=S.own.filter(o=>o.id!==d.del);delete S.srs[d.del];save();return draw()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if($('modal').classList.contains('on'))return unmodal();if($('play').classList.contains('on'))return closePlay()}
 if(!$('play').classList.contains('on')||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
 if(/^[1-4]$/.test(e.key)){const o=document.querySelectorAll('#play .opts .opt')[+e.key-1];o&&o.click()}
 if(e.key==='Enter'&&e.target.tagName!=='BUTTON'){const b=$('go')||$('ck')||$('nx')||$('rv');b&&!b.disabled&&b.click()}});
addEventListener('pagehide',()=>{stopSay();stopRec()});
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
