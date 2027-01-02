'use strict';
// Ebru teknesi. Her boya lekesi bir çokgen; damla, tarak, burgu ve biz bütün noktaları suyun ittiği gibi iter.
const BW=361,BH=481; // teknenin kendi ölçüsü
const TR=[['lale','Lale'],['papatya','Papatya'],['karanfil','Karanfil'],['gelincik','Gelincik'],['sumbul','Sümbül'],['menekse','Menekşe'],['yurek','Yürek'],['battal','Battal'],['gelgit','Gelgit'],['tarak','Taraklı'],['sal','Şal'],['bulbul','Bülbül yuvası']];
const CIC=['lale','papatya','karanfil','gelincik','sumbul','menekse','yurek'],SUR='surpriz';
const PL={ // su, serbest boyalar, çiçek zemini, çiçek (ana, ikinci, orta), yaprak, benek
  klasik:['Klasik','#D8D0BE',['#1E3A6E','#A93226','#2F8F94','#D9A441','#EFE4CC'],['#9DBFCB','#EFE4CC','#F6F1E6'],['#A93226','#D9808F','#D9A441'],'#3F6B3C','#F6F1E6'],
  gece:['Gece','#C9C2B2',['#14264F','#1E3A6E','#C99A3B','#E9DDC2','#2C6E8C'],['#14264F','#1E3A6E','#2C5C86'],['#E3B85A','#FBF3DF','#A93226'],'#7FA36B','#F3E3B8'],
  pastel:['Pastel','#E4DDD0',['#E3A3AE','#A9C6D6','#F1E6CF','#B9CFB2','#C7B3D6'],['#DCE8EC','#F6EFE2','#F3DDE0'],['#D9738A','#F7D5DB','#EBC06B'],'#7E9F78','#FFFFFF'],
  toprak:['Toprak','#DCD0B8',['#6E3B22','#B5652F','#DDB873','#4B5A3E','#F0E3C8'],['#E5D2AE','#F0E3C8','#CDB48A'],['#8E2F22','#D98B52','#E6BC63'],'#4E6139','#FAF1DC'],
  lacivert:['Lacivert','#D6CDB8',['#101F4A','#C9973A','#24407F','#F0E2BF','#8A6A2B'],['#101F4A','#1B3064','#2A4A86'],['#D9A441','#F6E7BE','#B23A2E'],'#8FA062','#F3DFA6'],
  gul:['Gül kurusu','#E6DACF',['#B56A72','#8C3F52','#E3B9B0','#F4E8DC','#7C8A78'],['#EBD3CB','#DDB9B4','#F4E8DC'],['#9C3550','#E8A9AE','#E4BF74'],'#5E7257','#FFF6EE'],
  zumrut:['Zümrüt','#D5D6C0',['#0F5A4A','#2F8F73','#C8A24A','#EDE7CF','#173F3A'],['#0F5A4A','#1C7560','#173F3A'],['#F3E6C8','#E0894F','#C8A24A'],'#9CC08A','#EDE7CF'],
  mor:['Mor','#DBD3DA',['#4B2E6E','#8B5FA8','#D9B8DC','#EFE6EC','#2D4A86'],['#D9CCE6','#C5B2DA','#EFE6EC'],['#6A3B93','#C98BD0','#E7BF5F'],'#5D7F63','#FFFFFF']};
const eb=Object.assign({ad:'Salavat',oku:'Allahümme salli alâ Muhammed',hedef:100,n:0,tur:'lale',pal:'klasik',to:Date.now()%1e6|0,d:[],c:[],bit:0,sur:0},store.get('ebru',null)||{v:2});if(!eb.n)eb.v=2; // d: dokunulan yerler, c: parmak izleri [sayı, x, y, ...]
const ebSave=()=>store.set('ebru',eb);
const rasgele=s=>{let t=(s|0)||1;return()=>{t=t+0x6D2B79F5|0;let x=Math.imul(t^t>>>15,1|t);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296}};

