"use strict";
// Bayrama Doğru: evden camiye giden yol. Tutulan her oruç bir fener yakar. Kayıt yalnız bu telefonda.
const yRes=n=>window.BG?BG['y/'+n]:'yol/'+n;
const YG=RAMAZAN.days,YB=dayNo(...RAMAZAN.from); // ilk orucun gün numarası
const yl=(()=>{const d=store.get('yol',null);return d&&d.y===RAMAZAN.hicri?{y:d.y,g:d.g||{},k:d.k||{}}:{y:RAMAZAN.hicri,g:{},k:{}}})(); // g: 1 tuttu, 2 tutamadı; k: kazaya eklenen günler
const ySave=()=>store.set('yol',yl);
const yGun=t=>dayNo(...ymd(t,place().tz))-YB+1; // 1-29 oruç, 0 ve altı öncesi, 30-32 bayram
const yVar=()=>yGun(now())<=YG+21;
// Fenerlerin yeri: fotoğraftaki yolun iki kenarı, evden camiye [x, y] (1080x1920)
const YF=[[318,1195],[778,1165],[372,1015],[690,1000],[225,905],[520,915],[100,850],[365,830],[88,765],[310,745],[215,698],[440,688],[380,645],[575,640],[452,590],[620,580],[375,530],[500,515],[235,485],[335,460],[213,412],[385,395],[400,366],[560,350],[502,318],[540,278],[350,240],[372,195],[556,98]].map(([x,y])=>[(x/1.9+230)/1080,(y/1.9+690)/1920,(20+.108*y)/1920]);
let yGez=null,yZam=0,yYeni=0; // yGez: {n, s} yol gezintisi; yYeni: yeni yanan fener
function yDur(t=now()){ // şu an: hangi gün, sıradaki an, hangi görüntü
  const p=place(),x=times(p,0,t),y=times(p,1,t),g=yGun(t),dk=6e4;
  const s=t<+x[0]-100*dk?'gece':t<+x[1]-10*dk?'sahur':t<+x[4]-50*dk?(g>YG&&g<=YG+3?'bayram':'gunduz'):t<+x[4]+38*dk?'aksam':'gece';
  const d={t,g,s,x,y,p,ift:g>=1&&g<=YG&&t>=x[4]&&t<+x[4]+60*dk};
  if(g<1)d.h=g===0&&t>=x[4]?['İlk sahura',y[0],'İmsak']:null;
  else if(g<=YG)d.h=t<x[0]?['İmsaka',x[0],'İmsak']:t<x[4]?['İftara',x[4],'İftar']:g<YG?['İmsaka',y[0],'İmsak']:null;
  return d;
}
const yolAd=()=>yGez?yGez.s:yDur().s;
const yYan=()=>Object.values(yl.g).filter(v=>v===1).length;
const ySa=ms=>{const m=Math.max(0,Math.ceil(ms/6e4)),s=Math.floor(m/60);return s?`${s} sa ${m%60} dk`:`${m} dk`};
function drawYol(){
  const D=yDur(),{g,t,p}=D,n=yYan(),G=yGez,ay=d=>fmt(new Date((YB+d-1)*864e5+432e5),'UTC',{day:'numeric',month:'long',weekday:'long'});
  let b='',a='';
  if(G){b=G.s==='bayram'?'Bayram sabahı':`${G.n}. gün`;a=G.s==='bayram'?'29 fener yandı, yol camiye vardı':'Her oruç bir fener yakar'}
  else if(g<1){b=`Ramazan’a ${1-g} gün`;if(g===0&&t>=D.x[4])b='Hoş geldin Ramazan';a=g===0?'Bu akşam ilk teravih, bu gece ilk sahur':`İlk oruç ${ay(1)}`}
  else if(g<=YG){b=`Ramazan’ın ${g}. günü`;const k=YG-g;a=g===26&&t>=D.x[4]?'Bu gece Kadir Gecesi':g===YG&&t>=D.x[4]?'Yarın bayram':k?`Bayrama ${k+1} gün, ${n} fener yanıyor`:`Son oruç, ${n} fener yanıyor`}
  else if(g<=YG+3){b='Ramazan Bayramınız mübarek olsun';a=`Yolda ${n} fener yanıyor`}
  else{b='Ramazan yolu tamamlandı';a=`Yolda ${n} fener yanıyor`}
  $('#yB').textContent=b;$('#yA_').textContent=a;
  // Alt kutu
  const ift=!G&&D.ift;$('#ySof').hidden=!ift;$('#ySay').hidden=!!G||ift||!D.h;$('#yNot').hidden=!(!G&&!ift&&!D.h);
  if(D.h){$('#yAd').textContent=D.h[0];$('#yKal').textContent=ySa(D.h[1]-t);const c=g>=1&&t<D.x[4]?D.x:g<1||g<YG?D.y:D.x;$('#yIm').textContent=hm(c[0],p.tz);$('#yIf').textContent=hm(c[4],p.tz)}
  if(!D.h)$('#yNot').textContent=g<1?'Her oruç günü yolda bir fener yanar. Bayram sabahı yol camiye varır.':g===YG?'Bütün oruçlar bitti. Hayırlı bayramlar.':`${YG} günün ${n} gününde fener yandı.`;
  const v=yl.g[g],ac=g>=1&&g<=YG&&t>=D.x[4],B=$('#yYak');
  B.hidden=!!G;B.disabled=false;
  if(g<1||g>YG){B.textContent='Yolu gez';B.dataset.i='gez'}
  else if(v===1){B.textContent='Bugünün feneri yandı';B.dataset.i='';B.disabled=true}
  else if(ac){B.textContent='Bugünün fenerini yak';B.dataset.i='yak'}
  else{B.textContent='Fener iftarda yanacak';B.dataset.i='';B.disabled=true}
  $('#yGn').hidden=!!G||g<1;$('#yDr').hidden=!G;
  // Yol
  const W=innerWidth,H=innerHeight,dip=$('#yP').getBoundingClientRect().top-6,h=Math.max(W/.5625,H,(H-dip)/.285),w=h*.5625,sol=-(w-W)*.26,uy=Math.max(H-h,Math.min(0,dip-.715*h));
  Object.assign($('#bagF').style,{width:w+'px',height:h+'px',left:sol+'px',top:uy+'px'});sahne(w,h);
  const S=yolAd(),yan=i=>G?i<=G.n:yl.g[i]===1,L=[];
  if((S==='gece'||S==='sahur')&&(G||g>=0&&g<=YG)){const q=(x,y)=>[sol+x/1438*w,uy+y/2576*h],[x1,y1]=q(340,662),[x2,y2]=q(517,690);for(let i=1;i<12;i++){const u=i/12;L.push(`<i class="mh" style="left:${(x1+(x2-x1)*u).toFixed(1)}px;top:${(y1+(y2-y1)*u+Math.sin(u*Math.PI)*.0075*h).toFixed(1)}px"></i>`)}}
  YF.forEach(([fx,fy,b],j)=>{const i=j+1,o=yan(i),bo=b*h,bw=bo*110/308,x=sol+fx*w,y=uy+fy*h,bg=!G&&i===g;
    L.push(`<div class="fn${o?' y':''}${yYeni===i?' ye':''}${bg?' bg':''}" style="left:${(x-bw/2).toFixed(1)}px;top:${(y-bo*.975).toFixed(1)}px;width:${bw.toFixed(1)}px;height:${bo.toFixed(1)}px;z-index:${Math.round(fy*1000)};--d:-${(i*1.37%5).toFixed(2)}s"><u></u><img src="${yRes('fener0.webp')}" alt="">${o?`<img class="l" src="${yRes('fener1.webp')}" alt=""><i></i>`:''}</div>`)});
  const E=$('#bagB'); // yalnız değişen fener yenilenir
  if(E._l?.length===L.length)L.forEach((x,i)=>{if(x!==E._l[i])E.children[i].outerHTML=x});else E.innerHTML=L.join('');E._l=L
}
// ---------- Yolu gez: fenerler sırayla yanar, sonunda bayram sabahı
function yGezBas(){
  let n=0;const say=['gece','bayram'];clearTimeout(yZam);['gece','bayram'].forEach(x=>{new Image().src=yRes(x+'.webp')});yGez={n:0,s:'gece'};drawYol();
  const f=()=>{if(!yGez||view!=='bahce'||bMod!=='yol'){yGezBit();return}if(n<YG){n++;yGez.n=n;yYeni=n;drawYol();yZam=setTimeout(f,n<4?520:230)}else if(yGez.s==='gece'){yYeni=0;yZam=setTimeout(()=>{if(!yGez)return;yGez.s='bayram';drawYol();yZam=setTimeout(yGezBit,7000)},1500)}};yZam=setTimeout(f,900);
}
function yGezBit(){clearTimeout(yZam);yGez=null;yYeni=0;if(view==='bahce'&&bMod==='yol')drawYol()}
// ---------- Günler
const yKz=(g,ek)=>{const k=kv('oruc');if(ek){k.n++;yl.k[g]=1}else{k.n=Math.max(0,k.n-1);delete yl.k[g]}k.t=Date.now();kzGeri=null;store.set('kaza',kz)};
function yIsle(g,v){if(v!==2&&yl.k[g])yKz(g,false);if(v)yl.g[g]=v;else delete yl.g[g];ySave()}
function yListe(){
  const D=yDur();$('#ygL').innerHTML=Array.from({length:YG},(_,j)=>{const i=j+1,v=yl.g[i],e=new Date((YB+j)*864e5+432e5),ge=i>D.g;return`<button data-g="${i}" class="${v===1?'y':v===2?'x':''}${i===D.g?' bu':''}" ${ge?'disabled':''} aria-label="${i}. gün, ${fmt(e,'UTC',{day:'numeric',month:'long'})}, ${v===1?'tutuldu':v===2?'tutulamadı':'işaretlenmedi'}"><b>${i}</b><small>${fmt(e,'UTC',{day:'numeric',month:'short'})}</small></button>`}).join('');
  $('#ygS').textContent=`${yYan()} fener yanıyor`;
}
let ySec=0;
$('#ygL').onclick=e=>{const b=e.target.closest('button');if(!b)return;ySec=+b.dataset.g;const D=yDur(),v=yl.g[ySec],er=ySec===D.g&&D.t<D.x[4];
  $('#yiT').textContent=`Ramazan’ın ${ySec}. günü`;$('#yiS').textContent=er?'Bugünün feneri iftar vaktinde yakılır.':yl.k[ySec]?'Bu gün oruç kazasına eklendi.':'';$('#yi1').hidden=er||v===1;$('#yi2').hidden=v===2;$('#yi0').hidden=!v;$('#yi').showModal()};
