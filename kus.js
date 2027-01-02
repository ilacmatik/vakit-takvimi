'use strict';
// ---------- Bahçenin kuşu: tam günlerle büyür, kızılgerdan olunca her 7 tam günde bir hediye getirir. Gün kaçırınca yalnızca bekler.
const ks=Object.assign({ad:'',ses:1,al:0,gor:null,ac:0},store.get('kus',null)||{}); // ad, ses, al: alınan hediye, gor: son görülen aşama, ac: defter açıldı mı
const kSave=()=>store.set('kus',ks);
const KGUN=[0,3,7,14,21],KAD=['Yumurta','Yavru','Palaz','Genç kuş','Kızılgerdan'],KPIL=['Yuva','Yavru kuş','Palaz','Genç kuş','Kızılgerdan'];
const KSON=['yumurta çatlayacak','tüylenecek','göğsü kızaracak','büyüyüp uçacak'],KHAB=['','Yumurta çatladı, yavru çıktı','Kuşun tüylendi, yuvadan çıktı','Kuşunun göğsü kızardı','Kuşun büyüdü, artık uçuyor'];
const TUY=['Kızılgerdan','Alakarga','Saka','Güvercin','Baykuş','Sığırcık'];
const kAsama=(n=bTam())=>KGUN.filter(x=>n>=x).length-1,kHak=()=>Math.max(0,Math.floor((bTam()-21)/7));
const KGR=['kirmizi','beyaz','sari','pembe'],KLR=['mor','sari','kirmizi'];
const kHed=i=>{const k=Math.floor(i/3);return i%3===0?{t:'gul',src:`gul5-${KGR[k%4]}.webp`,ad:'bir gül'}:i%3===1?{t:'tuy',no:k%6,src:`kus-tuy${k%6}.webp`,ad:'bir tüy'}:{t:'tohum',src:`lale5-${KLR[k%3]}.webp`,ad:'bir lale tohumu'}};
const kIsim=()=>ks.ad||KPIL[kE];
// Hediye çiçeklerin yeri: çimde, toprağın kenarında [ekran eni, sahne boyu, boy]
const KYER=[[.72,.6230,.066],[.90,.6420,.074],[.06,.6030,.056],[.80,.6560,.080],[.19,.6050,.056],[.95,.6660,.086],[.66,.6330,.070],[.33,.6070,.055],[.83,.6280,.066],[.45,.6090,.055]];
let kSonH=null; // yeni dikilen hediyenin sırası
function kCicek(W,uy,h){ // drawBahce çağırır
  let o='';const l=[];for(let i=0;i<ks.al;i++)if(i%3!==1)l.push(i);
  l.forEach((i,n)=>{if(n<l.length-KYER.length)return;const[x,y,b]=KYER[n%KYER.length],s=b*h,w=s*497/800;o+=`<img src="${bRes(kHed(i).src)}" alt="" class="k${i===kSonH?' hy':''}" style="left:${(x*W-w/2).toFixed(1)}px;top:${(uy+y*h-s*.888).toFixed(1)}px;height:${s.toFixed(1)}px;z-index:${Math.round(y*1000)}">`});
  return o}

// ---- Canlandırma: her aşamanın başı, göğsü, kuyruğu, gözü ve gagası ayrı oynar (ölçüler resmin kendi pikselinde)
const KR=[
  {w:643,h:588,c:[328,300,78,96],p:[328,352],g:[0,0,1],e:[0,0,0],l:[0,0,0],b:[0,0,1,1,1],q:[-999,0]},
  {w:646,h:586,c:[370,150,84,150],p:[345,280],g:[340,270,120],e:[323,157,15],l:[.33,.33,.37],b:[0,0,1,1,1],q:[-999,0]},
  {w:704,h:615,c:[370,95,78,136],p:[285,215],g:[270,290,170],e:[378,101,17],l:[.42,.34,.26],b:[440,99,514,92,15],q:[-999,0]},
  {w:671,h:715,c:[490,75,66,175],p:[420,200],g:[470,260,150],e:[497,68,15],l:[.43,.35,.25],b:[545,72,616,45,15],q:[150,410]},
  {w:697,h:697,c:[555,75,70,190],p:[470,205],g:[500,265,160],e:[563,65,17],l:[.62,.4,.2],b:[604,75,693,52,16],q:[190,375]}];