// ---------- Yeni ebruların deseni: çiçeğin yeri, boyu, eğimi, sayısı ve rengi her teknede başka
const koyu=h=>{const n=parseInt(h.slice(1),16);return(.3*(n>>16)+.59*(n>>8&255)+.11*(n&255))/255};
function wDesen(e,P,R){ // [çiçekten önce suya verilen hareket, desen]
  const ar=(a,b)=>a+(b-a)*R(),sec=l=>l[Math.min(l.length-1,R()*l.length|0)],F=[],Z=[],tur=e.tur,Y=P[5],[a,b,c]=P[4],ze=P[3].reduce((t,h)=>t+koyu(h),0)/P[3].length;
  const git=(l,yon,ara,g,en)=>{const u=yon?BW:BH,f=ar(-.5,.5)*ara;for(let i=0;i*ara+f<u+ara;i++){const z=i%2?-1:1;l.push(yon?[1,i*ara+f,0,0,z,g,en]:[1,0,i*ara+f,z,0,g,en])}};
  if(tur==='gelgit'){const o=ar(26,46),y=R()<.5;git(F,y,o,ar(44,64),o*.26);git(F,!y,o*ar(.8,1.2),ar(34,54),o*.24);if(R()<.4)git(F,y,o*.55,22,o*.13);return[Z,F]}
  if(tur==='tarak'){const o=ar(32,48),y=R()<.35;git(F,y,o,ar(40,54),9);const q=ar(11,21),z=R()<.5?-1:1;for(let i=0;i*q<(y?BH:BW)+q;i++)F.push(y?[1,0,i*q,z,0,ar(27,33),q*.21]:[1,i*q,0,0,z,ar(27,33),q*.21]);return[Z,F]}
  if(tur==='sal'){const o=ar(28,38);git(F,0,o,ar(40,52),8);git(F,1,o,ar(36,48),8);const w=ar(104,132),h=w*ar(.95,1.15),d=w*.43,z=R()<.5?-1:1;for(let i=0;i*h<BH+h;i++)for(let j=-1;j*w<BW+w;j++)F.push([2,j*w+(i%2)*w/2+w*.3,i*h+h*.2,z*((i+j)%2?-1:1)*ar(2.9,3.6),d]);return[Z,F]}
  if(tur==='bulbul'){const w=ar(62,98),h=w*ar(.9,1.05),f=ar(-.3,.3)*w,z=R()<.5?-1:1,g=ar(4.2,6.1),ks=R()<.4;for(let i=0;i*h<BH+h;i++)for(let j=-1;j*w<BW+w;j++)F.push([2,j*w+(i%2)*w/2+f,i*h+8,z*(ks&&(i+j)%2?-1:1)*g,w*.335]);return[Z,F]}
  if(tur==='battal'){if(R()<.45)git(F,R()<.5,ar(70,120),ar(16,34),ar(22,36));return[Z,F]}
  const zk=R();if(zk<.22)git(Z,R()<.5,ar(44,70),ar(18,30),14);else if(zk<.4)for(let i=0;i<7;i++)Z.push([2,ar(0,BW),ar(0,BH),ar(-2,2),ar(40,70)]); // zemin bazen hafif taranır
  const ters=ze<.45,koy=(l)=>{const q=l.filter(x=>Math.abs(koyu(x[0])-ze)>.16);return sec(q.length?q:l)};
  const renkler=()=>tur==='gelincik'?koy([['#B8261D','#D8452B','#F3E6C8'],['#C93A24','#E36A3C','#F3E6C8'],['#9E1C22','#C93A32','#E9C46A']].map(x=>ters?[x[1],x[0],x[2]]:x)):
    tur==='sumbul'?koy([['#3F5FB0','#8FA6DC','#F2EEE4'],['#A84384','#E3A0C6','#F7EAF1'],['#F6F1E6','#DCD3EA','#E9C46A'],['#8FA6DC','#D5DFF5','#3F5FB0'],['#E58FB0','#F8D9E4','#A84384']]):
    tur==='menekse'?koy([['#5B3A8C','#B59AD8','#E9C046'],['#4A2F7E','#E9C75A','#F6EFD8'],['#A98BD6','#F3ECF8','#E9C046'],['#F3ECF8','#9B78CC','#E9C046'],['#E9C75A','#7A4FAE','#FBF3DF']]):
    koy([[a,b,c],[a,b,c],[b,a,c],[c,b,a],[a,c,b]]);
  // yerel ölçü: çiçeğin ortası (0,0), sapın dibi (0,184)
  const kur=(x,y,s,t,C)=>{const co=Math.cos(t),si=Math.sin(t),X=(p,q)=>[x+(p*co-q*si)*s,y+(p*si+q*co)*s];return{D:(p,q,r,z)=>F.push([0,...X(p,q),r*s,z]),B:(l,g,z=1)=>F.push(biz(l.map(v=>X(...v)),g*s,z)),C}};
  const CZ={
    lale({D,B,C:[a,b,c]}){const k=R()<.4,e=ar(.85,1.15),yp=R()<.3?[1]:[1,-1],u=ar(.9,1.12);
      D(0,176,8.5,Y);B([[0,184],[ar(-5,5),110],[0,26]],5);B([[0,170],[0,100],[0,26]],3.4);
      for(const m of yp.length>1?yp:[sec([-1,1])]){const h=ar(.85,1.15);for(const q of[0,1])D(m*(12+q*9),158-q*16,8.5,Y);B([[m*10,166],[m*26*e,128],[m*42*e,184-100*h],[m*50*e,184-154*h],[m*50*e,184-176*h]],6)}
      [[36,a],[27,b],[20,a],[10,c]].forEach(([r,z])=>D(0,10,r,z));
      for(const m of[-1,1]){B([[m*13,14],[m*22*e,-28],[m*27*e,-62*u],[m*(k?24:38)*e,-100*u]],7.5);if(!k)B([[m*25*e,-40],[m*34*e,-84*u],[m*46*e,-116*u]],4)}
      B([[0,8],[0,-50],[0,-92*u]],7);B([[0,-50],[0,-118*u]],3.6);for(const m of[-1,1])B([[m*58,-4],[m*38,-8]],11,.6)},
    karanfil({D,B,C:[a,b,c]}){D(0,178,8,Y);B([[0,186],[ar(-6,6),100],[0,34]],4.6);B([[0,160],[0,90],[0,40]],3);
      for(const[q,l]of[[150,1],[112,.8]])for(const m of[-1,1]){D(m*7,q,6.4,Y);B([[m*4,q+5],[m*22*l,q-22*l],[m*40*l,q-58*l]],4);B([[m*24*l,q-28*l],[m*52*l,q-78*l*ar(.85,1.1)]],2.4)}
      D(0,40,13,Y);[[40,a],[31,b],[23,a],[14,c]].forEach(([r,z])=>D(0,6,r,z));
      for(const t of[-158,-124,-90,-56,-22]){const u=t*Math.PI/180;B([[Math.cos(u)*8,20+Math.sin(u)*8],[Math.cos(u)*60,22+Math.sin(u)*74]],11,.62)} // yelpaze açılır
      const n=10;for(let i=0;i<n;i++){const t=(-168+156*i/(n-1))*Math.PI/180;B([[Math.cos(t)*104,24+Math.sin(t)*112],[Math.cos(t)*50,24+Math.sin(t)*58]],2.5,1)} // kenarı diş diş kesilir
      for(let i=0;i<n-1;i++){const t=(-159.3+156*i/(n-1))*Math.PI/180;B([[Math.cos(t)*52,24+Math.sin(t)*60],[Math.cos(t)*86,24+Math.sin(t)*96]],3.4,.75)}
      for(const m of[-1,1])B([[m*66,58],[m*13,40]],15,.8);B([[0,62],[0,30]],6,.6)},
    gelincik({D,B,C:[a,b,c]}){const m0=sec([-1,1]),v=ar(8,20);D(0,178,6.5,Y);B([[0,186],[m0*v,110],[0,30]],4);B([[m0*2,160],[m0*v,100],[0,26]],2.6);
      for(const m of[-1,1]){const q=ar(140,164);D(m*8,q,8,Y);B([[m*4,q+6],[m*26,q-14],[m*50,q-44]],5);for(const z of[.45,.75])B([[m*26*z*1.3,q-14*z],[m*(26*z*1.3+20),q-14*z+4]],2.4)}
      D(0,-24,29,b);D(-24,0,28,a);D(24,0,28,a);D(0,20,28,b);D(0,-1,13,'#1F1A24');D(0,-1,6,Y);D(0,-1,2.6,c);
      for(let i=0;i<12;i++){const t=i/12*6.283;B([[Math.cos(t)*9,-1+Math.sin(t)*9],[Math.cos(t)*25,-1+Math.sin(t)*25]],1.5)}
      for(const t of[-2.36,-.79,.79,2.36])B([[Math.cos(t)*80,Math.sin(t)*80],[Math.cos(t)*56,Math.sin(t)*56]],5,.9);
      for(const t of[-1.57,0,3.14,1.57])B([[Math.cos(t)*72,Math.sin(t)*72],[Math.cos(t)*60,Math.sin(t)*60]],3.2,.9);
      if(R()<.6){const m=-m0,x=m*58,y=ar(40,66);D(m*6,150,5,Y);B([[0,160],[m*30,110],[x,y+10]],3.4);D(x,y,9,Y);D(x,y-3,4.5,a);B([[x,y+4],[x,y-22]],4,.8)}},
    sumbul({D,B,C:[a,b,c]}){D(0,178,9,Y);B([[0,186],[0,90],[0,-70]],5.5);B([[0,150],[0,40],[0,-84]],4);
      for(const m of[-1,1])for(const[x,h]of[[34,ar(118,150)],[58,ar(74,104)]]){D(m*8,172,8,Y);B([[m*5,180],[m*x*.55,184-h*.45],[m*x,184-h]],5.4)}
      const n=9;for(let i=0;i<n;i++){const y=66-i*20,g=Math.sin(Math.min(1,(n-i)/5.5)*1.571)*(i?1:.85),l=i%2?[-1.1,1.1]:[-1.9,0,1.9];for(const x of i===n-1?[0]:l){const r=(8+4.5*g),px=x*15*g+ar(-1.5,1.5),py=y+ar(-2,2)+Math.abs(x)*3;D(px,py,r,a);D(px,py,r*.62,b);
        for(const t of[-2.5,-.64]){const k=t+x*.25;B([[px+Math.cos(k)*r*.5,py+Math.sin(k)*r*.5],[px+Math.cos(k)*r*1.9,py+Math.sin(k)*r*1.9]],2.1,.9)}}}},
    menekse({D,B,C:[a,b,c]}){for(const m of[-1,1]){D(m*9,104,11,Y);B([[m*4,110],[m*34,88],[m*50,70]],7);B([[m*12,98],[m*40,80]],2)}
      D(0,110,6,Y);B([[0,120],[ar(-10,10),80],[0,24]],4);
      D(-17,-20,25,a);D(17,-20,25,a);D(-21,8,20,b);D(21,8,20,b);D(0,25,24,b);D(0,2,9,'#2A1B3D');D(0,4,4.6,c);
      for(const[t,l]of[[.35,26],[2.79,26],[1.57,30],[1.1,26],[2.04,26]])B([[0,3],[Math.cos(t)*l,3+Math.sin(t)*l]],1.9,.95);
      B([[0,-74],[0,-34]],4.5,.9);B([[0,70],[0,56]],5,.9);for(const m of[-1,1]){B([[m*62,-6],[m*40,-5]],4,.9)}}};
  const sapli=(CZ[tur]&&tur!=='menekse'),f=CZ[tur];
  if(sapli){const r=R(),kok=(bx,by,s,t,C)=>f(kur(bx+Math.sin(t)*184*s,by-Math.cos(t)*184*s,s,t,C));
    if(r<.46){const s=ar(1.12,1.32)*({lale:.97,sumbul:1.05}[tur]||1.16);kok(180+ar(-26,26),BH-ar(20,40),s,ar(-.17,.17),renkler())}
    else if(r<.8){const s=ar(.9,1.02),z=sec([-1,1]),C=renkler();kok(180-z*ar(30,50),BH-ar(40,90),s*1.06,-z*ar(.06,.2),C);kok(180+z*ar(44,66),BH-ar(8,26),s*.84,z*ar(.1,.24),R()<.5?C:renkler())}
    else{const s=ar(.68,.78),C=renkler(),q=R()<.5;[[180,24,1.16,0],[92,10,.92,-.12],[268,10,.92,.12]].forEach(([x,y,k,t],i)=>kok(x+ar(-10,10),BH-y-(i?0:ar(60,130)),s*k,t+ar(-.06,.06),q&&i?renkler():C))}}
  else if(tur==='menekse'){const l=sec([[[180,215,1.75]],[[120,165,1.15],[244,300,1.2]],[[240,150,1.1],[118,290,1.25]],[[108,130,.95],[252,190,.95],[168,335,1.05]],[[250,120,.9],[112,215,.95],[240,345,1]]]);for(const[x,y,s]of l)f(kur(x+ar(-12,12),y+ar(-14,14),s*ar(.93,1.06),ar(-.3,.3),renkler()))}
  else if(tur==='papatya'){const l=sec([[[180,190,2.15]],[[122,160,1.55],[252,270,1.4]],[[246,150,1.5],[118,265,1.4]],[[112,150,1.4],[252,205,1.2],[182,318,1.05]],[[250,130,1.3],[108,200,1.25],[214,315,1.15]],[[100,110,1.05],[240,135,1.1],[130,262,1.1],[268,290,1]],[[180,110,1],[84,178,.92],[276,186,.92],[130,300,.95],[236,318,.9]]]).map(([x,y,s])=>[x+ar(-10,10),y+ar(-10,10),s*ar(.95,1.07)]),k=180+ar(-50,50);
    for(const[x,y]of l){F.push([0,k,446,8,Y]);F.push(biz([[k,452],[(k+x)/2+(x-k)*ar(0,.2),(446+y)/2],[x,y]],4.6,1))}
    for(const[x,y,s]of l){const[p,q,o]=koy([[P[6],b,c],[b,P[6],c],[c,P[6],a],[a,b,c],[P[6],P[6],c]]),n=8+R()*5|0,t0=ar(0,1);[[34,p],[24,q],[20,p]].forEach(([r,z])=>F.push([0,x,y,r*s,z]));for(let i=0;i<n;i++){const t=i/n*6.2832+t0,u=Math.cos(t),v=Math.sin(t);F.push(biz([[x+u*60*s,y+v*60*s],[x+u*17*s,y+v*17*s]],3.1*s*(10.5/n)**.5,1))}F.push([0,x,y,10*s,o],[0,x,y,4.5*s,a===p?b:a])}}
  else if(tur==='yurek'){const l=sec([[[180,235,2.3]],[[128,150,1.35],[236,318,1.35]],[[180,110,1.05],[100,240,1.05],[260,240,1.05],[180,372,1.05]],[[103,88,1],[258,88,1],[103,240,1],[258,240,1],[103,392,1],[258,392,1]],[[90,100,.8],[270,100,.8],[180,172,.8],[90,244,.8],[270,244,.8],[180,316,.8],[90,388,.8],[270,388,.8]]]),q=R()<.4;let C=renkler();
    for(const[x,y,s]of l){if(q)C=renkler();const[a,b,c]=C,t=ar(-.14,.14),T=kur(x+ar(-5,5),y+ar(-5,5),s,t,C);[[34,a],[26,b],[20,a],[14,c],[8,P[2][0]]].forEach(([r,z])=>T.D(0,0,r,z));T.B([[0,16],[0,58]],7.5,.8);for(const m of[-1,1]){T.B([[m*62,44],[m*26,30]],15,.55);T.B([[m*16,0],[m*25,-44]],14,.4)}T.B([[0,-84],[0,34]],5.5,.95)}}
  return[Z,F]}
