'use strict';
const $=s=>document.querySelector(s);
const CITIES={bursa:{name:'Bursa',lat:40.19,lon:29.10,tz:'Europe/Istanbul'},ankara:{name:'Ankara',lat:39.99,lon:32.86,tz:'Europe/Istanbul'}};
const KEYS=['fajr','sunrise','dhuhr','asr','maghrib','isha'];
const NAMES=['İmsak','Güneş','Öğle','İkindi','Akşam','Yatsı'];
const HIJRI=['Muharrem','Safer','Rebiülevvel','Rebiülahir','Cemaziyelevvel','Cemaziyelahir','Recep','Şaban','Ramazan','Şevval','Zilkade','Zilhicce'];
const store={get(k,d){try{const v=localStorage.getItem('vt.'+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem('vt.'+k,JSON.stringify(v))}catch{}}};
const st={city:store.get('city','bursa'),loc:store.get('loc',null),big:store.get('big',false),wx:store.get('wx',null),err:false};
const SUN='<g stroke="#FFCB3D" stroke-width="2.200" stroke-linecap="round"><path d="M16 3.500v3M16 25.500v3M3.500 16h3M25.500 16h3M7.200 7.200l2.100 2.100M22.700 22.700l2.100 2.100M24.800 7.200l-2.100 2.100M9.300 22.700l-2.100 2.100"/></g><circle cx="16" cy="16" r="6" fill="#FFCB3D"/>';
const CL=(y,c)=>`<path transform="translate(0 ${y})" d="M9.500 24h14a5.500 5.500 0 0 0 .9-10.900 7.800 7.800 0 0 0-15-.9A6 6 0 0 0 9.500 24z" fill="${c||'#fff'}"/>`;
const MOON='<path d="M20.500 5a11 11 0 1 0 7 15.500A9.500 9.500 0 0 1 20.500 5z" fill="#FFE3A1"/>';
const P=(c,d)=>`<path d="${d}" stroke="${c}" stroke-width="2.300" stroke-linecap="round" fill="none"/>`;
const ART={gunes:SUN,ay:MOON,parcali:`<g transform="translate(9.500 -1.500) scale(.72)">${SUN}</g>${CL(3)}`,aybulut:`<g transform="translate(11 -1) scale(.62)">${MOON}</g>${CL(3)}`,bulut:CL(-.5,'#E4ECF6'),
 yagmur:CL(-4,'#E4ECF6')+P('#7CCBFF','M11 23.500l-1.500 4M16.500 23.500l-1.500 4M22 23.500l-1.500 4'),kar:CL(-4,'#fff')+P('#fff','M10.500 24.500v.01M16 27.500v.01M21.500 24.500v.01'),
 firtina:CL(-4,'#C9D4E4')+'<path d="M17 18l-5 7h3.500l-1.500 5 5.500-7.500h-3.500z" fill="#FFCB3D"/>',sis:P('#E4ECF6','M6 11h20M9 16h17M6 21h16')};
const icon=n=>`<svg viewBox="0 0 32 32" aria-hidden="true">${ART[n]}</svg>`;
// Vakit simgeleri: hepsi aynı çizgi kalınlığında
const UF='<path d="M3 18.500h18"/>',VK=[UF+'<path d="M7.500 18.500a4.500 4.500 0 0 1 9 0M12 7.500v3M5.300 11.800l1.500 1.500M18.700 11.800l-1.500 1.500M8 21.500h8"/>',UF+'<path d="M7.500 18.500a4.500 4.500 0 0 1 9 0M4.300 13.300l1.500 1M19.700 13.300l-1.500 1M12 10.500V3.500M9.300 6L12 3.500L14.700 6"/>','<circle cx="12" cy="12" r="4.300"/><path d="M12 2.800v2.400M12 18.800v2.400M2.800 12h2.400M18.800 12h2.400M5.500 5.500l1.700 1.700M16.800 16.800l1.700 1.700M18.500 5.500l-1.700 1.700M7.200 16.800l-1.700 1.700"/>',UF+'<circle cx="12" cy="10.500" r="3.800"/><path d="M12 2.500v1.800M4 10.500h1.800M18.200 10.500H20M6.300 4.800l1.300 1.300M17.700 4.800l-1.300 1.300"/>',UF+'<path d="M7.500 18.500a4.500 4.500 0 0 1 9 0M4.300 13.300l1.500 1M19.700 13.300l-1.500 1M12 3.500v7M9.300 8L12 10.500L14.700 8"/>','<path d="M19 14.800A7.800 7.800 0 1 1 10.200 4.500A6.200 6.200 0 0 0 19 14.800Z"/><path d="M17.500 3.500v4M15.500 5.500h4"/>'];
const cz=d=>`<svg viewBox="0 0 24 24" class="cz" aria-hidden="true">${d}</svg>`;
const ZIL='<path d="M6.500 16.500V11a5.500 5.500 0 0 1 11 0v5.500l1.500 1.500H5zM10.300 20.500a2 2 0 0 0 3.400 0"/>';
const now=()=>new Date(Date.now()+(window.__shift||0));

function place(){
  if(st.city==='konum'&&st.loc){
    const near=Object.values(CITIES).find(c=>km(c,st.loc)<25);
    return{...st.loc,name:near?near.name:'Konumum',tz:near?near.tz:Intl.DateTimeFormat().resolvedOptions().timeZone};
  }
  return CITIES[st.city]||CITIES.bursa;
}
function km(a,b){const r=Math.PI/180,x=(b.lon-a.lon)*r*Math.cos((a.lat+b.lat)/2*r),y=(b.lat-a.lat)*r;return 6371*Math.hypot(x,y)}
const fmt=(d,tz,o)=>new Intl.DateTimeFormat('tr-TR',{timeZone:tz,...o}).format(d);
const hm=(d,tz)=>fmt(d,tz,{hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function ymd(d,tz){const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:tz,year:'numeric',month:'numeric',day:'numeric'}).formatToParts(d).map(x=>[x.type,+x.value]));return[p.year,p.month-1,p.day]}
function times(p,off,t){
  const[y,m,d]=ymd(t,p.tz);
  const x=new adhan.PrayerTimes(new adhan.Coordinates(p.lat,p.lon),new Date(y,m,d+off,12),adhan.CalculationMethod.Turkey());
  return KEYS.map(k=>x[k]);
}
function state(p,t){
  const today=times(p,0,t);let i=today.findIndex(x=>x>t),next,prev,tomorrow=false;
  let show=today;
  if(i<0){i=0;show=times(p,1,t);next=show[0];prev=today[5];tomorrow=true}
  else{next=today[i];prev=i?today[i-1]:times(p,-1,t)[5]}
  return{today,show,i,next,prev,tomorrow,night:t<today[1]||t>=today[4]};
}
function geriSay(ms){const n=Math.max(0,Math.ceil(ms/1000)),z=x=>String(x).padStart(2,'0');return`${Math.floor(n/3600)}:${z(Math.floor(n/60)%60)}:${z(n%60)}`}
// Kerahat: güneş doğduktan sonra 45, öğleden önce 10, akşamdan önce 45 dakika.
function kerahat(p,t){
  const M=6e4,w=[0,1].flatMap(d=>{const x=times(p,d,t);return[[+x[1],+x[1]+45*M],[x[2]-10*M,+x[2]],[x[4]-45*M,+x[4]]]}),on=w.find(([a,b])=>t>=a&&t<b);
  return on?{on:true,at:on[1]}:{on:false,at:w.find(([a])=>a>t)[0]};
}
let cur=null;
function sayacYaz(){if(!cur)return;const t=now(),k=cur.k;$('#nleft').textContent=geriSay(cur.next-t)+' kaldı';$('#krh').textContent=k.on?`Kerahat vakti, bitmesine ${geriSay(k.at-t)}`:`Kerahate ${geriSay(k.at-t)}`;$('#krh').classList.toggle('on',k.on);sadeSay(t,k)}
// Sade ana ekran: büyük sayaç. Son bir saatte dakika ve saniyeye döner.
const saDk=ms=>{const m=Math.max(0,Math.floor(ms/6e4)),h=Math.floor(m/60);return(h?h+' sa ':'')+m%60+' dk'};
function sadeSay(t,k){
  const n=Math.max(0,Math.floor((cur.next-t)/1000)),z=x=>String(x).padStart(2,'0'),uz=n>=3600;
  $('#b1').textContent=z(Math.floor(n/(uz?3600:60)));$('#b2').textContent=z(uz?Math.floor(n/60)%60:n%60);$('#e1').textContent=uz?'saat':'dakika';$('#e2').textContent=uz?'dakika':'saniye';
  const e=$('#yKr');e.classList.toggle('on',k.on);e.children[0].textContent=k.on?'Kerahat bitişine':'Kerahate';e.children[1].textContent=saDk(k.at-t);
}
function hijri(t,tz){
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura',{timeZone:tz,day:'numeric',month:'numeric',year:'numeric'}).formatToParts(t).map(x=>[x.type,parseInt(x.value,10)]));
  return`${p.day} ${HIJRI[p.month-1]} ${p.year}`;
}