const KFR=`precision highp float;varying vec2 v;uniform sampler2D im;uniform vec2 S,P,Q,M;uniform vec4 C,B;uniform vec3 G,E,L;uniform float a,br,bb,bo,ey,ta;
vec2 don(vec2 p,vec2 o,float r){float c=cos(r),s=sin(r);p-=o;return vec2(c*p.x+s*p.y,-s*p.x+c*p.y)+o;}
void main(){vec2 p=v*S;
  float h=1.-smoothstep(C.z,C.w,distance(p,C.xy));p=don(p,P,a*h)-M*h;
  if(Q.x>0.){float k=smoothstep(Q.x,Q.x*.25,p.x)*smoothstep(Q.y-90.,Q.y-20.,p.y)*(1.-smoothstep(Q.y+150.,Q.y+190.,p.y));p=don(p,Q,ta*k);}
  p-=(p-G.xy)*br*(1.-smoothstep(G.z*.35,G.z*1.35,distance(p,G.xy)));
  float bos=0.;vec3 ren=vec3(.8,.42,.2);
  if(bb>1.){vec2 d=B.zw-B.xy;float l=length(d);d/=l;vec2 n=vec2(d.y,-d.x),r=p-B.xy;float s=dot(r,d)/l,y=dot(r,n),o=bo*max(s,0.)*l;
    if(s>0.&&s<1.2&&abs(y)<bb+o+4.){float z=y>0.?y-o*.55:y+o;if(z*y<0.)bos=s<.42?1.:2.;p=B.xy+d*s*l+n*z;}}
  vec4 c=texture2D(im,p/S);
  if(bos>1.5)c=vec4(0.);else if(bos>.5)c=vec4(ren*.8,1.);
  if(E.z>0.){vec2 e=p-E.xy;float R=E.z*1.12,i=1.-smoothstep(R-2.,R,length(e)),y=-R+ey*2.*R,k=i*smoothstep(1.5,-1.5,e.y-y)*step(.01,ey);
    vec3 g=L*(.86+.2*(-e.y/R))*(1.-.1*sin(e.x*.9));g=mix(g,vec3(.06,.05,.05),smoothstep(3.2,.8,abs(e.y-y+1.5)));c.rgb=mix(c.rgb,g*c.a,k);}
  vec2 u=p/S;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)c=vec4(0.);gl_FragColor=c;}`;
let kE=kAsama(),kG=null,kTx=-1,kHz=false,kRaf=0,kOn=0,kP=142,kL=0,kT=0,kAz=false; // kE: ekrandaki aşama
const kR={a:0,ha:0,hz:0,ba:0,ey:0,gz:4,qz:5,ku:0,ot:[],cos:0,uya:0}; // baş açısı, hedefi, zamanları, gaga, göz, kuyruk, ötüş
let kU=null,kUz=0,kBek=null,kDur='kon'; // kU: uçuş; kDur: kon | yok | uc ; kBek: gagadaki hediye
function kKur(){
  const c=$('#kuC'),g=c.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false});if(!g)return null;
  const sh=(k,s)=>{const x=g.createShader(k);g.shaderSource(x,s);g.compileShader(x);return x},p=g.createProgram();
  g.attachShader(p,sh(g.VERTEX_SHADER,'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'));g.attachShader(p,sh(g.FRAGMENT_SHADER,KFR));g.bindAttribLocation(p,0,'p');g.linkProgram(p);
  if(!g.getProgramParameter(p,g.LINK_STATUS))return null;g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
  const U={};['S','P','Q','M','C','B','G','E','L','a','br','bb','bo','ey','ta'].forEach(k=>U[k]=g.getUniformLocation(p,k));
  g.bindTexture(g.TEXTURE_2D,g.createTexture());for(const[a,b]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,a,b);
  c.addEventListener('webglcontextlost',e=>{e.preventDefault();c.style.visibility='hidden';$('#kuI').style.visibility='';kG=null;kTx=-1;kHz=false});
  return{g,U,c}}
