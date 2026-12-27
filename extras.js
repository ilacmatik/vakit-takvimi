'use strict';
// Kerahat, imsakiye, dini günler, tesbih, zikirmatik, kıble ve kaza.
const VIEWS=['vakit','takvim','zikir','kible','kaza'];
let view='vakit';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const num=n=>Number(n).toLocaleString('tr-TR');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);

// ---------- Metin/sayı soran ve onay isteyen küçük pencere
function ask({title,text='',value=null,type='text',ok='Tamam',max=40}){
  return new Promise(res=>{
    const d=$('#ask'),inp=$('#askIn');
    $('#askT').textContent=title;$('#askP').textContent=text;$('#askP').hidden=!text;$('#askOk').textContent=ok;
    inp.hidden=value===null;inp.maxLength=max;inp.inputMode=type==='number'?'numeric':'text';inp.value=value??'';inp.setAttribute('aria-label',title);
    d.returnValue='';d.onclose=()=>res(d.returnValue==='ok'?(value===null?true:inp.value.trim()):null);
    d.showModal();if(value!==null){inp.focus();inp.select()}
  });
}

// ---------- Sekmeler
function go(v){
  if(!VIEWS.includes(v))v='vakit';
  if(view==='kible'&&v!=='kible')compassOff();
  view=v;document.documentElement.classList.toggle('ev',v==='vakit');VIEWS.forEach(x=>{$('#v-'+x).hidden=x!==v});
  document.querySelectorAll('#nav button').forEach(b=>b.dataset.v===v?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  drawView();
}
function drawView(){({takvim:drawTakvim,zikir:drawZikir,kible:drawKible,kaza:drawKaza}[view]||fit)()}
document.querySelectorAll('#nav button').forEach(b=>b.onclick=()=>{go(b.dataset.v);if(view==='kible'&&!pus.on)compassOn()});
const seg=(el,items,cur,cb)=>{el.innerHTML=items.map(([k,l])=>`<button data-k="${k}" aria-pressed="${k===cur}">${l}</button>`).join('');el.querySelectorAll('button').forEach(b=>b.onclick=()=>cb(b.dataset.k))};

// ---------- Takvim: imsakiye ve dini günler
const RAMAZAN={from:[2027,1,8],days:29,hicri:1448};
const DINI=[['2027-01-04','Miraç Kandili',1],['2027-01-09','Şaban ayının başlangıcı'],['2027-01-22','Berat Kandili',1],['2027-02-08','Ramazan başlangıcı'],['2027-03-05','Kadir Gecesi',1],['2027-03-08','Ramazan Bayramı arefesi'],['2027-03-09','Ramazan Bayramı 1. gün'],['2027-03-10','Ramazan Bayramı 2. gün'],['2027-03-11','Ramazan Bayramı 3. gün'],['2027-05-15','Kurban Bayramı arefesi'],['2027-05-16','Kurban Bayramı 1. gün'],['2027-05-17','Kurban Bayramı 2. gün'],['2027-05-18','Kurban Bayramı 3. gün'],['2027-05-19','Kurban Bayramı 4. gün'],['2027-06-06','Hicri yılbaşı'],['2027-06-15','Aşure Günü'],['2027-08-13','Mevlid Kandili',1],['2027-11-29','Üç ayların başlangıcı'],['2027-12-02','Regaip Kandili',1],['2027-12-24','Miraç Kandili',1]];
let tk=store.get('tk','ims'),ay=null;
const dayNo=(y,m,d)=>Math.round(Date.UTC(y,m,d)/864e5);
function drawTakvim(){
  seg($('#tkSeg'),[['ims','İmsakiye'],['dini','Dini günler']],tk,k=>{tk=k;store.set('tk',k);drawTakvim()});
  $('#ims').hidden=tk!=='ims';$('#dini').hidden=tk==='ims';
  const p=place(),t=now(),[Y,Mo,Da]=ymd(t,p.tz),today=dayNo(Y,Mo,Da);
  if(tk==='dini'){
    const L=DINI.map(([d,n,g])=>{const[y,m,x]=d.split('-').map(Number);return{y,m:m-1,x,n,g,left:dayNo(y,m-1,x)-today}}).filter(e=>e.left>=0);
    let g='';$('#diniL').innerHTML=L.length?L.map((e,i)=>{const dt=new Date(Date.UTC(e.y,e.m,e.x,12)),a=fmt(dt,'UTC',{month:'long',year:'numeric'}),b=a===g?'':`<li class="ayl">${a}</li>`;g=a;return b+`<li class="${i?'':'v'}"><i>${e.x}</i><div><b>${e.n}</b><span>${fmt(dt,'UTC',{weekday:'long'})}${e.g?' akşamı':''}, ${hijri(dt,'UTC').replace(/ \d+$/,'')}</span></div><em>${e.left?num(e.left)+' gün':'Bugün'}</em></li>`}).join(''):'<li><div><b>Yeni yılın listesi henüz eklenmedi</b></div></li>';
    return;
  }
  ay??=[Y,Mo];
  const ram=ay==='ram',[y,m]=ram?[RAMAZAN.from[0],RAMAZAN.from[1]]:ay,first=ram?dayNo(...RAMAZAN.from):dayNo(y,m,1),n=ram?RAMAZAN.days:new Date(Date.UTC(y,m+1,0)).getUTCDate();
  $('#ayAd').textContent=ram?`Ramazan ${RAMAZAN.hicri}`:fmt(new Date(Date.UTC(y,m,15)),'UTC',{month:'long',year:'numeric'});
  $('#ayRam').hidden=today>dayNo(...RAMAZAN.from)+RAMAZAN.days-1;$('#ayRam').setAttribute('aria-pressed',ram);
  $('#ayYer').textContent=`${p.name}, yaklaşık vakitler`;
  let h='';
  for(let i=0;i<n;i++){
    const dn=first+i,dt=new Date(dn*864e5+432e5),x=times(p,dn-today,t),bu=dn===today,sr=bu?x.findIndex(q=>q>t):-1;
    h+=`<li class="${bu?'v':dn<today?'past':''}"${bu?' aria-current="date"':''}><div class="gb"><b>${fmt(dt,'UTC',{day:'numeric',month:'long'})}, ${fmt(dt,'UTC',{weekday:'long'})}</b><span>${bu?'<em>Bugün</em>':''}${hijri(dt,'UTC')}</span></div><dl>${x.map((q,j)=>`<div class="${j===sr?'s':''}"><dt>${ram&&j===4?'İftar':NAMES[j]}</dt><dd>${hm(q,p.tz)}</dd></div>`).join('')}</dl></li>`;
  }
  const box=$('#imsBox'),key=JSON.stringify(ay)+p.name;$('#imsT').innerHTML=h;
  if(box.dataset.k!==key){box.dataset.k=key;const v=box.querySelector('li.v');box.scrollTop=v?v.offsetTop-box.firstElementChild.offsetTop:0}
}
const ayGit=d=>{const[Y,Mo]=ymd(now(),place().tz),b=ay==='ram'?[RAMAZAN.from[0],RAMAZAN.from[1]]:ay??[Y,Mo],x=new Date(Date.UTC(b[0],b[1]+d,1));ay=[x.getUTCFullYear(),x.getUTCMonth()];drawTakvim()};
$('#ayGeri').onclick=()=>ayGit(-1);$('#ayIleri').onclick=()=>ayGit(1);
$('#ayRam').onclick=()=>{ay=ay==='ram'?null:'ram';drawTakvim()};

// ---------- Tesbih ve zikirmatik
const SOZ=['Sübhanallah','Elhamdülillah','Allahuekber'];
const zs=(()=>{const d=store.get('zikir',null);return d&&Array.isArray(d.list)&&d.list.length?d:{tab:'tesbih',tes:0,cur:'a',list:[{id:'a',name:'Zikrim',n:0}]}})();
let zAc=false; // zikirmatikte liste mi sayaç mı açık
let geri=null; // sıfırlamayı geri almak için
const zSave=()=>store.set('zikir',zs);
const curZ=()=>zs.list.find(x=>x.id===zs.cur)||zs.list[0];
$('#boncuk').innerHTML=Array.from({length:33},(_,i)=>{const a=(i/33)*2*Math.PI-Math.PI/2+Math.PI/33;return`<circle cx="${(150+134*Math.cos(a)).toFixed(1)}" cy="${(150+134*Math.sin(a)).toFixed(1)}" r="10.500"/>`}).join('');
const beads=[...$('#boncuk').children];
function drawZikir(){
  seg($('#zkSeg'),[['tesbih','Tesbih'],['zikir','Zikirmatik']],zs.tab,k=>{zs.tab=k;zAc=false;geri=null;zSave();drawZikir()});
  const tes=zs.tab==='tesbih',n=tes?zs.tes:curZ().n;
  const liste=!tes&&!zAc;$('#zListe').hidden=!liste;$('#sayac').hidden=$('#zDug').hidden=liste;$('#boncuk').style.display=tes?'':'none';$('#zAdlar').hidden=tes||liste;
  if(liste){$('#titre').hidden=true;$('#zL').innerHTML=zs.list.map(x=>`<li><button data-id="${x.id}"><span>${esc(x.name)}</span><b>${num(x.n)}</b><i aria-hidden="true">›</i></button></li>`).join('');return}
  $('#sayac').classList.toggle('duz',!tes);
  if(tes){
    const r=n%99,tur=Math.floor(n/99),dolu=n&&n%33===0?33:n%33,bitti=n>0&&r===0;
    beads.forEach((b,i)=>b.classList.toggle('on',i<dolu));
    $('#zUst').textContent=bitti?'99 tamamlandı':SOZ[Math.floor(((n?n-1:0)%99)/33)];
    $('#zSay').innerHTML=`${dolu}<small>/33</small>`;$('#hal').style.strokeDashoffset=(100-dolu/33*100).toFixed(2);$('#zAlt').textContent=`Toplam ${num(n)}${tur?`, ${num(tur)} tur`:''}`;
    $('#sayac').setAttribute('aria-label',`Tesbih, ${SOZ[Math.floor(((n?n-1:0)%99)/33)]}, ${dolu}, toplam ${n}. Çekmek için dokunun`);
  }else{
    const c=curZ();
    
    $('#zUst').textContent=c.name;$('#zSay').textContent=num(n);$('#zAlt').textContent='Dokundukça sayar';
    $('#sayac').setAttribute('aria-label',`${c.name}, ${n}. Çekmek için dokunun`);
  }
  {const u=tes?2:num(n).length;$('#zSay').classList.toggle('uzun',u>4);$('#zSay').classList.toggle('cok',u>6)}
  $('#zDuz').hidden=$('#zSil').hidden=tes;$('#zSil').disabled=zs.list.length<2;$('#zBir').disabled=!n;$('#zSifir').textContent=geri?'Geri al':'Sıfırla';$('#zSifir').disabled=!n&&!geri;
  // iPhone titreşimi yalnız gerçek bir dokunuş anahtara denk gelince verir: 33. dokunuştan önce anahtar öne gelir.
  $('#titre').hidden=!(tes&&!navigator.vibrate&&n%33===32);
}
const setN=n=>{if(zs.tab==='tesbih')zs.tes=n;else curZ().n=n;zSave();drawZikir()};
function cek(){
  if(zs.tab!=='tesbih'&&!zAc)return;geri=null;const tes=zs.tab==='tesbih',n=(tes?zs.tes:curZ().n)+1;setN(n);
  if(tes&&n%33===0){navigator.vibrate?.(n%99===0?[70,90,70]:70);const s=$('#sayac');s.classList.remove('vur');void s.offsetWidth;s.classList.add('vur')}
}
$('#sayac').addEventListener('click',e=>{if(e.target.id!=='titreIn')cek()});
$('#sayac').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();cek()}});
$('#zBir').onclick=()=>{geri=null;setN(Math.max(0,(zs.tab==='tesbih'?zs.tes:curZ().n)-1))};
$('#zSifir').onclick=()=>{if(geri!==null){const g=geri;geri=null;setN(g)}else{const n=zs.tab==='tesbih'?zs.tes:curZ().n;geri=n;setN(0)}};
$('#zL').onclick=e=>{const b=e.target.closest('button');if(!b)return;zs.cur=b.dataset.id;zAc=true;geri=null;zSave();drawZikir()};
$('#zYeni').onclick=async()=>{const v=await ask({title:'Yeni zikir',text:'Başlığını istediğiniz gibi yazın.',value:'',ok:'Ekle'});if(v){const id=uid();zs.list.push({id,name:v,n:0});zs.cur=id;zAc=true;geri=null;zSave();drawZikir()}};
$('#zAdlar').onclick=()=>{zAc=false;geri=null;drawZikir()};
$('#zDuz').onclick=async()=>{const c=curZ(),v=await ask({title:'Başlığı değiştir',value:c.name,ok:'Kaydet'});if(v){c.name=v;zSave();drawZikir()}};
$('#zSil').onclick=async()=>{const c=curZ();if(zs.list.length>1&&await ask({title:`“${c.name}” silinsin mi?`,text:`${num(c.n)} sayısı da silinir.`,ok:'Sil'})){zs.list=zs.list.filter(x=>x!==c);zs.cur=zs.list[0].id;zAc=false;geri=null;zSave();drawZikir()}};