function wmo(c,day){
  if(c===0)return[day?'gunes':'ay',day?'Güneşli':'Açık'];
  if(c===1)return[day?'parcali':'aybulut','Az bulutlu'];
  if(c===2)return[day?'parcali':'aybulut','Parçalı bulutlu'];
  if(c===3)return['bulut','Kapalı'];
  if(c===45||c===48)return['sis','Sisli'];
  if(c>=95)return['firtina','Gök gürültülü'];
  if((c>=71&&c<=77)||c===85||c===86)return['kar','Kar yağışlı'];
  if(c>=80)return['yagmur','Sağanak yağış'];
  if(c>=51&&c<=57)return['yagmur','Çiseleme'];
  return['yagmur','Yağmurlu'];
}
const WIND=['kuzeyden','kuzeydoğudan','doğudan','güneydoğudan','güneyden','güneybatıdan','batıdan','kuzeybatıdan'];
const R=x=>{const n=Math.round(x);return(Object.is(n,-0)?0:n)+'°'};
const wxKey=p=>p.lat.toFixed(2)+','+p.lon.toFixed(2);
const curWx=()=>st.wx&&st.wx.key===wxKey(place())&&Date.now()-st.wx.at<864e5?st.wx:null;
let busy='';
async function loadWx(force){
  const p=place(),key=wxKey(p),c=curWx();
  if(busy===key||(!force&&c&&Date.now()-c.at<18e5))return;
  busy=key;
  try{
    const u=`https://api.open-meteo.com/v1/forecast?latitude=${p.lat.toFixed(3)}&longitude=${p.lon.toFixed(3)}&current=temperature_2m,apparent_temperature,weather_code,is_day,cloud_cover,wind_speed_10m,wind_direction_10m&hourly=temperature_2m,precipitation_probability,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&forecast_days=7&timezone=auto&timeformat=unixtime`;
    const r=await fetch(u,{signal:AbortSignal.timeout?AbortSignal.timeout(12000):undefined});
    if(!r.ok)throw new Error(r.status);
    const d=await r.json();
    if(key===wxKey(place())){st.wx={key,at:Date.now(),d};st.err=false;store.set('wx',st.wx)}
  }catch{if(key===wxKey(place()))st.err=true}
  busy='';render();
  if(key!==wxKey(place()))loadWx();
}
function hourIdx(d,t){const s=t/1000;let i=d.hourly.time.findIndex(x=>x>s);return i<0?d.hourly.time.length-1:Math.max(0,i-1)}