function kYuk(){ // aşamanın resmi kartta değilse yükle
  if(!kG)kG=kKur();const e=kE;if(!kG||kTx===e)return;kTx=e;kHz=false;const i=new Image();i.onload=()=>{if(!kG||kTx!==e)return;const{g,U,c}=kG,r=KR[e],z=Math.min(3,devicePixelRatio||1);
    c.width=Math.round(c.clientWidth*z);c.height=Math.round(c.clientHeight*z);g.viewport(0,0,c.width,c.height);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,i);
    g.uniform2f(U.S,r.w,r.h);g.uniform2fv(U.P,r.p);g.uniform2fv(U.Q,r.q);g.uniform4fv(U.C,r.c);g.uniform4f(U.B,r.b[0],r.b[1],r.b[2],r.b[3]);g.uniform1f(U.bb,r.b[4]);g.uniform3fv(U.G,r.g);g.uniform3fv(U.E,r.e);g.uniform3fv(U.L,r.l);
    kHz=true;kKare(kT,0);c.style.visibility='visible';$('#kuI').style.visibility='hidden'};i.onerror=()=>{if(kTx===e)kTx=-1};i.src=bRes(`kus-${e}.webp`)}
const kAzalt=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,kGece=()=>$('#bag').dataset.s==='gece';
const kUyku=()=>kE>0&&kGece()&&kDur==='kon'&&!kBek&&kT>kR.uya;
function kKare(t,d){ // t sn, d geçen süre
  const r=kR,uy=kUyku(),{g,U}=kG,e=kE;let mx=0,my=0,a=0;
  if(e===0){r.cos*=Math.exp(-d*1.1);const s=bTam()===2&&t%5<.9?1:0;a=(r.cos+s*.5)*.13*Math.sin(t*15)}
  else{
    if(!uy&&t>r.hz){r.hz=t+(kBek?1.6:.7)+Math.random()*(kBek?2:2.8);r.ha=kBek?(Math.random()-.5)*.07:(Math.random()-.42)*.3;if(Math.random()<.3)r.ku=1}
    if(uy)r.ha=-.17;r.a+=(r.ha-r.a)*(1-Math.exp(-d*(uy?1.2:17)));a=r.a;
    if(e===1){const k=uy?0:Math.max(0,Math.sin(t*.9))**.5*(t%7<4?1:0)+r.cos;r.cos*=Math.exp(-d*.9);my=-9*Math.min(1,k)*(.6+.4*Math.sin(t*9));a=a*.5+.07*Math.min(1,k)*Math.sin(t*7.3)}
    if(t>r.gz+.15)r.gz=t+2.2+Math.random()*4;const kap=uy?1:t>r.gz?Math.sin((t-r.gz)/.15*3.1416):0;r.ey=uy?Math.min(1,r.ey+d*1.4):Math.max(kap,r.ey-d*7);
    r.ku*=Math.exp(-d*5)}
  let bo=0;for(const[b,s]of r.ot)if(t>=b&&t<b+s)bo=Math.max(bo,.3*Math.sin((t-b)/s*3.1416));r.ot=r.ot.filter(x=>t<x[0]+x[1]);if(bo&&e>1){a-=.05;my-=2}
  const n=uy?Math.sin(t*1.5)*.016:Math.sin(t*3.4)*.009+bo*.05;
  g.uniform1f(U.a,a);g.uniform2f(U.M,mx,my);g.uniform1f(U.br,n);g.uniform1f(U.bo,bo);g.uniform1f(U.ey,r.ey);g.uniform1f(U.ta,Math.sin(t*26)*.16*r.ku+bo*.12);g.drawArrays(g.TRIANGLES,0,3)}

