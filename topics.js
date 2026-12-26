/* ---------- tab Topics: từ, cụm, mẫu câu, script theo chủ đề ---------- */
/* Unit trong lộ trình có cụm cùng chủ đề, theo thứ tự TOPICS */
const TUNIT=[[11],[16],[29],[7,26],[22],[8],[24],[17],[10],[25],[23],[12,27],[30],[31],[14],[13],[28],[],[9],[],[],[],[28,18]];
const TU=TOPICS.map((t,i)=>({n:'t'+i,tp:i,items:t.w}));
TU.forEach((u,i)=>{TOPICS[i].w.forEach((w,j)=>{P[u.n+'.'+j]={id:u.n+'.'+j,u,en:w[0],vi:w[1],ex:w[2],xv:w[3]}});
 TOPICS[i].s.forEach((s,j)=>SC.push({id:u.n+'s'+j,tp:i,l:s[0]+1,p:s[0],q:s[1],s:s[2].map(x=>['',x[0],x[1]])}))});
const tScr=i=>SC.filter(s=>s.tp===i);
const tSaid=i=>TOPICS[i].w.filter((_,j)=>S.srs['t'+i+'.'+j]).length;
let openT=null;
function topicsPage(){if(openT!==null)return topicPage(openT);
 return `<div class="head"><h1>Topics</h1><p>${TOPICS.length} chủ đề hay gặp, gom từ các sách của bạn. Mỗi chủ đề có cụm từ, mẫu câu và script cho Part 1, 2, 3. Câu ví dụ và script được soạn mới ở mức band 8 đến 9.</p></div><div class="grid">${TOPICS.map((t,i)=>{const n=tSaid(i),k=tScr(i).filter(s=>S.done[s.id]).length;return `<button class="card tpc" data-topic="${i}"><h2>${esc(t.vi)}</h2><p class="en soft">${esc(t.t)}</p><div class="bar"><i style="width:${(n+k)/(t.w.length+4)*100}%"></i></div><p class="soft sm">${n}/${t.w.length} cụm, ${k}/4 script</p></button>`}).join('')}</div>`}
function topicPage(i){const t=TOPICS[i],ex=[].concat(...(TUNIT[i]||[]).map(n=>unitP(UNITS[n-1])));
 return `<div class="head"><button class="link" data-topic="">Tất cả chủ đề</button><h1>${esc(t.vi)}</h1><p class="en">${esc(t.t)}</p></div>
 <div class="row tact"><button class="btn" data-tlearn="${i}">Học 5 cụm</button><button class="btn ghost" data-tsay="${i}">${ic('mic')}Đọc mẫu câu</button><button class="btn ghost" data-tq="${i}">Tự trả lời</button></div>
 <h2 class="th">Từ và cụm từ</h2>${t.w.map((_,j)=>pRow(P['t'+i+'.'+j])).join('')}
 ${ex.length?`<details class="pr"><summary><span><b>${ex.length} cụm cùng chủ đề trong Lộ trình</b><br><span class="soft sm">Bấm để mở</span></span></summary><div class="in">${ex.map(pRow).join('')}</div></details>`:''}
 <h2 class="th">Mẫu câu</h2>${t.p.map(x=>`<div class="pr"><div class="in pt1"><p class="en ph pat">${esc(x[0])}</p><p class="soft sm">${esc(x[1])}</p><div style="display:flex;margin-top:8px"><p class="en" style="flex:1;font-size:18px">${esc(x[2])}</p>${spk(x[2],'s')}</div><p class="soft">${esc(x[3])}</p></div></div>`).join('')}
 <h2 class="th">Script có sẵn</h2><p class="soft sm" style="margin-bottom:10px">Đọc để quen nhịp, rồi thay chi tiết bằng chuyện của bạn. Khi thi đừng đọc thuộc nguyên bài.</p>${tScr(i).map(scRow).join('')}
 <p class="soft sm" style="margin-top:18px">Chủ đề và nhiều cụm lấy từ: ${t.b.map(n=>esc(TBOOKS[n])).join('; ')}.</p>`}