// Güneşin yolu: vakitler eşit aralıklı sütunlarda, yükseklik gökteki yerine göre.
const CX=[30,90,150,210,270,330],CY=[88,62,14,35,62,88];
function curveAt(f){ // f: 0..5 sütun konumu (tek yönlü yumuşak eğri)
  const i=Math.min(4,Math.max(0,Math.floor(f))),u=f-i,m=[-20,-42,0,26,28,22];
  const h00=2*u**3-3*u*u+1,h10=u**3-2*u*u+u,h01=3*u*u-2*u**3,h11=u**3-u*u;
  return[30+60*f,h00*CY[i]+h10*m[i]+h01*CY[i+1]+h11*m[i+1]];
}
const CURVE=(()=>{let d='';for(let f=0;f<=5.001;f+=.1){const[x,y]=curveAt(Math.min(5,f));d+=(d?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)}return d})();
function drawCurve(s,t){
  const f=s.tomorrow?5:s.i===0?0:s.i-1+(t-s.prev)/(s.next-s.prev),[x,y]=curveAt(f),day=f>=1&&f<4;
  return`<svg viewBox="0 0 360 100"><defs><clipPath id="cp"><rect x="0" y="-10" width="${x.toFixed(1)}" height="120"/></clipPath><radialGradient id="gl"><stop stop-color="${day?'#FFE08A':'#DCE6FF'}" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
  <path d="M8 62H352" stroke="#ffffff52" stroke-width="1"/><path d="${CURVE}" fill="none" stroke="#ffffff5c" stroke-width="3" stroke-linecap="round"/><path d="${CURVE}" clip-path="url(#cp)" fill="none" stroke="${day?'#FFD46B':'#DCE6FF'}" stroke-width="3" stroke-linecap="round"/>
  ${CX.map((c,i)=>`<circle cx="${c}" cy="${CY[i]}" r="3.200" fill="#fff"/>`).join('')}<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="21" fill="url(#gl)"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8" fill="${day?'#FFD046':'#F1F5FF'}"/></svg>`;
}