// ---------- Hareketler: [0,x,y,yarıçap,renk] damla, [1,x,y,dx,dy,güç,en] tarak dişi, [2,x,y,açı,çap] burgu, [3,x,y,dx,dy,en] biz, [4,[...]] biz yolu
function biz(p,g,k){const o=[];for(let i=1;i<p.length;i++){const[ax,ay]=p[i-1],[bx,by]=p[i],L=Math.hypot(bx-ax,by-ay),n=Math.max(1,Math.round(L/(g*.4))),dx=(bx-ax)/n,dy=(by-ay)/n;for(let j=0;j<n;j++)o.push([3,ax+dx*(j+.5),ay+dy*(j+.5),dx*k,dy*k,g])}return[4,o]}
function wPlan(e){ // hedefe göre hangi zikirde ne olacağı; aynı tohum aynı ebruyu verir
  const R=rasgele(e.to*7+3),ar=(a,b)=>a+(b-a)*R(),P=PL[e.pal]||PL.klasik,N=e.hedef,plan=Array.from({length:N},()=>[]);
  const cicek=CIC.includes(e.tur),renk=cicek?P[3]:P[2],son=cicek?.66:e.tur==='battal'?(e.v===2?.9:1):.74;
  const ag=e.v===2?renk.map(()=>.35+R()*1.3):0,top=ag?ag.reduce((x,y)=>x+y):0,rk=()=>{if(!ag)return renk[R()*renk.length|0];let t=R()*top;for(let i=0;i<ag.length;i++)if((t-=ag[i])<0)return renk[i];return renk[0]}; // renklerin payı da değişir
  const yay=(l,a,b)=>l.forEach((o,i)=>plan[Math.min(N-1,Math.floor((a+(b-a)*(i+.5)/l.length)*N))].push(o));
  // zemin: çok hedefte damlalar küçülür, toplam boya aynı kalır
  const nb=Math.max(120,Math.min(300,Math.round(N*son*.55))),k=Math.sqrt(200/nb),l=[];
  const dam=(a,b,c)=>[0,ar(-16,BW+16),ar(-16,BH+16),ar(a,b)*ar(.62,1),c];
  for(let i=0;i<nb;i++)l.push([...dam(21*k,42*k,rk()),1]);
  const or=[];for(let i=0;i<nb*.6;i++)or.push(dam(7*k,21*k,rk()));
  const be=[];for(let i=0;i<150;i++)be.push(dam(1.3,4,R()<.6?P[6]:rk()));
  yay(l,0,son*.8);yay(or,son*.3,son*.94);yay(be,son*.45,son);
  if(e.v===2){const[Z,F]=wDesen(e,P,R);if(Z.length)yay(Z,.58,.66);if(F.length)yay(F,cicek?.67:e.tur==='battal'?.91:.76,1);return plan}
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
  wP=[];wAn=[];wGeri=[];wPl=wPlan(eb);wKey=[eb.to,eb.tur,eb.pal,eb.hedef,eb.v].join();let j=0;const iz=n=>{for(;j<eb.c.length&&eb.c[j][0]<=n;j++)wIz(eb.c[j])};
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
  if(wAn.length)wRaf=requestAnimationFrame(wDon);else{wRaf=wSn=0;if(eb.n>=eb.hedef)wKagit(true)}
}
// ---------- Bitince kağıt sudan kalkar
let wRes=null;
function wKagit(yeni){ // kağıdı çıkar, sakla
  const c=tuval(1180,1500),x=c.getContext('2d'),i=tuval(1083,1443);wBoya(i,1083);c.width=1183;c.height=1543;x.fillStyle='#FBF7EC';x.fillRect(0,0,1183,1543);x.drawImage(i,50,50);
  c.toBlob(b=>{if(!b||eb.n<eb.hedef)return;wRes=b;const k=$('#ebP');URL.revokeObjectURL(k.dataset.u||'');k.src=k.dataset.u=URL.createObjectURL(b);k.hidden=false;k.className=yeni&&!az()?'kalk':'';$('#ebK').classList.add('bos');wSakla()},'image/jpeg',.9);
}
const wDb=()=>new Promise((t,r)=>{const q=indexedDB.open('vakit-ebru',1);q.onupgradeneeded=()=>q.result.createObjectStore('e',{keyPath:'id'});q.onsuccess=()=>t(q.result);q.onerror=()=>r(q.error)});
const wIs=async(m,f)=>{const d=await wDb();try{return await new Promise((t,r)=>{const x=d.transaction('e',m),q=f(x.objectStore('e'));x.oncomplete=()=>t(q.result);x.onerror=x.onabort=()=>r(x.error)})}finally{d.close()}};
// Biten ebrunun tarifi önce hemen deftere yazılır; resim sonra çizilip saklanır. Uygulama o anda kapansa da ebru kaybolmaz.
const wBek=()=>{const l=store.get('ebruBek',[]);return Array.isArray(l)?l:[]};
function wNot(){if(eb.n<eb.hedef||eb.sk===eb.to)return;const{ad,oku,hedef,n,tur,pal,to,d,c,v}=eb;const l=wBek().filter(x=>x.to!==to);l.push({ad,oku,hedef,n,tur,pal,to,d,c,v,t:Date.now()});store.set('ebruBek',l);eb.sk=to;ebSave()}
function wResim(r){ // tarifi çizer, ekrandaki tekneye dokunmaz
  const E=JSON.stringify(eb),y=[wP,wAn,wGeri,wPl,wKey],c=tuval(1183,1543),x=c.getContext('2d'),i=tuval(1083,1443);
  try{Object.assign(eb,{v:0},r);wKur();wBoya(i,1083)}finally{for(const k of Object.keys(eb))delete eb[k];Object.assign(eb,JSON.parse(E));[wP,wAn,wGeri,wPl,wKey]=y}
  x.fillStyle='#FBF7EC';x.fillRect(0,0,1183,1543);x.drawImage(i,50,50);return c}