// ---------- Kaza
const KZ=[['sabah','Sabah'],['ogle','Öğle'],['ikindi','İkindi'],['aksam','Akşam'],['yatsi','Yatsı'],['vitir','Vitir'],['oruc','Oruç']];
const kz=store.get('kaza',{});let kzGeri=null;
const kv=k=>kz[k]??(kz[k]={n:0,d:0});
const kzSave=()=>{store.set('kaza',kz);drawKaza()};
const kzSakla=()=>{kzGeri=JSON.stringify(kz)};
function drawKaza(){
  const top=KZ.slice(0,6).reduce((a,[k])=>a+kv(k).n,0),done=KZ.slice(0,6).reduce((a,[k])=>a+kv(k).d,0);
  $('#kzOz').textContent=top||done?`Kalan ${num(top)} namaz${done?`, kılınan ${num(done)}`:''}`:'Artı borç ekler, eksi kıldıkça düşer';
  $('#kzL').innerHTML=KZ.map(([k,n])=>{const x=kv(k),o=k==='oruc';return`<li>${cz(VK[{sabah:0,ogle:2,ikindi:3,aksam:4,yatsi:5,vitir:5,oruc:1}[k]])}<span>${n}<small>${x.t?fmt(x.t,Intl.DateTimeFormat().resolvedOptions().timeZone,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}):'Kayıt yok'}</small></span><button class="sy" data-k="${k}" data-a="yaz" aria-label="${n}, ${x.n} kaza. Sayıyı yazmak için dokunun">${num(x.n)}</button><div class="ad"><button data-k="${k}" data-a="kil" ${x.n?'':'disabled'} aria-label="${n} kazası ${o?'tutuldu':'kılındı'}, bir düş">−</button><button data-k="${k}" data-a="art" aria-label="${n} kazası ekle">+</button></div></li>`}).join('');
  $('#kzGeri').disabled=!kzGeri;
}
$('#kzL').onclick=async e=>{
  const b=e.target.closest('button');if(!b)return;const k=b.dataset.k,x=kv(k),ad=KZ.find(q=>q[0]===k)[1];
  if(b.dataset.a==='yaz'){const v=await ask({title:ad+' kazası',text:'Kalan borç sayısını yazın.',value:String(x.n),type:'number',ok:'Kaydet',max:6});if(v===null||!/^\d+$/.test(v))return;kzSakla();x.n=+v;x.t=Date.now()}
  else if(b.dataset.a==='art'){kzSakla();x.n++;x.t=Date.now()}
  else{kzSakla();x.n--;x.d++;x.t=Date.now()}
  kzSave();document.querySelector(`#kzL [data-k=${k}][data-a=${b.dataset.a}]`)?.focus({preventScroll:true});
};
$('#kzTop').onclick=async()=>{const v=await ask({title:'Gün olarak ekle',text:'Kaç günlük namaz borcu eklensin? Beş vakit ve vitire bu kadar eklenir. 1 yıl 365 gündür.',value:'',type:'number',ok:'Ekle',max:5});if(v&&/^\d+$/.test(v)&&+v){kzSakla();KZ.slice(0,6).forEach(([k])=>{kv(k).n+=+v;kv(k).t=Date.now()});kzSave()}};
$('#kzGeri').onclick=()=>{if(kzGeri){const o=JSON.parse(kzGeri);kzGeri=null;Object.keys(kz).forEach(k=>delete kz[k]);Object.assign(kz,o);kzSave()}};

