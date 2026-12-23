'use strict';
const $=s=>document.querySelector(s);
const CITIES={bursa:{name:'Bursa',lat:40.19,lon:29.10,tz:'Europe/Istanbul'},ankara:{name:'Ankara',lat:39.99,lon:32.86,tz:'Europe/Istanbul'}};
const KEYS=['fajr','sunrise','dhuhr','asr','maghrib','isha'];
const NAMES=['İmsak','Güneş','Öğle','İkindi','Akşam','Yatsı'];
const AT=['İmsakta','Sabah','Öğlen','İkindide','Akşam','Yatsıda'];
const HIJRI=['Muharrem','Safer','Rebiülevvel','Rebiülahir','Cemaziyelevvel','Cemaziyelahir','Recep','Şaban','Ramazan','Şevval','Zilkade','Zilhicce'];
const store={get(k,d){try{const v=localStorage.getItem('vt.'+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem('vt.'+k,JSON.stringify(v))}catch{}}};
const st={city:store.get('city','bursa'),loc:store.get('loc',null),big:store.get('big',false),wx:store.get('wx',null),err:false};
const asset=n=>(window.ASSETS||{})[n]||`as/${n}.webp`;
const icon=(n,z)=>`<img class="ic" src="${asset(n)}" alt="" style="width:${z/16}rem;height:${z/16}rem">`;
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
  if(i<0){i=0;next=times(p,1,t)[0];prev=today[5];tomorrow=true}
  else{next=today[i];prev=i?today[i-1]:times(p,-1,t)[5]}
  return{today,i,next,prev,tomorrow,night:t<today[1]||t>=today[4]};
}
function left(ms){const n=Math.max(1,Math.ceil(ms/6e4)),h=Math.floor(n/60),m=n%60;return[h?h+' saat':'',m?m+' dakika':''].filter(Boolean).join(' ')+' kaldı'}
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
    const u=`https://api.open-meteo.com/v1/forecast?latitude=${p.lat.toFixed(3)}&longitude=${p.lon.toFixed(3)}&current=temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m,wind_direction_10m&hourly=temperature_2m,precipitation_probability,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&forecast_days=7&timezone=auto&timeformat=unixtime`;
    const r=await fetch(u,{signal:AbortSignal.timeout?AbortSignal.timeout(12000):undefined});
    if(!r.ok)throw new Error(r.status);
    const d=await r.json();
    if(key===wxKey(place())){st.wx={key,at:Date.now(),d};st.err=false;store.set('wx',st.wx)}
  }catch{if(key===wxKey(place()))st.err=true}
  busy='';render();
  if(key!==wxKey(place()))loadWx();
}
function hourIdx(d,t){const s=t/1000;let i=d.hourly.time.findIndex(x=>x>s);return i<0?d.hourly.time.length-1:Math.max(0,i-1)}

