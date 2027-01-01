'use strict';
// Ebru teknesi. Her boya lekesi bir çokgen; damla, tarak, burgu ve biz bütün noktaları suyun ittiği gibi iter.
const BW=361,BH=481; // teknenin kendi ölçüsü
const TR=[['lale','Lale'],['papatya','Papatya'],['yurek','Yürek'],['battal','Battal'],['tarak','Taraklı'],['bulbul','Bülbül yuvası']];
const PL={ // su, serbest boyalar, çiçek zemini, çiçek (ana, ikinci, orta), yaprak, benek
  klasik:['Klasik','#D8D0BE',['#1E3A6E','#A93226','#2F8F94','#D9A441','#EFE4CC'],['#9DBFCB','#EFE4CC','#F6F1E6'],['#A93226','#D9808F','#D9A441'],'#3F6B3C','#F6F1E6'],
  gece:['Gece','#C9C2B2',['#14264F','#1E3A6E','#C99A3B','#E9DDC2','#2C6E8C'],['#14264F','#1E3A6E','#2C5C86'],['#E3B85A','#FBF3DF','#A93226'],'#7FA36B','#F3E3B8'],
  pastel:['Pastel','#E4DDD0',['#E3A3AE','#A9C6D6','#F1E6CF','#B9CFB2','#C7B3D6'],['#DCE8EC','#F6EFE2','#F3DDE0'],['#D9738A','#F7D5DB','#EBC06B'],'#7E9F78','#FFFFFF'],
  toprak:['Toprak','#DCD0B8',['#6E3B22','#B5652F','#DDB873','#4B5A3E','#F0E3C8'],['#E5D2AE','#F0E3C8','#CDB48A'],['#8E2F22','#D98B52','#E6BC63'],'#4E6139','#FAF1DC']};
const eb=Object.assign({ad:'Salavat',oku:'Allahümme salli alâ Muhammed',hedef:100,n:0,tur:'lale',pal:'klasik',to:Date.now()%1e6|0,d:[],c:[],bit:0},store.get('ebru',null)||{}); // d: dokunulan yerler, c: parmak izleri [sayı, x, y, ...]
const ebSave=()=>store.set('ebru',eb);
const rasgele=s=>{let t=(s|0)||1;return()=>{t=t+0x6D2B79F5|0;let x=Math.imul(t^t>>>15,1|t);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296}};

