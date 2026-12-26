/* ---------- giọng đọc nữ có sẵn (thư mục audio/) ----------
   AUDIO là danh sách mã các câu đã có âm thanh. Câu nào chưa có, như cụm bạn tự thêm, thì dùng giọng của máy. */
/* từ lẻ giữ dấu nháy để I'll không lẫn với ill */
const vKey=t=>String(t).toLowerCase().replace(/[‘’']/g,/\s/.test(String(t).trim())?'':' ').replace(/[^a-z0-9]+/g,' ').trim();
function vHash(t){const s=vKey(t);let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}
 a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);
 return (4294967296*(2097151&b)+(a>>>0)).toString(36)}
const VSET=new Set((window.AUDIO||'').split(' '));
/* cả đoạn không có thì ghép từ các câu dài nhất đã có */
function vParts(t){if(VSET.has(vHash(t)))return[vHash(t)];const p=String(t).match(/[^.!?]+[.!?]+["”]?|[^.!?]+$/g)||[],o=[];let i=0;
 while(i<p.length){let j=p.length,h='';for(;j>i;j--){h=vHash(p.slice(i,j).join(''));if(VSET.has(h))break}if(j===i)return null;o.push(h);i=j}return o.length?o:null}
const VA=new Audio();VA.preload='auto';let vRun=0;
const VSIL='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
/* iPhone chỉ cho phát sau một lần chạm, nên mở khóa ở lần chạm đầu */
let vOpen=false;const vUnlock=()=>{if(vOpen)return;vOpen=true;if(!VA.src){VA.src=VSIL;const p=VA.play();p&&p.catch(()=>{})}};
addEventListener('touchend',vUnlock,{passive:true});addEventListener('click',vUnlock,true);
const vGet={};const vLoad=h=>vGet[h]||(vGet[h]=fetch('audio/'+h+'.mp3').then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>URL.createObjectURL(b)).catch(e=>{delete vGet[h];throw e}));
function vPlay(hs,rate,done,fail){const id=++vRun;hs.forEach(h=>vLoad(h).catch(()=>{}));let i=0;
 const step=()=>{if(id!==vRun)return;if(i>=hs.length)return done&&done();vLoad(hs[i]).then(u=>{if(id!==vRun)return;VA.onended=()=>{i++;step()};VA.src=u;VA.defaultPlaybackRate=rate;VA.playbackRate=rate;return VA.play()}).catch(e=>{if(id===vRun&&!(e&&e.name==='AbortError')){vRun++;e&&e.name==='NotAllowedError'?done&&done():fail()}})};step()}
function vStop(){vRun++;VA.onended=null;try{VA.pause()}catch(e){}}