function render(){
  const t=now(),p=place(),s=state(p,t),w=curWx();
  document.documentElement.classList.toggle('n',s.night);document.documentElement.classList.toggle('big',st.big);
  $('#city').textContent=p.name;$('#hij').textContent=hijri(t,p.tz);$('#nname').textContent=(s.tomorrow?'Yarın ':'')+(s.tomorrow?'imsak':NAMES[s.i]);
  $('#ntime').textContent=hm(s.next,p.tz);cur={next:s.next,k:kerahat(p,t)};sayacYaz();
  $('#nname').textContent=(s.tomorrow?'Yarın imsak':NAMES[s.i])+' vaktine';
  $('#yG').textContent=fmt(t,p.tz,{day:'numeric'});$('#yA').textContent=fmt(t,p.tz,{month:'long'});$('#yH').textContent=fmt(t,p.tz,{weekday:'long'});$('#yHic').textContent=hijri(t,p.tz);
  $('.vk').classList.toggle('yar',s.tomorrow);hvYaz(w);
  $('#date').textContent=fmt(+t+(s.tomorrow?864e5:0),p.tz,{day:'numeric',month:'long',weekday:'long'});
  $('#pt').textContent=(s.tomorrow?'Yarın':'Bugün')+' (yaklaşık)';
  const zc=canPush&&pf().on?pf().k:null;$('#rows').innerHTML=NAMES.map((n,i)=>`<li class="${i===s.i?'v':!s.tomorrow&&i<s.i?'past':''}" ${i===s.i?'aria-current="true"':''}>${cz(VK[i])}<span>${n}</span><b>${hm(s.show[i],p.tz)}</b>${zc?`<button class="zl" data-i="${i}" aria-pressed="${!!zc[i]}" aria-label="${n} bildirimi">${cz(ZIL+(zc[i]?'':'<path d="M4 4l16 16"/>'))}</button>`:''}</li>`).join('');
  $('#curve').innerHTML=drawCurve(s,t);
  renderWx(w,p,s,t);if(typeof drawView==='function'){if(view!=='vakit'&&view!=='zikir')drawView();else fit()}else fit();
}
// Ankara gecesi: fotoğraf alta oturur, minareler kutuların altında açık kalır.
let ayKey='';
function fotoYer(){
  if(!$('.iki').offsetHeight&&!$('.vk').offsetHeight)return;
  const W=innerWidth,H=innerHeight,alt=$('.vk').getBoundingClientRect().bottom,h=Math.max(W/.5625,Math.min(H,(H-alt-12)/.346)),f=$('#foto');
  f.style.height=h+'px';f.style.width=h*.5625+'px';f.style.left=(W-h*.5625)/2+'px';
  const k=[W,H,Math.floor(now()/36e5)].join();if(k!==ayKey){ayKey=k;gokCiz(W,H)}
}
function gokCiz(W,H){
  const c=$('#yildiz'),z=Math.min(3,devicePixelRatio||1),x=c.getContext('2d');c.width=W*z;c.height=H*z;x.scale(z,z);
  let q=7;const r=()=>(q=(q*16807)%2147483647)/2147483647;
  for(let i=0;i<95;i++){const y=H*.6*Math.pow(r(),1.25),b=r(),R=.35+.75*b*b*b;x.globalAlpha=(.22+.6*b*b)*(1-y/(H*.72));x.fillStyle=r()>.75?'#FFE9CF':'#E3ECFF';x.beginPath();x.arc(r()*W,y,R,0,7);x.fill()}
  // Ay: bugünkü gerçek evresi
  const rem=parseFloat(getComputedStyle(document.documentElement).fontSize),u=(((+now()-947182440000)/864e5/29.530588853)%1+1)%1,ph=Math.min(5.75,Math.max(.53,u*2*Math.PI)),lit=(1-Math.cos(ph))/2;
  const D=Math.round(2.9*rem*z),m=document.createElement('canvas');m.width=m.height=D;const g=m.getContext('2d'),I=g.createImageData(D,D),d=I.data;
  const hs=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)},ns=(a,b)=>{const i=Math.floor(a),j=Math.floor(b),s=t=>t*t*(3-2*t),f=s(a-i),e=s(b-j);return(hs(i,j)*(1-f)+hs(i+1,j)*f)*(1-e)+(hs(i,j+1)*(1-f)+hs(i+1,j+1)*f)*e},sx=Math.sin(ph),sz=-Math.cos(ph),ca=Math.cos(.38),sa=Math.sin(.38);
  for(let j=0;j<D;j++)for(let i=0;i<D;i++){
    const a=(i+.5)/D*2-1,b=(j+.5)/D*2-1,n=a*a+b*b;if(n>1)continue;
    const X=a*ca+b*sa,Y=b*ca-a*sa,Z=Math.sqrt(1-n),L=X*sx+Z*sz,k=Math.min(1,Math.max(0,(L+.03)*5)),mr=.6*ns(X*2.3+5,Y*2.3+9)+.3*ns(X*5+2,Y*5)+.1*ns(X*13,Y*13),al=1-.42*Math.min(1,Math.max(0,(mr-.42)*4.5)),v=al*(.8+.2*Math.max(0,L)),o=(j*D+i)*4,e=Math.min(1,(1-Math.sqrt(n))*D/2/1.1);
    d[o]=252*v;d[o+1]=243*v;d[o+2]=222*v;d[o+3]=255*e*(.035+.965*k);
  }
  g.putImageData(I,0,0);
  const bs=$('.tb').getBoundingClientRect(),app=$('#app').getBoundingClientRect(),s=2.9*rem,mx=app.right-3.1*rem,my=bs.bottom+1.9*rem;
  x.globalAlpha=1;const gl=x.createRadialGradient(mx,my,s*.4,mx,my,s*2.3);gl.addColorStop(0,`rgba(214,224,255,${.2*lit})`);gl.addColorStop(1,'rgba(214,224,255,0)');x.fillStyle=gl;x.fillRect(mx-s*3,my-s*3,s*6,s*6);x.drawImage(m,mx-s/2,my-s/2,s,s);
}
// Tek ekran: kaydırma yok. Yer artarsa güneş çizgisi de görünür. Çok alçak ekranda kaydırmaya izin var.
function fit(){
  if(typeof yEv==='function')yEv();
  fotoYer();
  const h=document.documentElement;h.classList.remove('tall','low');
  if(innerHeight<440){h.classList.add('low');return}
  const el=$('.hero');if(!el.clientHeight)return;
  const rem=parseFloat(getComputedStyle(h).fontSize),ic=[...el.children].reduce((a,x)=>a+x.offsetHeight,0);
  if(el.clientHeight-ic>7.4*rem)h.classList.add('tall');
}
addEventListener('resize',fit);
function hvYaz(w){
  const e=$('#hvOz');if(!w){e.innerHTML='<span>Hava</span>';return}
  const d=w.d,D=d.daily,c=d.current,s=x=>R(x).slice(0,-1);
  e.innerHTML=`<span>${icon(wmo(c.weather_code,c.is_day)[0])}${R(c.temperature_2m)}</span>`+[0,1].map(i=>`<span>${icon(wmo(D.weather_code[i],1)[0])}${fmt(D.time[i]*1000,d.timezone,{weekday:'short'})} ${s(D.temperature_2m_min[i])}/${s(D.temperature_2m_max[i])}</span>`).join('');
}
$('#hvOz').onclick=()=>$('#hv').showModal();$('#hv').onclick=e=>{if(e.target===$('#hv'))$('#hv').close()};
let tab=store.get('tab','saat');
function renderWx(w,p,s,t){
  const el=$('#wbody');el.classList.toggle('em',!w);
  if(!w){el.innerHTML=st.err?'<p>Hava durumu alınamadı. İnternet bağlantınızı kontrol edin.</p><button class="btn s" id="retry">Tekrar dene</button>':'<p>Hava durumu alınıyor</p>';const b=$('#retry');if(b)b.onclick=()=>{st.err=false;render();loadWx(true)};return}
  const d=w.d,c=d.current,i0=hourIdx(d,t),H=d.hourly,tz=d.timezone,D=d.daily;
  const pop=v=>v>=10?'%'+Math.round(v/10)*10:'';
  const list=[{t:+t,l:'Şimdi',i:i0,ic:wmo(c.weather_code,c.is_day)[0],v:0,x:c.temperature_2m}];
  for(let i=i0+1;i<Math.min(i0+25,H.time.length);i++)list.push({t:H.time[i]*1000,l:hm(H.time[i]*1000,tz),i});
  const end=list[list.length-1].t;
  [...s.today,...times(p,1,t)].forEach((x,k)=>{if(x>t&&x<=end)list.push({t:+x,l:NAMES[k%6],i:hourIdx(d,x),v:1})});
  list.sort((a,b)=>a.t-b.t);
  const sc=el.querySelector('.h:not(.g7)')?.scrollLeft||0,[ic,tx]=wmo(c.weather_code,c.is_day),P=H.precipitation_probability,Q=D.precipitation_probability_max;
  const hours=()=>`<div class="h ${list.some(x=>(P[x.i]??0)>=10)?'':'dry'}" tabindex="0" role="group" aria-label="Saatlik tahmin">${list.map(x=>`<div class="${x.v?'v':''}">${x.l}${icon(x.ic||wmo(H.weather_code[x.i],H.is_day[x.i])[0])}<small>${pop(P[x.i]??0)}</small><b>${R(x.x??H.temperature_2m[x.i])}</b></div>`).join('')}</div>`;
  const week=()=>`<div class="h g7 ${Q.some(x=>x>=10)?'':'dry'}" role="group" aria-label="7 günlük tahmin">${D.time.map((x,i)=>`<div class="${i?'':'v'}">${i?fmt(x*1000,tz,{weekday:'short'}):'Bugün'}${icon(wmo(D.weather_code[i],1)[0])}<small>${pop(Q[i]??0)}</small><b>${R(D.temperature_2m_max[i])}</b><i>${R(D.temperature_2m_min[i])}</i></div>`).join('')}</div>`;
  el.innerHTML=`<div class="cr">${icon(ic)}<b>${R(c.temperature_2m)}</b><span>${tx}</span><dl><dt>Hissedilen</dt><dd>${R(c.apparent_temperature)}</dd><dt>Rüzgâr</dt><dd>${Math.round(c.wind_speed_10m)} km/sa</dd></dl></div>
  <div class="tabs"><button data-t="saat" aria-pressed="${tab==='saat'}">Saatlik</button><button data-t="gun" aria-pressed="${tab==='gun'}">7 gün</button></div>
  ${tab==='gun'?week():hours()}<p class="at"><a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a>, saat ${hm(w.at,tz)}</p>`;
  if(tab!=='gun')el.querySelector('.h').scrollLeft=sc;
  el.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{tab=b.dataset.t;store.set('tab',tab);render();$(`.tabs [data-t=${tab}]`).focus({preventScroll:true})});
}