/* học 5 cụm mỗi lượt: cụm, câu, ghi âm, rồi điền lại và nói từ tiếng Việt */
function topicLearn(i){const id='tp'+i,r=S.done[id]||0,ps=TOPICS[i].w.map((_,j)=>P['t'+i+'.'+j]),n=Math.ceil(ps.length/5),g=ps.slice((r%n)*5,(r%n)*5+5);
 run([...g.map(p=>learnQ(p)),...shuf(g).map(Q.gap),...shuf(g).slice(0,3).map(p=>Q.flash(p.xv,plain(p),p))],TOPICS[i].vi,()=>{S.done[id]=r+1;gymEnd()})}
function topicSay(i){run(TOPICS[i].p.map(x=>({t:'custom',go:next=>speakCard({ex:x[2],xv:x[3],nt:x[1],end:'Tiếp',head:`<p class="tag">${esc(x[0])}</p>`},next)})),'Mẫu câu',gymEnd)}
function topicAsk(i){run(tScr(i).map(s=>builderQ({p:s.p,q:s.q,model:s.s.map(x=>x[1]).join(' ')})),TOPICS[i].vi,gymEnd)}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.topic!==undefined){openT=d.topic===''?null:+d.topic;draw();return scrollTo(0,0)}
 if(d.tlearn)return topicLearn(+d.tlearn);if(d.tsay)return topicSay(+d.tsay);if(d.tq)return topicAsk(+d.tq)});

/* ---------- cài lên điện thoại, tải sẵn giọng đọc ---------- */
const isApp=()=>navigator.standalone===true||matchMedia('(display-mode:standalone)').matches;
let askInstall=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();askInstall=e;if(!$('play').classList.contains('on')&&!$('modal').classList.contains('on'))draw()});
addEventListener('appinstalled',()=>{askInstall=null;toast('Đã cài Sky Nine')});
const installCard=()=>isApp()||S.noapp?'':`<section class="card"><h2>Dùng như một app</h2><p class="soft sm" style="margin:4px 0 10px">Đặt Sky Nine lên màn hình chính, mở toàn màn hình.</p><button class="btn ghost" data-install>Cách cài</button> <button class="link" data-noapp style="margin-left:10px">Ẩn</button></section>`;
function installHelp(){if(askInstall){const a=askInstall;askInstall=null;return a.prompt()}
 const st=iOS?['Mở trang này bằng <b>Safari</b>.','Bấm nút <b>Chia sẻ</b> (hình vuông có mũi tên lên).','Chọn <b>Thêm vào MH chính</b>, rồi bấm <b>Thêm</b>.']:['Mở trang này bằng <b>Chrome</b> hoặc <b>Edge</b>. Trên iPhone, iPad thì dùng Safari.','Mở menu của trình duyệt.','Chọn <b>Cài đặt ứng dụng</b> hoặc <b>Thêm vào màn hình chính</b>.'];
 modal(`<h1>Cài Sky Nine</h1><ol class="inst">${st.map(x=>`<li>${x}</li>`).join('')}</ol><p class="soft sm">Trên iPhone, app lưu tiến độ riêng với Safari. Nếu đã học trên Safari, vào Cài đặt, chép mã tiến độ rồi dán vào app.</p><button class="btn full" id="ix" style="margin-top:16px">Đã hiểu</button>`);$('ix').onclick=unmodal}
async function saveAudio(b){if(!window.caches)return toast('Trình duyệt này không lưu được.');b.disabled=true;const hs=[...VSET].filter(Boolean),c=await caches.open('skynine-voice-1');let n=0,bad=0;
 const one=async()=>{while(hs.length){const u='audio/'+hs.pop()+'.mp3';try{if(!await c.match(u))await c.add(u)}catch(e){bad++}n++;if(n%20===0&&b.isConnected)b.textContent=`Đã tải ${Math.round(n/VSET.size*100)}%`}};
 await Promise.all([1,2,3,4,5,6].map(one));if(b.isConnected){b.disabled=false;b.textContent=bad?`Còn thiếu ${bad} câu, bấm để tải tiếp`:'Đã tải đủ giọng đọc'}}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if('install'in d)return installHelp();if('noapp'in d){S.noapp=1;save();return draw()}if('dl'in d)return saveAudio(b)});