function render(){
  const t=now(),p=place(),s=state(p,t),w=curWx();
  document.documentElement.classList.toggle('n',s.night);document.documentElement.classList.toggle('big',st.big);
  $('meta[name=theme-color]').content=s.night?'#050a14':'#7f9496';
  $('#city').textContent=$('#city2').textContent=p.name;
  document.documentElement.classList.toggle('long',p.name.length>6);
  $('#day').textContent=fmt(t,p.tz,{day:'numeric'});$('#month').textContent=fmt(t,p.tz,{month:'long'});
  $('#wday').textContent=fmt(t,p.tz,{weekday:'long'});$('#hijri').textContent=hijri(t,p.tz);
  const pc=Math.min(100,Math.max(0,(t-s.prev)/(s.next-s.prev)*100));
  $('#rows').innerHTML=NAMES.map((n,i)=>i===s.i
    ?`<div class="nx"><div class="sb"><span>${n}</span><b>${hm(s.next,p.tz)}</b></div><div class="pr" aria-hidden="true"><i style="width:${pc.toFixed(1)}%"></i></div><p>${s.tomorrow?'Yarın, ':''}${left(s.next-t)}</p></div>`
    :`<div class="r ${s.tomorrow||i<s.i?'past':''} ${i===5||i+1===s.i?'nb':''}"><span>${n}</span><b>${hm(s.today[i],p.tz)}</b></div>`).join('');
  if(w){
    const c=w.d.current,[ic,tx]=wmo(c.weather_code,c.is_day),h=hourIdx(w.d,s.next),sn=wmo(w.d.hourly.weather_code[h],1)[0]==='kar';
    $('#wcard').innerHTML=`${icon(ic,66)}<b>${R(c.temperature_2m)}</b><span>${tx}<br>${AT[s.i]} ${sn?'kar':'yağmur'} %${w.d.hourly.precipitation_probability[h]??0}</span>`;
  }else $('#wcard').innerHTML=st.err?`${icon('bulut',60)}<span>Hava durumu alınamadı.<br>Tekrar denemek için dokunun.</span>`:`${icon('bulut',60)}<span>Hava durumu alınıyor</span>`;
  renderWx(w,p,s,t);
}
function renderWx(w,p,s,t){
  const el=$('#wbody');if($('#wx').hidden)return;
  if(!w){el.innerHTML=`<div class="c pap em">${st.err?'Hava durumu alınamadı. İnternet bağlantınızı kontrol edin.<button class="btn s" id="retry">Tekrar dene</button>':'Hava durumu alınıyor'}</div>`;const b=$('#retry');if(b)b.onclick=()=>{st.err=false;render();loadWx(true)};return}
  const d=w.d,c=d.current,[ic,tx]=wmo(c.weather_code,c.is_day),i0=hourIdx(d,t),H=d.hourly,tz=d.timezone;
  const item=(l,i,v)=>`<div class="${v?'v':''}">${l}${icon(wmo(H.weather_code[i],H.is_day[i])[0],46)}<b>${R(H.temperature_2m[i])}</b><small>%${H.precipitation_probability[i]??0}</small></div>`;
  const list=[{t:+t,l:'Şimdi',i:i0}];
  for(let i=i0+1;i<Math.min(i0+25,H.time.length);i++)list.push({t:H.time[i]*1000,l:hm(H.time[i]*1000,tz),i});
  const end=list[list.length-1].t;
  [...s.today,...times(p,1,t)].forEach((x,k)=>{if(x>t&&x<=end&&k%6!==1)list.push({t:+x,l:NAMES[k%6],i:hourIdx(d,x),v:1})});
  list.sort((a,b)=>a.t-b.t);
  const D=d.daily,sc=el.querySelector('.h')?.scrollLeft||0;
  el.innerHTML=`<div class="cl"><div class="m2">${icon(ic,86)}<b>${R(c.temperature_2m)}</b><p>${tx}<span>Hissedilen ${R(c.apparent_temperature)}</span></p></div>
  <div class="x"><div>Rüzgâr<b>${Math.round(c.wind_speed_10m)} km/sa</b>${WIND[Math.round(c.wind_direction_10m/45)%8]}</div><div>Yağış ihtimali<b>%${H.precipitation_probability[i0]??0}</b>bu saatte</div></div></div>
  <div class="c pap"><div class="h" tabindex="0" role="group" aria-label="Saatlik tahmin">${list.map(x=>item(x.l,x.i,x.v)).join('')}</div></div>
  <div class="c pap q">${D.time.map((x,i)=>`<div class="k"><span class="a">${i?fmt(x*1000,tz,{weekday:'long'}):'Bugün'}</span>${icon(wmo(D.weather_code[i],1)[0],43)}<span class="y">%${D.precipitation_probability_max[i]??0}</span><span class="t"><i>${R(D.temperature_2m_min[i])}</i><u>${R(D.temperature_2m_max[i])}</u></span></div>`).join('')}</div>
  <p class="at pap">Saat ${hm(w.at,tz)} verisi. Kaynak: <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a></p>`;
  el.querySelector('.h').scrollLeft=sc;
}
function route(){const x=location.hash==='#hava';$('#home').hidden=x;$('#wx').hidden=!x;scrollTo(0,0);render()}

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

document.querySelectorAll('[data-as]').forEach(i=>{i.alt='';i.src=asset(i.dataset.as)});
$('#openSet').onclick=()=>{$('#locmsg').textContent='';syncForm();installUi();$('#set').showModal()};
$('#set').onclick=e=>{if(e.target===$('#set'))$('#set').close()};
$('#wcard').onclick=()=>{if(!curWx()&&st.err){st.err=false;render();loadWx(true)}else{location.hash='hava';window.__in=true}};
$('#back').onclick=()=>{if(window.__in)history.back();else location.hash=''};
document.querySelectorAll('input[name=city]').forEach(r=>r.onchange=()=>{
  if(r.value==='konum')return locate(true);
  st.city=r.value;store.set('city',st.city);st.err=false;$('#locmsg').textContent='';render();loadWx();
});
$('#big').onchange=e=>{st.big=e.target.checked;store.set('big',st.big);render()};
addEventListener('hashchange',route);
let last='';
const tick=()=>{const m=Math.floor(now()/6e4);if(m!==last){last=m;render();loadWx()}};
setInterval(tick,1000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){last='';tick();if(st.city==='konum')locate(false)}});
addEventListener('online',()=>loadWx(true));
route();loadWx();if(st.city==='konum')locate(false);
if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol)&&!window.ASSETS)navigator.serviceWorker.register('sw.js');