function locate(manual){
  const msg=$('#locmsg');
  if(!navigator.geolocation){if(manual)msg.textContent='Bu telefonda konum alınamıyor. Bursa ya da Ankara seçin.';return}
  if(manual)msg.textContent='Konum alınıyor';
  navigator.geolocation.getCurrentPosition(g=>{
    st.loc={lat:g.coords.latitude,lon:g.coords.longitude};store.set('loc',st.loc);
    if(manual){st.city='konum';store.set('city','konum')}
    msg.textContent='';render();loadWx();
  },e=>{
    if(!manual)return;
    msg.textContent=e.code===1?'Konum izni verilmedi. Telefonun ayarlarından izin verin ya da şehir seçin.':'Konum bulunamadı. Biraz sonra tekrar deneyin.';
    syncForm();
  },{enableHighAccuracy:false,timeout:15000,maximumAge:6e5});
}
function syncForm(){const r=document.querySelector(`input[name=city][value=${st.city}]`);if(r)r.checked=true;$('#big').checked=st.big}
let bip=null;
function installUi(){
  const el=$('#inst'),alone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  if(alone||location.protocol!=='https:'&&location.hostname!=='localhost'){el.innerHTML='';return}
  if(bip){el.innerHTML='<button class="btn s" type="button">Ana ekrana ekle</button>';el.firstChild.onclick=async()=>{bip.prompt();await bip.userChoice;bip=null;installUi()}}
  else if(/iPhone|iPad/.test(navigator.userAgent))el.textContent='Ana ekrana eklemek için Safari’de Paylaş düğmesine, sonra “Ana Ekrana Ekle”ye dokunun.';
  else el.innerHTML='';
}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();bip=e;installUi()});