// ---------- Kıble pusulası
const KABE={lat:21.42251,lon:39.82617},rd=Math.PI/180;
function kibleAci(p){const a=p.lat*rd,b=KABE.lat*rd,d=(KABE.lon-p.lon)*rd;return(Math.atan2(Math.sin(d),Math.cos(a)*Math.tan(b)-Math.sin(a)*Math.cos(d))/rd+360)%360}
function mekke(p){const a=p.lat*rd,b=KABE.lat*rd;return 6371*Math.acos(Math.sin(a)*Math.sin(b)+Math.cos(a)*Math.cos(b)*Math.cos((KABE.lon-p.lon)*rd))}
// Manyetik sapma (WMM 2025, 2027 ortası): 34-56 kuzey, 8 batı-48 doğu arasında en çok 0,2 derece hata.
function sapma(p){if(p.lat<34||p.lat>56||p.lon<-8||p.lon>48)return 0;const x=(p.lon-30)/10,y=(p.lat-40)/10;return 6.006+1.826*y+.501*y*y+.056*y**3+.681*x+.688*x*y+.29*x*y*y-.254*x*x+.037*x*x*y+.002*x**3}
let pus={on:false,h:null,rot:0,gor:0,hit:false,to:0,raf:0};
const OK={sol:'M205 253H186M193 245.500L185.500 253L193 260.500',sag:'M185 253H204M197 245.500L204.500 253L197 260.500',tam:'M185.500 253.500L192 260L205 246.500',yok:''};
function kbCiz(r){
  const q=kibleAci(place()),n=(d,R)=>{const a=(d+r)*rd;return[195+R*Math.sin(a),253-R*Math.cos(a)]};
  $('#kbKad').setAttribute('transform',`rotate(${r.toFixed(2)} 195 253)`);$('#kbCiz').setAttribute('transform',`rotate(${q.toFixed(2)} 195 253)`);
  document.querySelectorAll('#kbHarf text').forEach(e=>{const[x,y]=n(+e.dataset.d,148);e.setAttribute('x',x.toFixed(1));e.setAttribute('y',(y+(e.classList.contains('kh')?6.5:4.5)).toFixed(1))});
  $('#kbUc').setAttribute('transform',`rotate(${(q+r).toFixed(2)} 195 253)`);$('#kbKabe').setAttribute('transform',`translate(${n(q,88).map(x=>x.toFixed(1)).join(' ')})`);
}
function kbDon(){ // kadranı yumuşak döndürür
  pus.raf=0;const f=pus.rot-pus.gor;pus.gor=matchMedia('(prefers-reduced-motion:reduce)').matches||Math.abs(f)<.1?pus.rot:pus.gor+f*.22;kbCiz(pus.gor);
  if(pus.gor!==pus.rot)pus.raf=requestAnimationFrame(kbDon);
}
function kbDurum(k,y){if($('#kbYon').textContent!==y)$('#kbYon').textContent=y;$('#kbYaz').textContent=y;$('#kbOk').setAttribute('d',OK[k])}
function drawKible(){
  const p=place();$('#kbAci').innerHTML=`Kıble açısı: ${Math.round(kibleAci(p))}°<br>Uzaklık: ${mekke(p).toLocaleString('tr-TR',{minimumFractionDigits:1,maximumFractionDigits:1})} km`;
  kbCiz(pus.gor);
  if(pus.h===null){kbDurum('yok',pus.on?'Bekleniyor':'Kapalı');$('#kbDer').textContent='';$('#kbNot').textContent=pus.on?'':'Pusula için hareket sensörü izni gerekir.'}
  $('#kbBas').hidden=pus.on;$('#kbDer').hidden=!pus.on;$('#v-kible').classList.toggle('hit',pus.hit);
}
function yon(h,acc){
  const p=place(),head=(h+sapma(p)+360)%360,q=kibleAci(p),ilk=pus.h===null;pus.h=head;
  let r=-head;r+=360*Math.round((pus.rot-r)/360);pus.rot=r;if(ilk)pus.gor=r;if(!pus.raf)pus.raf=requestAnimationFrame(kbDon);
  const f=((q-head+540)%360)-180,hit=Math.abs(f)<=(pus.hit?5:3);
  if(hit&&!pus.hit)navigator.vibrate?.(60);pus.hit=hit;$('#v-kible').classList.toggle('hit',hit);
  kbDurum(hit?'tam':f>0?'sag':'sol',hit?'Kıble':f>0?'Sağa dön':'Sola dön');$('#kbDer').textContent=Math.round(head)%360+'°';
  $('#kbNot').textContent=acc!==null&&(acc<0||acc>20)?'Pusula şaşırmış olabilir. Telefonu havada 8 çizerek çevirin.':'';
}
function sensor(e){
  if(typeof e.webkitCompassHeading==='number'){if(e.webkitCompassHeading>=0)yon(e.webkitCompassHeading,e.webkitCompassAccuracy??null);return}
  if(!e.absolute||e.alpha===null)return;
  // Telefonun üst kenarının yatay düzlemdeki yönü.
  const a=e.alpha*rd,b=e.beta*rd,x=-Math.sin(a)*Math.cos(b),y=Math.cos(a)*Math.cos(b);
  yon((Math.atan2(x,y)/rd+360)%360,null);
}
async function compassOn(){
  try{if(typeof DeviceOrientationEvent==='undefined')throw 0;if(DeviceOrientationEvent.requestPermission&&await DeviceOrientationEvent.requestPermission()!=='granted'){$('#kbNot').textContent='İzin verilmedi. Uygulamayı kapatıp yeniden açın ve tekrar deneyin.';return}}
  catch{$('#kbNot').textContent='Bu telefonda pusula kullanılamıyor. Açıyı başka bir pusulada kullanabilirsiniz.';return}
  pus.on=true;pus.h=null;addEventListener('deviceorientation',sensor);addEventListener('deviceorientationabsolute',sensor);drawKible();
  clearTimeout(pus.to);pus.to=setTimeout(()=>{if(pus.on&&pus.h===null){compassOff();if(view==='kible'){drawKible();$('#kbNot').textContent='Bu telefondan pusula bilgisi gelmiyor. Açıyı başka bir pusulada kullanabilirsiniz.'}}},4000);
}
function compassOff(){clearTimeout(pus.to);cancelAnimationFrame(pus.raf);removeEventListener('deviceorientation',sensor);removeEventListener('deviceorientationabsolute',sensor);pus={on:false,h:null,rot:0,gor:0,hit:false,to:0,raf:0}}
$('#kbBas').onclick=compassOn;