// ---- Uçuş: gövde ile iki kanat ayrı, yol eğri
const kBez=(p,u)=>{const v=1-u;return[0,1].map(i=>v*v*v*p[0][i]+3*v*v*u*p[1][i]+3*v*u*u*p[2][i]+u*u*u*p[3][i])};
const kDal=()=>{const r=$('#kuK').getBoundingClientRect();return[r.left+kP*.45,r.top+kP*.317]};
function kUc(yol,sn,s0,s1,bit,ek){kU={yol,sn,s0,s1,bit,b:kT,f:0,...ek};kDur='uc';$('#kuF').classList.remove('son');$('#kuF').hidden=false;$('#kuK').classList.add('bos');kUKare(0)}
function kUKare(d){
  const o=kU,u=Math.min(1,(kT-o.b)/o.sn),k=u<.5?2*u*u*.7+.3*u:1-(2*(1-u)*(1-u)*.7+.3*(1-u)),p=kBez(o.yol,k),q=kBez(o.yol,Math.min(1,k+.02)),q0=kBez(o.yol,Math.max(0,k-.02)),vx=q[0]-q0[0],vy=q[1]-q0[1],s=(o.s0+(o.s1-o.s0)*k)*kP*1.5/737;
  const yavas=u>.86||u<.1,suz=!yavas&&((kT-o.b)%1.25)>.92;o.f+=d*(yavas?9.5:7.4)*(suz?0:1);if(suz)o.f+=(Math.round(o.f)-o.f)*Math.min(1,d*12);
  const c=Math.cos(o.f*6.2832),sk=.27+.73*c,yon=o.sol?-1:vx<-.01?-1:vx>.01?1:o.y||1;o.y=yon;
  let eg=Math.max(-.5,Math.min(.5,Math.atan2(vy,Math.abs(vx)+1e-4)*.55));if(o.kalk)eg=Math.max(-.24,eg)*Math.min(1,u/.2);if(o.in)eg=eg*(1-k)-.34*Math.sin(Math.min(1,u*1.05)*3.1416);
  const kat=Math.max(o.kalk?1-u/.09:0,o.in?(u-.9)/.1:0),ac=1-Math.max(0,Math.min(1,kat))*.9; // kalkarken açılan, konarken kapanan kanat
  $('#kuF').style.transform=`translate(${p[0].toFixed(1)}px,${(p[1]-c*6*s).toFixed(1)}px) scale(${(yon*s).toFixed(4)},${s.toFixed(4)}) rotate(${eg.toFixed(3)}rad)`;
  $('#kuF .kn').style.transform=`rotate(${(-40-6*c).toFixed(1)}deg) scaleY(${(sk*ac).toFixed(3)}) rotate(40deg)`;
  $('#kuF .ku').style.transform=`rotate(10deg) scaleY(${((.2+.8*c)*ac).toFixed(3)}) rotate(-10deg)`;
  if(u>=1){kU=null;o.bit?.()}}
function kGit(hedef){ // daldan kalkıp sol yukarıdan gözden kaybolur; hedef verilirse önce oraya gider
  const a=kDal(),W=innerWidth,H=innerHeight,git=(p,s,kalk)=>kUc([p,[p[0]-W*.25,p[1]+H*.03],[W*.1,H*.2],[-W*.3,H*.2]],2.3,s,.5,()=>{$('#kuF').hidden=true;kDur='yok';kUz=kT+2.5+Math.random()*5},{sol:1,kalk});
  if(!hedef)return git(a,1,1);
  kUc([a,[a[0]-kP*.3,a[1]-kP*.45],[hedef[0]+kP*.3,hedef[1]-kP*.9],hedef],1.9,1,.8,()=>{hedef[2]();git(hedef,.8)},{sol:1,kalk:1})}