const yKap=v=>{$('#yi').close();yIsle(ySec,v);yYeni=v===1?ySec:0;yListe();drawYol()};
$('#yi1').onclick=()=>yKap(1);$('#yi0').onclick=()=>yKap(0);$('#yiX').onclick=()=>$('#yi').close();
$('#yi2').onclick=async()=>{yKap(2);if(!yl.k[ySec]&&await ask({title:'Kazaya eklensin mi?',text:'Oruç kazasına bir gün eklenir. Kaza sayfasından istediğiniz zaman değiştirebilirsiniz.',ok:'Ekle'})){yKz(ySec,true);ySave();yListe()}};
$('#yGn').onclick=()=>{yListe();$('#yg').showModal();$('#yg').scrollTop=0};$('#ygX').onclick=()=>$('#yg').close();
$('#yYak').onclick=()=>{const i=$('#yYak').dataset.i;if(i==='gez')yGezBas();else if(i==='yak'){const g=yGun(now());yIsle(g,1);yYeni=g;navigator.vibrate?.([30,60,30]);drawYol()}};
$('#yDr').onclick=yGezBit;
$('#ySof').onclick=()=>{$('#ysI').src=yRes('sofra.webp');$('#ys').showModal()};$('#ysX').onclick=()=>$('#ys').close();
// ---------- Bahçem ile geçiş
function bModKur(m){bMod=m==='yol'&&yVar()?'yol':'bahce';const y=bMod==='yol';if(!y)yGezBit();$('#v-bahce').classList.toggle('yol',y);$('#bhB').textContent=y?'Bayrama Doğru':'Bahçem';$('#bmB').hidden=!yVar();$('#bmB').textContent=y?'Bahçem':'Bayrama Doğru';$('#yP').hidden=!y;$('#bhP').hidden=y;$('#bagB').dataset.h='';$('#bagB').innerHTML='';$('#bagB')._l=null;yYeni=0;
  if(y){$('#bhK').hidden=true;$('#ySofI').src=yRes('sofra.webp');clearTimeout(bModKur.z);if(!window.BG)bModKur.z=setTimeout(()=>['aksam','gunduz','gece','sahur','bayram','gok-aksam','gok-gunduz','fener1'].forEach(x=>{new Image().src=yRes(x+'.webp')}),4000)}}
$('#bmB').onclick=()=>{bModKur(bMod==='yol'?'bahce':'yol');bSon=0;drawView()};
function yEv(){const g=yGun(now()),b=$('#yEv'),v=g>=-6&&g<=YG+3;b.hidden=!v;if(v){const s=g<1?`Ramazan’a ${1-g} gün`:g<=YG?`Ramazan’ın ${g}. günü`:'Ramazan Bayramı';b.innerHTML=`<img src="${yRes('fener'+(yl.g[g]===1||g>YG?1:0)+'.webp')}" alt=""><span>Bayrama Doğru<small>${s}</small></span>`}}
$('#yEv').onclick=()=>{go('bahce');bModKur('yol');drawView()};
if(view==='vakit')fit();
