/* Chấm từng âm ngay trên máy. Mô hình âm vị zipformer 3M (k2-fsa/sherpa-onnx) chạy bằng onnxruntime-web.
   Cách chấm: khớp âm chuẩn với đoạn ghi, rồi so xác suất của âm chuẩn với mọi âm tiếng Anh khác tại chỗ đó. */
(function(root){
const NF=80,WIN=400,HOP=160,FFT=512,T_IN=45,T_SH=32;
const PH='AA0 AA1 AA2 AE0 AE1 AE2 AH0 AH1 AH2 AO0 AO1 AO2 AW0 AW1 AW2 AY0 AY1 AY2 B CH D DH EH0 EH1 EH2 ER0 ER1 ER2 EY0 EY1 EY2 F G HH IH0 IH1 IH2 IY0 IY1 IY2 JH K L M N NG OW0 OW1 OW2 OY0 OY1 OY2 P R S SH T TH UH0 UH1 UH2 UW0 UW1 UW2 V W Y Z ZH'.split(' ');
const ID={};PH.forEach((p,i)=>ID[p]=i+3);
const BASE=PH.map(p=>p.replace(/\d/,''));
/* fbank kiểu Kaldi */
const mel=f=>1127*Math.log(1+f/700);
const POV=new Float32Array(WIN).map((_,i)=>Math.pow(.5-.5*Math.cos(2*Math.PI*i/(WIN-1)),.85));
const BANK=(()=>{const lo=mel(20),hi=mel(7600),d=(hi-lo)/(NF+1),out=[];for(let b=0;b<NF;b++){const l=lo+b*d,c=l+d,r=c+d,w=[];for(let k=0;k<FFT/2;k++){const m=mel(k*16000/FFT);if(m>l&&m<r)w.push([k,m<=c?(m-l)/(c-l):(r-m)/(r-c)])}out.push(w)}return out})();
const COS=new Float64Array(FFT/2),SIN=new Float64Array(FFT/2);for(let i=0;i<FFT/2;i++){COS[i]=Math.cos(2*Math.PI*i/FFT);SIN[i]=-Math.sin(2*Math.PI*i/FFT)}
function fft(re,im){const n=FFT;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
  for(let s=2;s<=n;s<<=1){const h=s>>1,q=n/s;for(let i=0;i<n;i+=s)for(let k=0;k<h;k++){const c=COS[k*q],d=SIN[k*q],a=i+k,b=a+h,x=re[b]*c-im[b]*d,y=re[b]*d+im[b]*c;re[b]=re[a]-x;im[b]=im[a]-y;re[a]+=x;im[a]+=y}}}
function fbank(x){const n=Math.round(x.length/HOP),out=new Float32Array(n*NF),re=new Float64Array(FFT),im=new Float64Array(FFT),L=x.length;
  for(let f=0;f<n;f++){const st=f*HOP+HOP/2-WIN/2;let m=0;re.fill(0);im.fill(0);
    for(let i=0;i<WIN;i++){let k=st+i;while(k<0||k>=L)k=k<0?-k-1:2*L-1-k;re[i]=x[k];m+=x[k]}m/=WIN;
    for(let i=0;i<WIN;i++)re[i]-=m;for(let i=WIN-1;i>0;i--)re[i]-=.97*re[i-1];re[0]-=.97*re[0];
    for(let i=0;i<WIN;i++)re[i]*=POV[i];fft(re,im);
    for(let b=0;b<NF;b++){let e=0;for(const w of BANK[b])e+=w[1]*(re[w[0]]*re[w[0]]+im[w[0]]*im[w[0]]);out[f*NF+b]=Math.log(Math.max(e,1.1920929e-7))}}
  return{n,d:out}}
/* mô hình */
let ort,enc,dec,joi,INFO;
const SHAPE={};
async function load(o,files){ort=o;const op={executionProviders:['wasm'],graphOptimizationLevel:'all'};
  enc=await ort.InferenceSession.create(files.enc,op);dec=await ort.InferenceSession.create(files.dec,op);joi=await ort.InferenceSession.create(files.joi,op)}
function states(){const s={},L=[64,32,16,8,16,32],f=(...d)=>new ort.Tensor('float32',new Float32Array(d.reduce((a,b)=>a*b,1)),d),H=[4,4,4,8,4,4];
  for(let i=0;i<6;i++){const l=L[i],h=H[i];s['cached_key_'+i]=f(l,1,32*h);s['cached_nonlin_attn_'+i]=f(1,1,l,96);s['cached_val1_'+i]=f(l,1,12*h);s['cached_val2_'+i]=f(l,1,12*h);s['cached_conv1_'+i]=f(1,128,7);s['cached_conv2_'+i]=f(1,128,7)}
  s.embed_states=f(1,128,3,19);s.processed_lens=new ort.Tensor('int64',new BigInt64Array(1),[1]);return s}
async function encode(x){const pad=new Float32Array(x.length+16000*.9);pad.set(x,16000*.3);
  const fb=fbank(pad),out=[];let s=states();
  for(let p=0;p+T_IN<=fb.n;p+=T_SH){const r=await enc.run(Object.assign({x:new ort.Tensor('float32',fb.d.slice(p*NF,(p+T_IN)*NF),[1,T_IN,NF])},s));
    const e=r.encoder_out;for(let t=0;t<e.dims[1];t++)out.push(e.data.slice(t*320,(t+1)*320));const q={};for(const k in s)q[k]=r['new_'+k];s=q}
  return out}
async function logits(E,ctx){/* E: T khung, ctx: mảng cặp âm trước → [n][t] = mảng log xác suất 72 ký hiệu đầu */
  const N=ctx.length,T=E.length,y=new BigInt64Array(N*2);ctx.forEach((c,i)=>{y[2*i]=BigInt(c[0]);y[2*i+1]=BigInt(c[1])});
  const D=(await dec.run({y:new ort.Tensor('int64',y,[N,2])})).decoder_out.data,R=[];
  const ea=new Float32Array(T*320);E.forEach((e,t)=>ea.set(e,t*320));const et=new ort.Tensor('float32',ea,[T,320]);
  for(let n=0;n<N;n++){const da=new Float32Array(T*320),d=D.slice(n*320,(n+1)*320);for(let t=0;t<T;t++)da.set(d,t*320);
    const g=(await joi.run({encoder_out:et,decoder_out:new ort.Tensor('float32',da,[T,320])})).logit.data,o=[];
    for(let t=0;t<T;t++){const b=t*263;let m=-1e9,z=0;for(let k=0;k<72;k++)if(g[b+k]>m)m=g[b+k];const l=new Float32Array(72);for(let k=0;k<72;k++){l[k]=Math.exp(g[b+k]-m);z+=l[k]}for(let k=0;k<72;k++)l[k]/=z;o.push(l)}R.push(o)}
  return R}
async function align(E,ids){const seq=[-1,0].concat(ids),N=ids.length,T=E.length,ctx=[];for(let n=0;n<=N;n++)ctx.push([seq[n],seq[n+1]]);
  const P=await logits(E,ctx),I=-1e9,S=[],B=[];let c=new Float64Array(N+1).fill(I);c[0]=0;
  const lg=v=>Math.log(Math.max(v,1e-5));
  for(let t=0;t<T;t++){const q=new Float64Array(N+1).fill(I),b=new Uint8Array(N+1);for(let n=0;n<=N;n++){const a=c[n]+lg(P[n][t][0]);q[n]=a;if(n){const v=c[n-1]+lg(P[n-1][t][ids[n-1]]);if(v>a){q[n]=v;b[n]=1}}}c=q;B.push(b)}
  const at=new Array(N);let n=N;for(let t=T-1;t>=0&&n>0;t--)if(B[t][n]){at[n-1]=t;n--}
  return{P,at,ll:c[N]/N,ok:n===0}}
/* chấm điểm */
const VOW=/^[AEIOU]/,isV=p=>VOW.test(p),FN=new Set('a an the and or of to for from at as but that than them him her his he us you your my me i i\'m i\'d i\'ll it\'s it is was were are am be been can could would should have has had do does with in on so if when there their they we she'.split(' '));
/* những âm chấp nhận được thay cho âm chuẩn: khác biệt Anh–Mỹ, âm yếu, nối âm */
function okFor(p,ctx){const b=p.replace(/\d/,''),u=/0$/.test(p),o=[b];
  if(isV(b)){if(ctx.fn)return null;
    if(u)o.push('AH','IH','EH','UH','ER','AE','AA','AO','IY','UW','OW');
    const m={AA:['AO','AH'],AO:['AA','OW'],OW:['AO'],UW:['UH'],UH:['UW'],ER:['AH','EH','AO'],AH:['AA'],AW:['AE','AA'],AY:['AA'],OY:['AO']}[b];if(m)o.push(...m);
    if(b==='AE'&&/^(F|S|TH|N|M|L)$/.test(ctx.next))o.push('AA');if(b==='IY'&&(ctx.next==='R'))o.push('IH');if(b==='EY'&&ctx.next==='R')o.push('EH');if(b==='EH'&&ctx.next==='R')o.push('EY','AE')}
  else{if(b==='T'&&ctx.pv&&ctx.nv)o.push('D');if(b==='Z'&&ctx.last)o.push('S');if(b==='T'&&ctx.next==='Y')o.push('CH');if(b==='D'&&ctx.next==='Y')o.push('JH');if(b==='N'&&/^[KG]$/.test(ctx.next))o.push('NG');if(b==='T'&&ctx.next==='R')o.push('CH');if(b==='D'&&ctx.next==='R')o.push('JH');if(b==='W'&&ctx.next==='')o.push('W')}
  return new Set(o)}
/* words: [{w, ph:[âm]}] → điểm từng âm, từng từ, cả câu */
async function score(x,words){const all=[];words.forEach((w,wi)=>w.ph.forEach((p,i)=>all.push({p,wi,i,last:i===w.ph.length-1})));
  const E=await encode(x),T=E.length;if(T<all.length+2)return{short:true};
  const A=await align(E,all.map(a=>ID[a.p]));if(!A.ok)return{short:true};
  all.forEach((a,n)=>{const w=words[a.wi],pr=n?all[n-1].p.replace(/\d/,''):'',nx=n+1<all.length?all[n+1].p.replace(/\d/,''):'';
    const inW=n+1<all.length&&all[n+1].wi===a.wi,ctx={fn:FN.has(w.w.toLowerCase()),next:nx,pv:pr&&(isV(pr)||pr==='R'),nv:nx&&isV(nx),last:a.last},g=okFor(a.p,ctx);
    const lo=Math.max(n?A.at[n-1]:0,A.at[n]-2),hi=Math.min(n+1<all.length?A.at[n+1]:T-1,A.at[n]+2);let best=0,alt=0,altP='';
    for(let t=lo;t<=hi;t++){const l=A.P[n][t];let s=0,z=1e-6;for(let k=3;k<72;k++){z+=l[k];if(!g?isV(BASE[k-3]):g.has(BASE[k-3]))s+=l[k]}
      const pres=Math.min(1,z/.25),v=s/z*pres;if(v>best)best=v;if(t===A.at[n]){for(let k=3;k<72;k++)if(l[k]>alt){alt=l[k];altP=BASE[k-3]}}}
    a.raw=best;a.heard=altP;a.t=A.at[n];
    const b=a.p.replace(/\d/,'');
    /* r sau nguyên âm (giọng Anh) và t/d cuối cụm phụ âm được phép lướt */
    a.opt=(b==='R'&&pr&&isV(pr)&&!(nx&&isV(nx)))||(/^[TD]$/.test(b)&&a.last&&pr&&!isV(pr)&&n+1<all.length&&!isV(nx))||(b==='HH'&&ctx.fn)||(ctx.fn&&/^[DV]$/.test(b)&&a.last);
    a.s=Math.round(100*Math.pow(Math.min(1,best),.35));if(a.opt&&a.s<75)a.skip=true});
  const W=words.map((w,wi)=>{const l=all.filter(a=>a.wi===wi),c=l.filter(a=>!a.skip),u=c.length?c:l,m=u.reduce((q,a)=>q+a.s,0)/u.length,mn=Math.min(...u.map(a=>a.s)),s=Math.round(c.length?m*.6+mn*.4:m);return{w:w.w,s,ph:l.map(a=>({p:a.p,s:a.s,skip:!!a.skip,heard:a.heard,t:a.t}))}});
  const tot=W.reduce((q,w)=>q+w.ph.length,0);
  return{words:W,s:Math.round(W.reduce((q,w)=>q+w.s*w.ph.length,0)/tot),ll:A.ll}}
root.SkyEngine={load,fbank,encode,align,PH,ID,BASE,logits,score};
})(typeof window==='undefined'?globalThis:window);