function kGel(){if(ks.al<kHak())kBek=kHed(ks.al);kBekGoster();const a=kDal(),W=innerWidth,H=innerHeight;const X=W+kP*.72,y=a[1]-kP*.42,y1=a[1]-kP*.08; // bahçenin üstünden geçer, sağdan dönüp yüzü bahçeye dönükken konar
  kUc([[-W*.3,H*.25],[W*.2,H*.16],[W*.6,y1],[X,y1]],2.3,.5,.82,()=>kUc([[X,y],[W+kP*.25,y-kP*.1],[a[0]+kP*.5,a[1]-kP*.34],a],1.25,.86,1,()=>{const F=$('#kuF');F.classList.add('son');setTimeout(()=>{if(F.classList.contains('son')){F.classList.remove('son');F.hidden=true}},190);$('#kuK').classList.remove('bos');kDur='kon';kR.ku=1;kR.hz=kT+.5;kUz=kT+45+Math.random()*50;kBekGoster();if(kBek&&view==='bahce')drawView()},{sol:1,in:1}))}
function kBekGoster(){const k=$('#kuH'),f=$('#kuF .kh');for(const x of[k,f]){x.hidden=!kBek;if(kBek){x.className=(x===k?'':'kh ')+'h-'+kBek.t;x.style.backgroundImage=kBek.t==='tohum'?'':`url('${bRes(kBek.t==='gul'?'kus-gul.webp':kBek.src)}')`}}
  $('#kuB').classList.toggle('var',!!kBek&&kDur==='kon')}

// ---- Döngü
function kDon(n){
  kRaf=0;if(view!=='bahce'||bMod==='yol'||document.hidden)return;
  const d=Math.min(.1,Math.max(0,(n-kOn)/1000));if(d>=(kU?.012:.03)){kOn=n;kT+=d;if(kU)kUKare(d);else if(kHz&&kDur==='kon')kKare(kT,d);
    if(!kU&&kE===4&&kT>kUz){if(kDur==='yok')kGel();else if(kBek||kGece()||$('#kd').open||performance.now()<bSon)kUz=kT+20;else kGit()}}
  if(!kAzalt())kRaf=requestAnimationFrame(kDon)}
const kBas=()=>{if(!kRaf){kOn=performance.now();kRaf=requestAnimationFrame(kDon)}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&view==='bahce')kBas()});