let wKuy=null;
function wKuyruk(){return wKuy=wKuy||(async()=>{let iyi=true;for(const r of wBek()){try{const b=await new Promise(t=>wResim(r).toBlob(t,'image/jpeg',.9));if(!b)throw 0;const a=await b.arrayBuffer();await wIs('readwrite',s=>s.put({id:r.to,a,ad:r.ad,hedef:r.hedef,tur:r.tur,t:r.t}));store.set('ebruBek',wBek().filter(x=>x.to!==r.to))}catch{iyi=false}}
  if(iyi)try{const l=await wIs('readonly',s=>s.getAll());l.sort((x,y)=>y.t-x.t);for(const x of l.slice(200))await wIs('readwrite',s=>s.delete(x.id))}catch{}return iyi})().finally(()=>{wKuy=null})}
async function wSakla(){if(!await wKuyruk())$('#ebS').textContent='Ebrunuz hazır, telefon saklayamadı. Paylaş ile kaydedin'}
async function wPaylas(b){const f=new File([b],'ebru.jpg',{type:'image/jpeg'});try{if(navigator.canShare?.({files:[f]})){await navigator.share({files:[f]});return}}catch(e){if(e.name==='AbortError')return}const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='ebru.jpg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3)}
// ---------- Sayfa
function drawEbru(){
  const tam=eb.n>=eb.hedef,o=eb.n/eb.hedef,ci=CIC.includes(eb.tur),giz=eb.sur&&!tam,ad=giz?'Sürpriz':TR.find(x=>x[0]===eb.tur)[1];
  $('#ebAd').textContent=eb.ad;$('#ebOk').textContent=eb.oku;$('#ebOk').hidden=!eb.oku;$('#ebN').innerHTML=`${num(eb.n)}<small>/${num(eb.hedef)}</small>`;
  $('#ebS').textContent=tam?(eb.sur?`Sürpriz ${ad.toLocaleLowerCase('tr')} çıktı, Ebrularım’a eklendi`:'Ebrunuz hazır, Ebrularım’a eklendi'):!eb.n?`${ad} ebrusu için tekneye dokunun`:o<.22?'Her zikirde suya boya düşer':o<.66?'Parmağınızı gezdirin, boyalar kıvrılsın':giz&&o>=.67?(ci?'Bir çiçek beliriyor':'Desen beliriyor'):ci&&o>=.67?`${ad} beliriyor`:eb.tur==='tarak'&&o>.76?'Tarak suya değdi':eb.tur==='bulbul'&&o>.76?'Bülbül yuvaları dönüyor':`${ad} ebrusu, yüzde ${Math.floor(eb.n*100/eb.hedef)}`;
  $('#ebA').setAttribute('aria-label',`${eb.ad}, ${eb.n} / ${eb.hedef}. Çekmek için dokunun`);
  $('#ebG').textContent=tam?'Paylaş':'Geri al';$('#ebG').disabled=!eb.n;$('#ebR').textContent=tam?'Yeni ebru':'Sıfırla';$('#ebR').disabled=!eb.n;
  $('#ebT').hidden=!(!tam&&!navigator.vibrate&&Math.floor((eb.n+1)*10/eb.hedef)>Math.floor(eb.n*10/eb.hedef));
  if(!tam){$('#ebP').hidden=true;$('#ebK').classList.remove('bos');wRes=null}
  if(tam)wNot();
  if(!wBoy())return;if(wKey!==[eb.to,eb.tur,eb.pal,eb.hedef,eb.v].join())wKur();
  if(!wRaf){wCiz();if(tam&&!wRes)wKagit(false)}
}
function wCek(yer){
  if(eb.n>=eb.hedef)return;wBitir();wGeri.push(wP);if(wGeri.length>12)wGeri.shift();
  const on=eb.d.slice(-1)[0];if(yer&&on&&Math.hypot(on[0]-yer[0],on[1]-yer[1])<48)yer=null; // hep aynı yere basılırsa damla başka yere düşer
  const i=eb.n,g=Math.floor(i*10/eb.hedef),l=wOps(i,yer);eb.d[i]=yer||0;eb.n++;ebSave();bZikir();
  const g2=Math.floor(eb.n*10/eb.hedef),tam=eb.n===eb.hedef;if(tam){eb.bit++;ebSave();wNot()}if(g2>g)navigator.vibrate?.(tam?[70,80,70,80,120]:60);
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
function wSifir(){eb.v=2;if(eb.sur){const t=TR.filter(x=>x[0]!==eb.tur),p=Object.keys(PL).filter(x=>x!==eb.pal);eb.tur=t[Math.random()*t.length|0][0];eb.pal=p[Math.random()*p.length|0]}eb.n=0;eb.d=[];eb.c=[];eb.to=(Date.now()+Math.random()*1e4)%1e9|0;wKey='';wRes=null;ebSave();drawEbru()}
$('#ebG').onclick=()=>{if(eb.n>=eb.hedef){if(wRes)wPaylas(wRes);return}if(!eb.n)return;wBitir();cancelAnimationFrame(wRaf);wRaf=0;eb.n--;eb.d.length=eb.n;const k=eb.c.length;eb.c=eb.c.filter(x=>x[0]<=eb.n);ebSave();if(wGeri.length&&k===eb.c.length)wP=wGeri.pop();else wKey='';drawEbru()};
$('#ebR').onclick=async()=>{if(eb.n>=eb.hedef||await ask({title:'Sıfırlansın mı?',text:`${eb.ad} için çekilen ${num(eb.n)} sayısı silinir, tekne temizlenir.`,ok:'Sıfırla'}))wSifir()};
let wS=null;
const eRes=n=>window.BG?BG['e/'+n]:'ebru/'+n;
function wForm(){
  $('#euC').innerHTML=gl.l.map((x,i)=>`<button type="button" class="cip" data-i="${i}" aria-pressed="${x.ad===$('#euA').value}">${esc(x.ad)}</button>`).join('');
  $('#euP').hidden=wS.tur===SUR;$('#euD').innerHTML=`<button type="button" data-k="${SUR}" aria-pressed="${wS.tur===SUR}"><i class="sr" aria-hidden="true">?</i><b>Sürpriz</b></button>`+TR.map(([k,a])=>`<button type="button" data-k="${k}" aria-pressed="${k===wS.tur}"><img src="${eRes(k+'.webp')}" alt=""><b>${a}</b></button>`).join('');
  $('#euP').innerHTML=Object.entries(PL).map(([k,p])=>`<button type="button" data-k="${k}" aria-pressed="${k===wS.pal}"><span>${p[2].map(c=>`<i style="background:${c}"></i>`).join('')}</span>${p[0]}</button>`).join('');
}
$('#ebB').onclick=()=>{wS={tur:eb.sur?SUR:eb.tur,pal:eb.pal};$('#euA').value=eb.ad;$('#euO').value=eb.oku;$('#euH').value=eb.hedef;$('#euM').textContent=eb.n&&eb.n<eb.hedef?'Çeşit, renk ya da hedef değişirse tekne temizlenir.':'';wForm();$('#eu').showModal();$('#eu').scrollTop=0;$('#euD [aria-pressed=true]')?.scrollIntoView({inline:'center',block:'nearest'})};
$('#euC').onclick=e=>{const b=e.target.closest('button');if(!b)return;const x=gl.l[+b.dataset.i];$('#euA').value=x.ad;$('#euO').value=x.oku;$('#euC').querySelectorAll('button').forEach(y=>y.setAttribute('aria-pressed',y===b))};
const wSec=(id,k)=>$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;wS[k]=b.dataset.k;$(id).querySelectorAll('button').forEach(y=>y.setAttribute('aria-pressed',y===b));$('#euP').hidden=wS.tur===SUR});wSec('#euD','tur');wSec('#euP','pal');
$('#euF').onsubmit=async e=>{
  e.preventDefault();const ad=$('#euA').value.trim(),h=$('#euH').value.trim().replace(/\./g,'');
  if(!ad){$('#euM').textContent='Bir ad yazın.';return}if(!/^\d{2,4}$/.test(h)||+h<10||+h>2000){$('#euM').textContent='Hedef 10 ile 2.000 arasında olmalı.';return}
  const sur=wS.tur===SUR?1:0,de=+h!==eb.hedef||sur!==(eb.sur?1:0)||!sur&&(wS.tur!==eb.tur||wS.pal!==eb.pal);$('#eu').close();
  if(de&&eb.n&&eb.n<eb.hedef&&!await ask({title:'Tekne temizlensin mi?',text:`Çekilen ${num(eb.n)} sayısı sıfırlanır ve yeni ebru başlar.`,ok:'Başla'}))return;
  Object.assign(eb,{ad,oku:$('#euO').value.trim()});if(de){Object.assign(eb,{hedef:+h,sur},sur?{}:wS);wSifir()}else{ebSave();drawEbru()}
};
$('#euX').onclick=()=>$('#eu').close();
// ---------- Ebrularım
let wL=[],wU=[];
async function wGaleri(){
  await wKuyruk();wU.forEach(URL.revokeObjectURL);wU=[];try{wL=(await wIs('readonly',s=>s.getAll())).sort((a,b)=>b.t-a.t);for(const x of wL)if(!x.b)x.b=new Blob([x.a],{type:'image/jpeg'})}catch{wL=[]}
  $('#egS').textContent=wL.length?`${num(wL.length)} ebru`:'İlk ebrunuz bitince burada durur';
  $('#egL').innerHTML=wL.map((x,i)=>{const u=URL.createObjectURL(x.b);wU.push(u);return`<li><button data-i="${i}"><img src="${u}" alt="${TR.find(y=>y[0]===x.tur)?.[1]||''} ebrusu"><b>${esc(x.ad)}</b><small>${num(x.hedef)}, ${fmt(new Date(x.t),place().tz,{day:'numeric',month:'long'})}</small></button></li>`}).join('');
}
$('#ebE').onclick=async()=>{await wGaleri();$('#eg').showModal();$('#eg').scrollTop=0};$('#egX').onclick=()=>$('#eg').close();
let wI=-1;
$('#egL').onclick=e=>{const b=e.target.closest('button');if(!b)return;wI=+b.dataset.i;$('#evI').src=wU[wI];$('#evT').textContent=wL[wI].ad;$('#ev').showModal()};
$('#evP').onclick=()=>wPaylas(wL[wI].b);$('#evX').onclick=()=>$('#ev').close();
$('#evS').onclick=async()=>{$('#ev').close();if(await ask({title:'Bu ebru silinsin mi?',text:'Geri getirilemez.',ok:'Sil'})){try{await wIs('readwrite',s=>s.delete(wL[wI].id))}catch{}wGaleri()}};