// ---------- Hareketler: [0,x,y,yarıçap,renk] damla, [1,x,y,dx,dy,güç,en] tarak dişi, [2,x,y,açı,çap] burgu, [3,x,y,dx,dy,en] biz, [4,[...]] biz yolu
function biz(p,g,k){const o=[];for(let i=1;i<p.length;i++){const[ax,ay]=p[i-1],[bx,by]=p[i],L=Math.hypot(bx-ax,by-ay),n=Math.max(1,Math.round(L/(g*.4))),dx=(bx-ax)/n,dy=(by-ay)/n;for(let j=0;j<n;j++)o.push([3,ax+dx*(j+.5),ay+dy*(j+.5),dx*k,dy*k,g])}return[4,o]}
function wPlan(e){ // hedefe göre hangi zikirde ne olacağı; aynı tohum aynı ebruyu verir
  const R=rasgele(e.to*7+3),ar=(a,b)=>a+(b-a)*R(),P=PL[e.pal]||PL.klasik,N=e.hedef,plan=Array.from({length:N},()=>[]);
  const cicek=['lale','papatya','yurek'].includes(e.tur),renk=cicek?P[3]:P[2],son=cicek?.66:e.tur==='battal'?1:.74;
  const yay=(l,a,b)=>l.forEach((o,i)=>plan[Math.min(N-1,Math.floor((a+(b-a)*(i+.5)/l.length)*N))].push(o));
  // zemin: çok hedefte damlalar küçülür, toplam boya aynı kalır
  const nb=Math.max(120,Math.min(300,Math.round(N*son*.55))),k=Math.sqrt(200/nb),l=[];
  const dam=(a,b,c)=>[0,ar(-16,BW+16),ar(-16,BH+16),ar(a,b)*ar(.62,1),c];
  for(let i=0;i<nb;i++)l.push([...dam(21*k,42*k,renk[R()*renk.length|0]),1]);
  const or=[];for(let i=0;i<nb*.6;i++)or.push(dam(7*k,21*k,renk[R()*renk.length|0]));
  const be=[];for(let i=0;i<150;i++)be.push(dam(1.3,4,R()<.6?P[6]:renk[R()*renk.length|0]));
  yay(l,0,son*.8);yay(or,son*.3,son*.94);yay(be,son*.45,son);
  const S=(x,y,r,c)=>[0,x,y,r,c];
  if(e.tur==='tarak'){const t=[];for(let i=0;i<13;i++)t.push([1,0,i*40+2,i%2?-1:1,0,46,9]);yay(t,.76,.88);const u=[];for(let i=0;i<25;i++)u.push([1,i*15+1,0,0,1,30,3.2]);yay(u,.88,1)}
  if(e.tur==='bulbul'){const t=[];for(let i=0;i<7;i++)for(let j=0;j<5;j++)t.push([2,j*80+20+(i%2)*40-20,i*78+8,5.2,27]);yay(t,.76,1)}
  const[a,b,c]=P[4],Y=P[5],F=[];
  if(e.tur==='yurek')for(let i=0;i<3;i++)for(let j=0;j<2;j++){const x=103+j*155,y=88+i*152;[[34,a],[26,b],[20,a],[14,c],[8,P[2][0]]].forEach(([r,q])=>F.push(S(x,y,r,q)));F.push(biz([[x,y-72],[x,y+52]],5.5,.95))}
  if(e.tur==='lale'){const s=1.22,X=(p,q)=>[180+p*s,218+q*s],D=(p,q,r,z)=>F.push(S(...X(p,q),r*s,z)),B=(l,g,z=1)=>F.push(biz(l.map(v=>X(...v)),g*s,z));
    D(0,176,8.5,Y);B([[0,184],[1,110],[0,26]],5);B([[0,170],[0,100],[0,26]],3.4);
    for(const m of[-1,1]){for(const q of[0,1])D(m*(12+q*9),158-q*16,8.5,Y);B([[m*10,166],[m*26,128],[m*42,84],[m*50,30],[m*50,8]],6)}
    [[36,a],[27,b],[20,a],[10,c]].forEach(([r,z])=>D(0,10,r,z));
    for(const m of[-1,1]){B([[m*13,14],[m*22,-28],[m*27,-62],[m*38,-100]],7.5);B([[m*25,-40],[m*34,-84],[m*46,-116]],4)}
    B([[0,8],[0,-50],[0,-92]],7);B([[0,-50],[0,-118]],3.6);for(const m of[-1,1])B([[m*58,-4],[m*38,-8]],11,.6)}
  if(e.tur==='papatya'){
    for(const[x,y]of[[120,160],[240,210],[182,320]]){F.push(S(180,440,9,Y));F.push(biz([[180,446],[(180+x)/2+(x-180)*.12,(440+y)/2],[x,y]],5,1))}
    for(const[x,y,s,r1,r2,o,n]of[[112,150,1.45,P[6],b,c,11],[252,205,1.2,b,P[6],c,10],[182,318,1.05,c,P[6],a,10]]){[[34,r1],[24,r2],[20,r1]].forEach(([q,z])=>F.push(S(x,y,q*s,z)));
      for(let i=0;i<n;i++){const t=i/n*2*Math.PI+.2,p=Math.cos(t),q=Math.sin(t);F.push(biz([[x+p*60*s,y+q*60*s],[x+p*17*s,y+q*17*s]],3.1*s,1))}F.push(S(x,y,10*s,o),S(x,y,4.5*s,a))}}
  if(F.length)yay(F,.67,1);return plan;
}
// ---------- Su
let wP=[],wPl=null,wKey='',wAn=[],wRaf=0,wGeri=[];
const KEN=4.2;let wX=0,wY=0;
function wT(o,t,x,y){ // noktanın yeni yeri; t: hareketin ne kadarı
  const k=o[0];
  if(k===0){const a=x-o[1],b=y-o[2],q=a*a+b*b+1e-6,s=Math.sqrt(1+t/q);wX=o[1]+a*s;wY=o[2]+b*s}
  else if(k===1){const g=t*o[5]*Math.exp(-Math.abs((o[1]-x)*o[4]+(y-o[2])*o[3])/o[6]);wX=x+o[3]*g;wY=y+o[4]*g}
  else if(k===2){const a=x-o[1],b=y-o[2],g=t*o[3]*Math.exp(-(a*a+b*b)/(o[4]*o[4])),c=Math.cos(g),s=Math.sin(g);wX=o[1]+a*c-b*s;wY=o[2]+a*s+b*c}
  else{const a=x-o[1],b=y-o[2],g=t*Math.exp(-(a*a+b*b)/(2*o[5]*o[5]));wX=x+o[3]*g;wY=y+o[4]*g}
}
const wUz=(o,t)=>o[0]===0?Math.abs(t)*9+2:o[0]===2?o[4]*2.7:o[0]===3?o[5]*3.6:1e9; // etkinin bittiği uzaklık
const wBuf=new Float64Array(60000);
function wUy(o,t){ // damlada t = yarıçap karesindeki artış
  const U=wUz(o,t),cx=o[1],cy=o[2];
  for(let i=0;i<wP.length;i++){
    const p=wP[i],b=p.b;if(U<1e8&&(b[0]>cx+U||b[2]<cx-U||b[1]>cy+U||b[3]<cy-U))continue;
    const s=p.p,n=s.length;let m=0,x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,ax=s[n-2],ay=s[n-1];wT(o,t,ax,ay);let px=wX,py=wY;
    for(let j=0;j<n&&m<59000;j+=2){
      const qx=s[j],qy=s[j+1];wT(o,t,qx,qy);const nx=wX,ny=wY,d=Math.hypot(nx-px,ny-py);
      if(d>KEN){const r=Math.min(24,Math.ceil(d/KEN*1.25));for(let z=1;z<r;z++){const u=z/r;wT(o,t,ax+(qx-ax)*u,ay+(qy-ay)*u);wBuf[m++]=wX;wBuf[m++]=wY}}
      else if(d<.45&&n>40&&j%4===0){ax=qx;ay=qy;continue}
      wBuf[m++]=nx;wBuf[m++]=ny;ax=qx;ay=qy;px=nx;py=ny;
    }
    if(m<6)continue;
    for(let j=0;j<m;j+=2){const x=wBuf[j],y=wBuf[j+1];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
    wP[i]=x1<-30||x0>BW+30||y1<-30||y0>BH+30?null:{c:p.c,p:Float32Array.from(wBuf.subarray(0,m)),b:[x0,y0,x1,y1]};
  }
  wP=wP.filter(Boolean);
}
function wYeni(x,y,c){const n=12,p=new Float32Array(n*2),r=.7;for(let i=0;i<n;i++){p[i*2]=x+r*Math.cos(i/n*2*Math.PI);p[i*2+1]=y+r*Math.sin(i/n*2*Math.PI)}wP.push({c,p,b:[x-r,y-r,x+r,y+r]})}
function wIsle(h,b){ // h: {o, y: yapılan oran}; b: hedef oran
  const o=h.o;if(b<=h.y)return;
  if(o[0]===0){if(!h.y&&!h.k){wYeni(o[1],o[2],o[4]);h.k=1}const r=o[3]*o[3];wUy(o,(b*b-h.y*h.y)*Math.max(.1,r-.49))}
  else if(o[0]===4){const L=o[1];for(let i=Math.round(h.y*L.length);i<Math.round(b*L.length);i++)wUy(L[i],1)}
  else wUy(o,b-h.y);h.y=b;
}
const wBitir=()=>{for(const h of wAn)wIsle(h,1);wAn=[]};
function wOps(i,yer){const l=wPl[i]||[];if(!yer)return l;let k=0;return l.map(o=>o[0]===0&&o[5]&&!k++?[0,yer[0],yer[1],o[3],o[4]]:o)} // ilk büyük damla dokunulan yere düşer
function wIz(c){const g=11;for(let i=3;i<c.length-1;i+=2)for(const o of biz([[c[i-2],c[i-1]],[c[i],c[i+1]]],g,.9)[1])wUy(o,1)}
function wKur(){ // kayıttan baştan kurar
  wP=[];wAn=[];wGeri=[];wPl=wPlan(eb);wKey=[eb.to,eb.tur,eb.pal,eb.hedef].join();let j=0;const iz=n=>{for(;j<eb.c.length&&eb.c[j][0]<=n;j++)wIz(eb.c[j])};
  iz(0);for(let i=0;i<eb.n;i++){for(const o of wOps(i,eb.d[i]))wIsle({o,y:0},1);iz(i+1)}
}
// ---------- Çizim
let wKum=null;
function wDoku(){if(wKum)return wKum;const n=256,c=tuval(n,n),x=c.getContext('2d'),d=x.createImageData(n,n),R=rasgele(9);let a=new Float32Array(n*n);for(let i=0;i<n*n;i++)a[i]=R()-.5;
  const bl=(s,r)=>{const o=new Float32Array(n*n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){let t=0;for(let k=-r;k<=r;k++)t+=s[y*n+(x+k+n)%n];o[x*n+y]=t/(2*r+1)}return o};
  const ben=(s,r)=>bl(bl(s,r),r),f=ben(ben(a,1),1),g=ben(ben(ben(a,9),9),9);let m=0;for(const v of g)m=Math.max(m,Math.abs(v));for(let i=0;i<n*n;i++){const v=246+f[i]*58+g[i]/m*9;d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v;d.data[i*4+3]=255}x.putImageData(d,0,0);return wKum=c}
function wBoya(c,w){ // tekneyi verilen tuvale çizer
  const x=c.getContext('2d'),z=w/BW,P=PL[eb.pal]||PL.klasik;x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.fillStyle=P[1];x.fillRect(0,0,c.width,c.height);x.setTransform(z,0,0,z,0,0);x.lineWidth=.55;x.strokeStyle='#0000002e';x.lineJoin='round';
  for(const q of wP){const s=q.p,n=s.length;if(!q.y){const y=q.y=new Path2D();y.moveTo((s[n-2]+s[0])/2,(s[n-1]+s[1])/2);for(let j=0;j<n;j+=2){const k=(j+2)%n;y.quadraticCurveTo(s[j],s[j+1],(s[j]+s[k])/2,(s[j+1]+s[k+1])/2)}y.closePath()}x.fillStyle=q.c;x.fill(q.y);x.stroke(q.y)}
  x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='multiply';x.fillStyle=x.createPattern(wDoku(),'repeat');x.scale(w/720,w/720);x.fillRect(0,0,c.width*720/w,c.height*720/w);x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';
}
const wCiz=()=>{const c=$('#ebC');if(c.width>2)wBoya(c,c.width)};
function wBoy(){
  const A=$('#ebA'),W=A.clientWidth,H=A.clientHeight-$('#ebY').offsetHeight-10;if(!W||H<60)return false;
  const w=Math.floor(Math.min(W,(H-18)*BW/BH+18)),h=Math.round((w-18)*BH/BW)+18;Object.assign($('#ebK').style,{width:w+'px',height:h+'px',left:(W-w)/2+'px',top:Math.max(0,(H-h)/2)+'px'});
  const z=Math.min(wZ,devicePixelRatio||1),c=$('#ebC'),cw=Math.round((w-18)*z),ch=Math.round(cw*BH/BW);if(c.width!==cw||c.height!==ch){c.width=cw;c.height=ch}return true;
}
let wZ=2.5,wSn=0,wYv=0; // telefon yetişemezse çözünürlük iner
function wDon(t){
  if(wSn&&t-wSn<400){wYv=wYv*.85+(t-wSn)*.15;if(wYv>42&&wZ>1.3){wZ-=.5;wYv=0;wBoy()}}wSn=t;
  let s=false;for(const h of wAn){if(t<h.t)continue;wIsle(h,Math.min(1,1-(1-(t-h.t)/h.s>0?(1-(t-h.t)/h.s)**2:0)));s=true}wAn=wAn.filter(h=>h.y<1);if(s)wCiz();
  if(wAn.length)wRaf=requestAnimationFrame(wDon);else{wRaf=wSn=0;if(eb.n>=eb.hedef)bKagit(true)}
}
// ---------- Bitince kağıt sudan kalkar
let wRes=null;
function wKagit(yeni){ // kağıdı çıkar, sakla
  const c=tuval(1180,1500),x=c.getContext('2d'),i=tuval(1083,1443);wBoya(i,1083);c.width=1183;c.height=1543;x.fillStyle='#FBF7EC';x.fillRect(0,0,1183,1543);x.drawImage(i,50,50);
  c.toBlob(b=>{if(!b||eb.n<eb.hedef)return;wRes=b;const k=$('#ebP');URL.revokeObjectURL(k.dataset.u||'');k.src=k.dataset.u=URL.createObjectURL(b);k.hidden=false;k.className=yeni&&!az()?'kalk':'';$('#ebK').classList.add('bos');if(yeni)wSakla(b)},'image/jpeg',.9);
}
const wDb=()=>new Promise((t,r)=>{const q=indexedDB.open('vakit-ebru',1);q.onupgradeneeded=()=>q.result.createObjectStore('e',{keyPath:'id'});q.onsuccess=()=>t(q.result);q.onerror=()=>r(q.error)});
const wIs=async(m,f)=>{const d=await wDb();try{return await new Promise((t,r)=>{const x=d.transaction('e',m),q=f(x.objectStore('e'));x.oncomplete=()=>t(q.result);x.onerror=x.onabort=()=>r(x.error)})}finally{d.close()}};
async function wSakla(b){try{await wIs('readwrite',s=>s.put({id:eb.to,b,ad:eb.ad,hedef:eb.hedef,tur:eb.tur,t:Date.now()}));const l=await wIs('readonly',s=>s.getAll());l.sort((x,y)=>y.t-x.t);for(const x of l.slice(80))await wIs('readwrite',s=>s.delete(x.id))}catch{$('#ebS').textContent='Ebrunuz hazır, telefon saklayamadı. Paylaş ile kaydedin'}}
async function wPaylas(b){const f=new File([b],'ebru.jpg',{type:'image/jpeg'});try{if(navigator.canShare?.({files:[f]})){await navigator.share({files:[f]});return}}catch(e){if(e.name==='AbortError')return}const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='ebru.jpg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3)}
// ---------- Sayfa
function drawEbru(){
  const tam=eb.n>=eb.hedef,o=eb.n/eb.hedef,ci=['lale','papatya','yurek'].includes(eb.tur),ad=TR.find(x=>x[0]===eb.tur)[1];
  $('#ebAd').textContent=eb.ad;$('#ebOk').textContent=eb.oku;$('#ebOk').hidden=!eb.oku;$('#ebN').innerHTML=`${num(eb.n)}<small>/${num(eb.hedef)}</small>`;
  $('#ebS').textContent=tam?'Ebrunuz hazır, Ebrularım’a eklendi':!eb.n?`${ad} ebrusu için tekneye dokunun`:o<.22?'Her zikirde suya boya düşer':o<.66?'Parmağınızı gezdirin, boyalar kıvrılsın':ci&&o>=.67?`${ad} beliriyor`:eb.tur==='tarak'&&o>.76?'Tarak suya değdi':eb.tur==='bulbul'&&o>.76?'Bülbül yuvaları dönüyor':`${ad} ebrusu, yüzde ${Math.floor(eb.n*100/eb.hedef)}`;
  $('#ebA').setAttribute('aria-label',`${eb.ad}, ${eb.n} / ${eb.hedef}. Çekmek için dokunun`);
  $('#ebG').textContent=tam?'Paylaş':'Geri al';$('#ebG').disabled=!eb.n;$('#ebR').textContent=tam?'Yeni ebru':'Sıfırla';$('#ebR').disabled=!eb.n;
  $('#ebT').hidden=!(!tam&&!navigator.vibrate&&Math.floor((eb.n+1)*10/eb.hedef)>Math.floor(eb.n*10/eb.hedef));
  if(!tam){$('#ebP').hidden=true;$('#ebK').classList.remove('bos');wRes=null}
  if(!wBoy())return;if(wKey!==[eb.to,eb.tur,eb.pal,eb.hedef].join())wKur();
  if(!wRaf){wCiz();if(tam&&!wRes)wKagit(false)}
}
function wCek(yer){
  if(eb.n>=eb.hedef)return;wBitir();wGeri.push(wP);if(wGeri.length>12)wGeri.shift();
  const on=eb.d.slice(-1)[0];if(yer&&on&&Math.hypot(on[0]-yer[0],on[1]-yer[1])<48)yer=null; // hep aynı yere basılırsa damla başka yere düşer
  const i=eb.n,g=Math.floor(i*10/eb.hedef),l=wOps(i,yer);eb.d[i]=yer||0;eb.n++;ebSave();bZikir();
  const g2=Math.floor(eb.n*10/eb.hedef),tam=eb.n===eb.hedef;if(tam){eb.bit++;ebSave()}if(g2>g)navigator.vibrate?.(tam?[70,80,70,80,120]:60);
  if(az()){for(const o of l)wIsle({o,y:0},1);drawEbru();if(tam)wKagit(true);return}
  let t=performance.now();const ust=Math.min(55,420/Math.max(1,l.length));for(const o of l){const s=o[0]===0?300:o[0]===4?360:420;wAn.push({o,y:0,t,s});t+=i/eb.hedef<.66||o[0]!==0&&o[0]!==4?ust:s*.75}
  drawEbru();if(!wRaf)wRaf=requestAnimationFrame(wDon);
}
{ // dokunmak sayar, gezdirmek şekil verir
  const A=$('#ebA');let b=null,iz=null,kay=false;
  const yer=e=>{const r=$('#ebC').getBoundingClientRect();return[+((e.clientX-r.left)/r.width*BW).toFixed(1),+((e.clientY-r.top)/r.height*BH).toFixed(1)]},ic=p=>p[0]>0&&p[1]>0&&p[0]<BW&&p[1]<BH;
  A.addEventListener('pointerdown',e=>{if(!e.isPrimary)return;b=yer(e);iz=null;kay=false});
  A.addEventListener('pointermove',e=>{if(!b||!e.isPrimary)return;const p=yer(e);if(!kay){if(Math.hypot(p[0]-b[0],p[1]-b[1])<12)return;kay=true;if(eb.n&&eb.n<eb.hedef&&eb.c.length<500&&ic(b)){A.setPointerCapture?.(e.pointerId);wBitir();wGeri=[];iz=[eb.n,...b]}}
    if(!iz)return;const n=iz.length;if(Math.hypot(p[0]-iz[n-2],p[1]-iz[n-1])<5)return;iz.push(...p);wIz([0,iz[n-2],iz[n-1],...p]);if(!wRaf)wRaf=requestAnimationFrame(()=>{wRaf=0;wCiz()})});
  const bit=()=>{if(iz&&iz.length>3){eb.c.push(iz);ebSave()}b=iz=null};A.addEventListener('pointerup',bit);A.addEventListener('pointercancel',()=>{bit();kay=false});
  A.addEventListener('click',e=>{if(e.target.id==='ebTi')return;if(kay){kay=false;return}const p=e.detail||e.pointerType?yer(e):null;wCek(p&&ic(p)?p:null)});
  A.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();wCek(null)}});
}
function wSifir(){eb.n=0;eb.d=[];eb.c=[];eb.to=(Date.now()+Math.random()*1e4)%1e9|0;wKey='';wRes=null;ebSave();drawEbru()}
$('#ebG').onclick=()=>{if(eb.n>=eb.hedef){if(wRes)wPaylas(wRes);return}if(!eb.n)return;wBitir();cancelAnimationFrame(wRaf);wRaf=0;eb.n--;eb.d.length=eb.n;const k=eb.c.length;eb.c=eb.c.filter(x=>x[0]<=eb.n);ebSave();if(wGeri.length&&k===eb.c.length)wP=wGeri.pop();else wKey='';drawEbru()};
$('#ebR').onclick=async()=>{if(eb.n>=eb.hedef||await ask({title:'Sıfırlansın mı?',text:`${eb.ad} için çekilen ${num(eb.n)} sayısı silinir, tekne temizlenir.`,ok:'Sıfırla'}))wSifir()};
let wS=null;
const eRes=n=>window.BG?BG['e/'+n]:'ebru/'+n;
function wForm(){
  $('#euC').innerHTML=gl.l.map((x,i)=>`<button type="button" class="cip" data-i="${i}" aria-pressed="${x.ad===$('#euA').value}">${esc(x.ad)}</button>`).join('');
  $('#euD').innerHTML=TR.map(([k,a])=>`<button type="button" data-k="${k}" aria-pressed="${k===wS.tur}"><img src="${eRes(k+'.webp')}" alt=""><b>${a}</b></button>`).join('');
  $('#euP').innerHTML=Object.entries(PL).map(([k,p])=>`<button type="button" data-k="${k}" aria-pressed="${k===wS.pal}"><span>${p[2].map(c=>`<i style="background:${c}"></i>`).join('')}</span>${p[0]}</button>`).join('');
}
$('#ebB').onclick=()=>{wS={tur:eb.tur,pal:eb.pal};$('#euA').value=eb.ad;$('#euO').value=eb.oku;$('#euH').value=eb.hedef;$('#euM').textContent=eb.n&&eb.n<eb.hedef?'Çeşit, renk ya da hedef değişirse tekne temizlenir.':'';wForm();$('#eu').showModal();$('#eu').scrollTop=0;$('#euD [aria-pressed=true]')?.scrollIntoView({inline:'center',block:'nearest'})};
$('#euC').onclick=e=>{const b=e.target.closest('button');if(!b)return;const x=gl.l[+b.dataset.i];$('#euA').value=x.ad;$('#euO').value=x.oku;$('#euC').querySelectorAll('button').forEach(y=>y.setAttribute('aria-pressed',y===b))};
const wSec=(id,k)=>$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;wS[k]=b.dataset.k;$(id).querySelectorAll('button').forEach(y=>y.setAttribute('aria-pressed',y===b))});wSec('#euD','tur');wSec('#euP','pal');
$('#euF').onsubmit=async e=>{
  e.preventDefault();const ad=$('#euA').value.trim(),h=$('#euH').value.trim().replace(/\./g,'');
  if(!ad){$('#euM').textContent='Bir ad yazın.';return}if(!/^\d{2,4}$/.test(h)||+h<10||+h>2000){$('#euM').textContent='Hedef 10 ile 2.000 arasında olmalı.';return}
  const de=+h!==eb.hedef||wS.tur!==eb.tur||wS.pal!==eb.pal;$('#eu').close();
  if(de&&eb.n&&eb.n<eb.hedef&&!await ask({title:'Tekne temizlensin mi?',text:`Çekilen ${num(eb.n)} sayısı sıfırlanır ve yeni ebru başlar.`,ok:'Başla'}))return;
  Object.assign(eb,{ad,oku:$('#euO').value.trim()});if(de){Object.assign(eb,{hedef:+h,...wS});wSifir()}else{ebSave();drawEbru()}
};
$('#euX').onclick=()=>$('#eu').close();
// ---------- Ebrularım
let wL=[],wU=[];
async function wGaleri(){
  wU.forEach(URL.revokeObjectURL);wU=[];try{wL=(await wIs('readonly',s=>s.getAll())).sort((a,b)=>b.t-a.t)}catch{wL=[]}
  $('#egS').textContent=wL.length?`${num(wL.length)} ebru`:'İlk ebrunuz bitince burada durur';
  $('#egL').innerHTML=wL.map((x,i)=>{const u=URL.createObjectURL(x.b);wU.push(u);return`<li><button data-i="${i}"><img src="${u}" alt="${TR.find(y=>y[0]===x.tur)?.[1]||''} ebrusu"><b>${esc(x.ad)}</b><small>${num(x.hedef)}, ${fmt(new Date(x.t),place().tz,{day:'numeric',month:'long'})}</small></button></li>`}).join('');
}
$('#ebE').onclick=async()=>{await wGaleri();$('#eg').showModal();$('#eg').scrollTop=0};$('#egX').onclick=()=>$('#eg').close();
let wI=-1;
$('#egL').onclick=e=>{const b=e.target.closest('button');if(!b)return;wI=+b.dataset.i;$('#evI').src=wU[wI];$('#evT').textContent=wL[wI].ad;$('#ev').showModal()};
$('#evP').onclick=()=>wPaylas(wL[wI].b);$('#evX').onclick=()=>$('#ev').close();
$('#evS').onclick=async()=>{$('#ev').close();if(await ask({title:'Bu ebru silinsin mi?',text:'Geri getirilemez.',ok:'Sil'})){try{await wIs('readwrite',s=>s.delete(wL[wI].id))}catch{}wGaleri()}};