// ---- Yerleşim ve aşama; drawBahce her çizimde çağırır
function kusCiz(W,H,ust,dip,uy,h){
  const yeni=kAsama(),K=$('#kuK');if(ks.gor===null){ks.gor=yeni;ks.al=0;kSave()}
  let gecis=false;if(kL===0){kE=Math.min(ks.gor,yeni);if(kE<yeni)setTimeout(()=>{if(view==='bahce')drawView()},1300)}else if(yeni!==kE&&performance.now()>bSon){gecis=yeni>kE;kE=yeni;if(ks.gor!==yeni){ks.gor=yeni;kSave()}}
  kP=Math.max(112,Math.min(W*.36,(dip-ust)*.36,190));const top=Math.max(ust+4,Math.min(uy+h*.445,dip-kP*.8)-kP),r=KR[kE],yuva=kE<2,w=yuva?kP*.72:kP,sag=-kP*[.13,.13,.11,.05,.13][kE];
  K.style.cssText=`width:${kP}px;height:${kP}px;top:${top.toFixed(1)}px;right:${sag.toFixed(1)}px`;K.dataset.e=kE;
  const s=K.querySelector('.kuS');s.style.cssText=`width:${w.toFixed(1)}px;height:${(w*r.h/r.w).toFixed(1)}px;right:${yuva?(kP*.16).toFixed(1):0}px;bottom:${yuva?(kP*.24).toFixed(1):kE===2?(kP*.06).toFixed(1):0}px`;
  const im=bRes(`kus-${kE}.webp`),I=$('#kuI');if(I.dataset.e!==String(kE)||kL!==kP){
    if(gecis&&!kAzalt()){const y=I.cloneNode();y.removeAttribute('id');y.style.visibility='';y.className='esk';s.append(y);setTimeout(()=>y.remove(),1500);let p='';for(let i=0;i<18;i++)p+=`<i class="pr" style="left:${(20+60*Math.random()).toFixed(0)}%;top:${(20+60*Math.random()).toFixed(0)}%;--x:${((Math.random()-.5)*130).toFixed(0)}px;--y:${(-20-Math.random()*90).toFixed(0)}px"></i>`;const q=document.createElement('div');q.className='kpr';q.innerHTML=p;K.append(q);setTimeout(()=>q.remove(),2200);s.classList.remove('dog');void s.offsetWidth;s.classList.add('dog')}
    I.dataset.e=kE;I.src=im;I.style.visibility='';$('#kuC').style.visibility='hidden';kTx=-1;kL=kP}
  $('#kuD').src=bRes('kus-dal.webp');$('#kuD').hidden=kE===2||kE===3;for(const[c,n]of[['.kg','govde'],['.kn','kanat'],['.ku','uzak']]){const x=$('#kuF '+c);if(kE===4&&!x.style.backgroundImage)x.style.backgroundImage=`url('${bRes(`kus-${n}.webp`)}')`}
  // hediye
  if(kE===4&&ks.al<kHak()&&!kBek&&!kU&&performance.now()>bSon&&!gecis){if(kAzalt()){kBek=kHed(ks.al);kBekGoster()}else if(kDur==='kon'){if(kBas.g)kGit();else{kDur='yok';K.classList.add('bos');kUz=kT+.9}}}
  if(kBek&&ks.al>=kHak()&&!kU){kBek=null;kBekGoster()}kBas.g=1;
  // düğmeler
  const B=$('#kuB').style,A=$('#kuA');B.top=top+'px';B.width=B.height=kP+'px';A.style.top=(top+kP+2).toFixed(0)+'px';A.querySelector('span').textContent=kIsim();A.setAttribute('aria-label',`${kIsim()}, kuş defterini aç`);
  $('#kuB').setAttribute('aria-label',kBek?`${kIsim()} ${kBek.ad} getirdi, almak için dokun`:`${kIsim()}, dokununca ${kE?'öter':'kıpırdar'}`);
  if(gecis&&bGun===null){const k=kHaber(bBugun(now()));if(k)$('#bhA').textContent=k}
  kYuk();kBas()}
function kHaber(bu){ // bugünün yazısının altındaki satır
  if(kBek)return kDur==='kon'?`${kIsim()} sana ${kBek.ad} getirdi. Almak için kuşa dokun`:'';
  if(!ks.ac)return['Bahçene bir kuş yuva yaptı','Bahçende yavru bir kuş var','Bahçende küçük bir palaz var','Bahçende genç bir kuş var','Bahçene bir kızılgerdan geldi'][kE]+'. Adını sen koy';
  const n=bTam();if(kE&&n===KGUN[kE]&&bh.g[bu]===31)return KHAB[kE];return''}