$('#openSet').onclick=()=>{$('#locmsg').textContent='';syncForm();pushUi('');installUi();$('#set').showModal()};
$('#set').onclick=e=>{if(e.target===$('#set'))$('#set').close()};
document.querySelectorAll('input[name=city]').forEach(r=>r.onchange=()=>{
  if(r.value==='konum')return locate(true);
  st.city=r.value;store.set('city',st.city);syncForm();st.err=false;$('#locmsg').textContent='';render();loadWx();
});
$('#big').onchange=e=>{st.big=e.target.checked;store.set('big',st.big);render()};

// Bildirimler: telefona 60 günlük bildirim saatleri hesaplanır, sunucuya yalnız bu saatler gider.
const PUSH='https://vakit-takvimi.erolonder0641.workers.dev';
const pf=()=>({on:false,k:[1,0,1,1,1,1],pre:0,...store.get('push',{})});
const api=(p,b)=>fetch(PUSH+p,b?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}:{cache:'no-store'}).then(async r=>{const j=await r.json();if(!r.ok)throw new Error(j.error||r.status);return j});
const canPush='serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window;
const subKeys=s=>{const j=s.toJSON();return{endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth}};
function jobs(){
  const c=pf(),p=place(),t=now(),out=[];let end=0;
  for(let d=0;d<60;d++)times(p,d,t).forEach((x,k)=>{
    const m=Math.round(x/6e4),h=hm(x,p.tz);end=Math.max(end,m);
    if(!c.k[k])return;
    if(m*6e4>t)out.push([m,k,0,h]);
    if(c.pre&&(m-c.pre)*6e4>t)out.push([m-c.pre,k,c.pre,h]);
  });
  return{place:p.name,until:end,jobs:out};
}
let syncing=Promise.resolve();
function sync(force){return syncing=syncing.catch(()=>{}).then(async()=>{
  const c=pf();if(!c.on||!canPush)return;
  const p=place(),sig=JSON.stringify([c.k,c.pre,p.name,p.lat.toFixed(2),p.lon.toFixed(2)]),o=store.get('sent',{});
  if(!force&&o.sig===sig&&Date.now()-o.at<72e6)return;
  const s=await(await navigator.serviceWorker.ready).pushManager.getSubscription();
  if(!s||Notification.permission!=='granted'){store.set('push',{...c,on:false});pushUi('Bildirimler kapanmış. Yeniden açın.');return}
  await api('/sub',{...subKeys(s),...jobs()});store.set('sent',{sig,at:Date.now()});
})}
async function pushOn(){
  const b=$('#pon');b.disabled=true;pushUi('Açılıyor');
  try{
    if(await Notification.requestPermission()!=='granted'){pushUi('Bildirim izni verilmedi. Telefonun ayarlarından bu uygulamaya izin verin.');return}
    const{key}=await api('/key'),reg=await navigator.serviceWorker.ready;
    const raw=Uint8Array.from(atob(key.replace(/-/g,'+').replace(/_/g,'/')),x=>x.charCodeAt(0));
    const old=await reg.pushManager.getSubscription();
    if(old&&store.get('key','')!==key)await old.unsubscribe();
    const s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:raw});store.set('key',key);
    await api('/sub',{...subKeys(s),...jobs()});store.set('push',{...pf(),on:true});store.set('sent',{});
    pushUi('Bildirimler açıldı.');sync(true).catch(()=>{});
  }catch{pushUi('Bildirimler açılamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.')}
  finally{b.disabled=false}
}
async function pushOff(){
  store.set('push',{...pf(),on:false});store.set('sent',{});
  try{const s=await(await navigator.serviceWorker.ready).pushManager.getSubscription();if(s){await api('/del',subKeys(s)).catch(()=>{});await s.unsubscribe()}}catch{}
  pushUi('Bildirimler kapatıldı.');
}
async function pushTest(){
  const b=$('#ptest');b.disabled=true;
  try{const s=await(await navigator.serviceWorker.ready).pushManager.getSubscription();await api('/test',subKeys(s));pushUi('Deneme gönderildi. Birazdan gelmesi gerekir.')}
  catch(e){pushUi(e.message==='bekleyin'?'Biraz bekleyip tekrar deneyin.':'Deneme gönderilemedi. Bildirimleri kapatıp yeniden açın.')}
  setTimeout(()=>b.disabled=false,10000);
}
function pushUi(msg){
  const el=$('#push');if(!PUSH||window.PREVIEW){el.hidden=true;return}
  el.hidden=false;const c=pf();
  if(msg!==undefined)$('#pmsg').textContent=msg;
  if(!canPush){$('#pon').hidden=true;$('#popt').hidden=true;$('#pmsg').textContent=/iPhone|iPad/.test(navigator.userAgent)?'iPhone’da bildirim için önce uygulamayı ana ekrana ekleyin, sonra oradaki simgeden açın.':'Bu tarayıcı bildirim göndermeye izin vermiyor.';return}
  $('#pon').hidden=c.on;$('#popt').hidden=!c.on;$('#pre').value=c.pre;
  $('#pk').innerHTML=NAMES.map((n,i)=>`<label><input type="checkbox" value="${i}" ${c.k[i]?'checked':''}><span>${n}</span></label>`).join('');
}
const pushSave=o=>{store.set('push',{...pf(),...o});sync().then(()=>{$('#pmsg').textContent='Kaydedildi.'},()=>{$('#pmsg').textContent='Kaydedilemedi. İnternet gelince kendiliğinden gönderilir.'})};
$('#rows').onclick=e=>{const b=e.target.closest('.zl');if(!b)return;const k=pf().k,i=+b.dataset.i;k[i]=k[i]?0:1;pushSave({k});render();$(`.zl[data-i="${i}"]`)?.focus({preventScroll:true})};
$('#set').addEventListener('close',()=>render());
$('#pon').onclick=pushOn;$('#poff').onclick=pushOff;$('#ptest').onclick=pushTest;
$('#pk').onchange=e=>{const k=pf().k;k[+e.target.value]=e.target.checked?1:0;pushSave({k})};
$('#pre').onchange=e=>pushSave({pre:+e.target.value});

let last='';
const tick=()=>{const m=Math.floor(now()/6e4);if(!document.hidden)sayacYaz();if(m!==last){last=m;render();loadWx();sync().catch(()=>{})}};
setInterval(tick,1000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){last='';tick();if(st.city==='konum')locate(false)}});
addEventListener('online',()=>loadWx(true));
render();loadWx();if(st.city==='konum')locate(false);
if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol)&&!window.PREVIEW)navigator.serviceWorker.register('sw.js');