// ---------- Yedek
$('#yedekAl').onclick=async()=>{
  const s='VAKIT1'+btoa(unescape(encodeURIComponent(JSON.stringify({zikir:zs,kaza:kz}))));
  try{await navigator.clipboard.writeText(s);$('#yMsg').textContent='Yedek kopyalandı. Notlar’a yapıştırıp saklayın.'}catch{$('#yMsg').textContent='Kopyalanamadı.'}
};
$('#yedekYukle').onclick=async()=>{
  $('#set').close();const v=await ask({title:'Yedekten yükle',text:'Sakladığınız yedek yazısını buraya yapıştırın. Şimdiki kaza ve zikir sayılarının yerine geçer.',value:'',ok:'Yükle',max:200000});if(!v)return;
  try{
    if(!v.startsWith('VAKIT1'))throw 0;const o=JSON.parse(decodeURIComponent(escape(atob(v.slice(6))))),ok=n=>Number.isSafeInteger(n)&&n>=0;
    if(!ok(o.zikir.tes)||!Array.isArray(o.zikir.list)||!o.zikir.list.length||!o.zikir.list.every(x=>ok(x.n)&&typeof x.name==='string'&&/^\w+$/.test(x.id)))throw 0;
    for(const[k]of KZ)if(o.kaza[k]&&!(ok(o.kaza[k].n)&&ok(o.kaza[k].d)))throw 0;
    Object.assign(zs,{tab:'tesbih',tes:o.zikir.tes,cur:o.zikir.list[0].id,list:o.zikir.list.map(x=>({id:x.id,name:x.name.slice(0,40),n:x.n}))});
    KZ.forEach(([k])=>{kz[k]=o.kaza[k]?{n:o.kaza[k].n,d:o.kaza[k].d,...(ok(o.kaza[k].t)?{t:o.kaza[k].t}:{})}:{n:0,d:0}});zSave();store.set('kaza',kz);drawView();await ask({title:'Yedek yüklendi'});
  }catch{await ask({title:'Bu yazı bir yedek değil',text:'Yedeğin tamamını kopyaladığınızdan emin olun.'})}
};