// ---- Ses: telefonun içinde üretilir, dosya inmez
let kAC=null;
function kSes(tur){
  const r=kR;r.ot=[];const nota=[];let t=.03;const R=Math.random;
  if(tur===0){nota.push([t,.03,900,500,.3],[t+.16,.03,980,540,.25])}
  else if(tur===1)for(let i=0;i<5;i++){nota.push([t,.1,5200+R()*300,3900,.5]);t+=.19+R()*.04}
  else if(tur===9)nota.push([t,.09,4200,3600,.25],[t+.17,.12,3900,3300,.2]);
  else{const k=tur===2?4:tur===3?7:12;for(let i=0;i<k;i++){const b=[3100,3900,4700,5600,6500][Math.floor(R()*5)]*(tur===2?.9:1),z=R();
    if(z<.3&&tur>2){const m=4+Math.floor(R()*5);for(let j=0;j<m;j++){nota.push([t,.042,b*(j%2?1.16:1),b*(j%2?1.05:.95),.42]);t+=.05}t+=.04}
    else if(z<.65){const s=.13+R()*.13;nota.push([t,s,b,b*(.72+R()*.5),.5]);t+=s+.03}
    else{const s=.07+R()*.05;nota.push([t,s,b*1.25,b*.9,.45]);t+=s+.05}
    if(i===Math.floor(k/2))t+=.16}}
  for(const[b,s]of nota)r.ot.push([kT+b,Math.max(.07,s)]);
  if(!ks.ses)return;
  try{
    kAC=kAC||new(window.AudioContext||window.webkitAudioContext)();if(navigator.audioSession)navigator.audioSession.type='ambient';kAC.resume();
    const c=kAC,z=c.currentTime+.02,ana=c.createGain(),f=c.createBiquadFilter(),ye=c.createDelay(.3),yg=c.createGain();ana.gain.value=.3;f.type='highpass';f.frequency.value=tur?1500:200;ye.delayTime.value=.085;yg.gain.value=.24;ana.connect(f);f.connect(c.destination);f.connect(ye);ye.connect(yg);yg.connect(c.destination);
    for(const[b,s,f0,f1,v]of nota){const o=c.createOscillator(),g=c.createGain(),a=z+b;o.type='sine';o.frequency.setValueAtTime(f0,a);o.frequency.exponentialRampToValueAtTime(f1,a+s);g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(v,a+Math.min(.014,s*.3));g.gain.setValueAtTime(v,a+s*.6);g.gain.linearRampToValueAtTime(0,a+s);o.connect(g);g.connect(ana);o.start(a);o.stop(a+s+.02)}
    clearTimeout(kSes.z);kSes.z=setTimeout(()=>c.suspend(),(t+1.2)*1000)
  }catch{}}
$('#kuB').onclick=()=>{
  if(kU||kDur!=='kon')return;
  if(kBek)return kAl();
  if(kE===0){kR.cos=1;return kSes(0)}
  if(kUyku()){kR.uya=kT+4;return kSes(9)}
  kR.hz=kT+1.8;kR.ha=-.1;kR.ku=1;if(kE===1)kR.cos=1;kSes(kE)};
function kAl(){ // hediyeyi al: kayıt hemen yapılır, canlandırma sonra
  const i=ks.al,g=kBek;if(i>=kHak())return;ks.al=i+1;kSave();navigator.vibrate?.(25);
  const dik=()=>{kSonH=i;kBek=null;kBekGoster();bSon=0;drawView();bSon=performance.now()+3400;setTimeout(()=>{if(kSonH===i)kSonH=null},3300)};
  if(g.t==='tuy'){
    kBek=null;kBekGoster();kR.ot=[[kT,.3]];if(kAzalt())return kDefter(g.no);
    const e=document.createElement('div'),a=kDal();e.className='ktuy';e.style.cssText=`left:${(a[0]-kP*.62).toFixed(0)}px;top:${(a[1]-kP*.3).toFixed(0)}px;--y:${(innerHeight*.6-a[1]).toFixed(0)}px;--x:${(innerWidth*.44-a[0]+kP*.62).toFixed(0)}px`;e.innerHTML=`<i style="background-image:url('${bRes(g.src)}')"></i>`;$('#bag').append(e);
    setTimeout(()=>{e.remove();if(view==='bahce'){kDefter(g.no);drawView()}},3600);return drawView()}
  if(kAzalt()){kBek=null;dik();kSonH=null;return}
  const l=[];for(let j=0;j<=i;j++)if(j%3!==1)l.push(j);const[x,y,b]=KYER[(l.length-1)%KYER.length],F=$('#bagF'),uy=parseFloat(F.style.top),h=parseFloat(F.style.height),hx=x*innerWidth,hy=uy+y*h-b*h*.9-kP*.35;
  $('#kuB').classList.remove('var');kBek=g;$('#kuH').hidden=true;
  kGit([hx+kP*.35,hy,()=>{$('#kuF .kh').hidden=true;const e=document.createElement('div');e.className='kdus h-'+g.t;e.style.cssText=`left:${hx.toFixed(0)}px;top:${(hy-kP*.1).toFixed(0)}px;--y:${(b*h*.9+kP*.4).toFixed(0)}px`;if(g.t==='gul')e.style.backgroundImage=`url('${bRes('kus-gul.webp')}')`;$('#bag').append(e);setTimeout(()=>{e.remove();if(view==='bahce')dik();else{kBek=null;kBekGoster()}},620)}])}

// ---- Kuş defteri
function kDefter(no){
  const n=bTam(),al=ks.al,t=[0,0,0,0,0,0];let ci=0;for(let i=0;i<al;i++)i%3===1?t[Math.floor(i/3)%6]++:ci++;
  ks.ac=1;kSave();$('#kdT').textContent=no===undefined?kIsim():TUY[no]+' tüyü';
  $('#kdR').innerHTML=no===undefined?`<img class="k${kE}" src="${bRes(`kus-${kE}.webp`)}" alt="${KAD[kE]}">`:`<img class="ty" src="${bRes(`kus-tuy${no}.webp`)}" alt="${TUY[no]} tüyü">`;
  $('#kdS').textContent=no!==undefined?`${kIsim()} bunu sana getirdi. Tüy defterine kondu.`:kE<4?`${KGUN[kE+1]-n} tam gün sonra ${KSON[kE]}.`:kBek?`Sana ${kBek.ad} getirdi.`:`${7-(n-21)%7} tam gün sonra hediye getirecek.`;
  $('#kdA').innerHTML=KAD.map((a,i)=>`<li class="${i<=kE?'ol':''}${i===kE?' sm':''}"><i><img src="${bRes(`kus-${i}.webp`)}" alt=""></i><b>${i<=kE?a:KGUN[i]+' gün'}</b></li>`).join('');
  $('#kdG').hidden=kE<4;$('#kdC').textContent=ci?`Bahçene ${ci} çiçek dikti`:'Henüz çiçek dikmedi';
  $('#kdL').innerHTML=TUY.map((a,i)=>`<li class="${t[i]?'ol':''}"><img src="${bRes(`kus-tuy${i}.webp`)}" alt=""><b>${t[i]?a+(t[i]>1?' ×'+t[i]:''):'Bekliyor'}</b></li>`).join('');
  $('#kdI').value=ks.ad;$('#kdO').checked=!!ks.ses;const d=$('#kd');if(!d.open)d.showModal();d.scrollTop=0;d.focus?.()}
$('#kuA').onclick=()=>kDefter();
$('#kdF').onsubmit=e=>{e.preventDefault();$('#kd').close()};
$('#kd').onclose=()=>{ks.ad=$('#kdI').value.trim().slice(0,16);ks.ses=$('#kdO').checked?1:0;kSave();if(view==='bahce'){drawView()}};
function kYukle(K){ // yedekten
  const ok=n=>Number.isSafeInteger(n)&&n>=0;if(!K||!ok(K.al)||K.al>5000)return;Object.assign(ks,{ad:typeof K.ad==='string'?K.ad.slice(0,16):'',ses:K.ses?1:0,al:K.al,gor:ok(K.gor)&&K.gor<5?K.gor:null,ac:K.ac?1:0});kBek=null;kL=0;kSave();kBekGoster()}