// ---------- iPhone kilit ekranı sayacı (Scriptable)
let ipKod=null;
$('#ipAc').onclick=()=>{$('#set').close();$('#ipMsg').textContent='';$('#ip').showModal();if(!ipKod)fetch('iphone/vakit.js').then(r=>r.ok?r.text():Promise.reject()).then(x=>ipKod=x).catch(()=>{$('#ipMsg').textContent='Kod indirilemedi. İnternetinizi kontrol edin.'})};
$('#ipKop').onclick=async()=>{
  if(!ipKod){$('#ipMsg').textContent='Kod indiriliyor, bir saniye sonra tekrar dokunun.';return}
  const p=place(),x=ipKod.replace(/^const YER = .*$/m,`const YER = ${JSON.stringify({ad:p.name,lat:+p.lat.toFixed(3),lon:+p.lon.toFixed(3),sade:true,foto:true})};`);
  try{await navigator.clipboard.writeText(x);$('#ipMsg').textContent=`Kod kopyalandı (${p.name}).`}catch{$('#ipMsg').textContent='Kopyalanamadı, tekrar deneyin.'}
};
$('#ipBu').hidden=/iPhone|iPad/.test(navigator.userAgent);if(window.PREVIEW)$('#ipS').hidden=true;
navigator.storage?.persist?.().catch(()=>{});
