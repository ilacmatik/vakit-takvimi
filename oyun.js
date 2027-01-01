'use strict';
// Zikir sayfasındaki iki oyun: Çini ve Esma Yağmuru.
const az=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------- Çini: her zikir desenin bir parçasını boyar. Resim: cini/<ad>.webp, boyanma sırası: <ad>-s.webp (R ve G, 0-1023)
const CN=[['vazo','Gül vazosu',.75],['tabak','Haliç işi tabak',1],['kandil','Kandilli mihrap',.75],['yildiz','Selçuklu yıldızları',1],['lale','Laleli tabak',1],['agac','Bahar ağacı',.75],['kubbe','Kubbe',1]];
const ISIK={kandil:[.5,.487,.62],kubbe:[.5,.5,.8]}; // bitince ışık veren yer: x, y, çap
const GS0=[['Salavat','Allahümme salli alâ Muhammed',1000],['İstiğfar','Estağfirullah',100],['Kelime-i tevhid','Lâ ilâhe illallah',100],['Hasbünallah','Hasbünallahü ve ni’mel vekîl',100]];
const gl=(()=>{const d=store.get('gulsen',null);return d&&Array.isArray(d.l)&&d.l.length?d:{cur:0,l:GS0.map(([ad,oku,hedef],i)=>({ad,oku,hedef,n:0,bit:0,d:CN[i][0]}))}})();
gl.dv??={};gl.l.forEach((x,i)=>{x.d??=CN[i%7][0]});
const gSave=()=>store.set('gulsen',gl),gc=()=>gl.l[gl.cur]||gl.l[0],cR=n=>window.BG?BG['c/'+n]:'cini/'+n,cAd=d=>CN.find(x=>x[0]===d)||CN[0];
const gAlt=()=>$('#gsY').offsetHeight+10;
let cn=null,cRaf=0,cP=0; // cn: yüklü desen, cP: ekrandaki boyanma oranı
const tuval=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function cYukle(d){ // resim ve sıra birlikte gelir; gelene kadar sayaç çalışır
  const o=cn={d,hazir:false};
  const al=n=>new Promise((t,r)=>{const i=new Image();i.onload=()=>t(i);i.onerror=r;i.src=cR(n)});
  Promise.all([al(d+'.webp'),al(d+'-s.webp')]).then(([im,si])=>{
    if(cn!==o)return;const k=tuval(si.width,si.height),x=k.getContext('2d',{willReadFrequently:true});x.drawImage(si,0,0);
    const p=x.getImageData(0,0,k.width,k.height),N=k.width*k.height,s=o.s=new Uint16Array(N),yr=o.yr=new Int32Array(1024).fill(-1);
    for(let i=0;i<N;i++){const v=s[i]=p.data[i*4]*4+(p.data[i*4+1]>>6);p.data[i*4]=p.data[i*4+1]=p.data[i*4+2]=255;if(yr[v]<0||(i*7919)%13<2)yr[v]=i}
    Object.assign(o,{im,k,x,p,hazir:true});drawGul();
  }).catch(()=>{if(cn===o){cn.yok=true;if(view==='zikir')drawGul()}});
}
addEventListener('online',()=>{if(cn?.yok&&view==='zikir')drawGul()});
function cBoy(){ // ekrana göre ölç, soluk deseni bir kez hazırla
  const A=$('#gsA'),W=A.clientWidth,H=A.clientHeight-gAlt(),cv=$('#gsC');if(!W||!cn)return false;
  const e=cAd(cn.d)[2],w=Math.floor(Math.min(W,H*e)),h=Math.round(w/e);if(cn.w===w&&cn.h===h&&cn.sol)return true;
  Object.assign(cn,{w,h,x0:(W-w)/2,y0:Math.max(0,(H-h)/2)});for(const q of[cv,$('#gsG'),$('#gsP')])Object.assign(q.style,{left:cn.x0+'px',top:cn.y0+'px',width:w+'px',height:h+'px'});
  if(!cn.hazir)return true;
  const z=Math.min(3,devicePixelRatio||1),cw=Math.min(cn.im.width,Math.round(w*z)),ch=Math.round(cw/e);cv.width=cw;cv.height=ch;
  cn.sol=tuval(cw,ch);cn.ren=tuval(cw,ch);const x=cn.sol.getContext('2d');x.drawImage(cn.im,0,0,cw,ch);const p=x.getImageData(0,0,cw,ch),d=p.data;
  for(let i=0;i<d.length;i+=4){const g=d[i]*.34+d[i+1]*.5+d[i+2]*.16;d[i]=g*.27+9;d[i+1]=g*.29+11;d[i+2]=g*.34+16}x.putImageData(p,0,0);return true;
}
function cCiz(p,par=-1){
  cP=p;if(!cn?.hazir||!cn.sol)return;const{s,k,x,p:m,ren,sol}=cn,F=14,e=p*(1023+F),d=m.data,w=ren.width,h=ren.height,c=$('#gsC').getContext('2d');
  for(let i=0,j=3;i<s.length;i++,j+=4){const a=(e-s[i])/F;d[j]=a<=0?0:a>=1?255:a*255}x.putImageData(m,0,0);
  const r=ren.getContext('2d');r.globalCompositeOperation='copy';r.drawImage(cn.im,0,0,w,h);r.globalCompositeOperation='destination-in';r.drawImage(k,0,0,w,h);
  c.globalCompositeOperation='source-over';c.clearRect(0,0,w,h);c.drawImage(sol,0,0);c.drawImage(ren,0,0);
  if(par>=0){const q=-.3*w+par*1.9*w,g=c.createLinearGradient(q,0,q+w*.34,h*.3);g.addColorStop(0,'#fff0');g.addColorStop(.5,'#ffffff85');g.addColorStop(1,'#fff0');c.globalCompositeOperation='source-atop';c.fillStyle=g;c.fillRect(0,0,w,h)}
}
function cGit(h,bitti){ // oran yumuşakça ilerler, bitince sırdan bir ışık geçer
  cancelAnimationFrame(cRaf);const b=cP,t0=performance.now();if(az()||h<b){cCiz(h);cIsik();return}
  const f=t=>{const u=Math.min(1,(t-t0)/420),v=b+(h-b)*(1-(1-u)**3),q=bitti?(t-t0-420)/1500:-1;cCiz(v,q>0&&q<1?q:-1);if(u<1||(bitti&&q<1))cRaf=requestAnimationFrame(f);else{cCiz(h);cIsik()}};cRaf=requestAnimationFrame(f);
}
function cIsik(){const c=gc(),i=ISIK[c.d],v=c.n>=c.hedef&&i&&cn?.hazir;$('#gsG').innerHTML=v?`<i class="isik i-${c.d}" style="left:${i[0]*100}%;top:${i[1]*100}%;width:${i[2]*100}%"></i>`:''}
function drawGul(yeni=-1){
  const c=gc(),tam=c.n>=c.hedef,o=c.n/c.hedef;
  $('#gsAd').textContent=c.ad;$('#gsOk').textContent=c.oku;$('#gsOk').hidden=!c.oku;
  $('#gsN').innerHTML=`${num(c.n)}<small>/${num(c.hedef)}</small>`;
  const ad=cAd(c.d)[1],yok=cn?.d===c.d&&cn.yok;
  $('#gsS').textContent=yok?'Desen internete bağlanınca gelecek, sayım sürüyor':tam?`${ad} tamamlandı, çini duvarında`:c.n&&o<.01?`${ad} boyanmaya başladı`:c.n?`${ad}, yüzde ${Math.floor(c.n*100/c.hedef)} boyandı`:`${ad} boyanmayı bekliyor`;
  $('#gsA').setAttribute('aria-label',`${c.ad}, ${c.n} / ${c.hedef}. Çekmek için dokunun`);
  $('#gsBir').disabled=!c.n||tam;$('#gsSif').textContent=tam?'Yeni çini':'Sıfırla';$('#gsSif').disabled=!c.n;
  if(cn?.d!==c.d||cn.yok&&navigator.onLine&&yeni<0){$('#gsC').width=1;cP=o;cYukle(c.d)}
  if(cBoy()){if(yeni>=0)cGit(o,tam);else{cancelAnimationFrame(cRaf);cCiz(o);cIsik()}}
  $('#gsT').hidden=!(!tam&&!navigator.vibrate&&Math.floor((c.n+1)*10/c.hedef)>Math.floor(c.n*10/c.hedef));
}
function gCek(){
  const c=gc();if(c.n>=c.hedef)return;
  const g=Math.floor(c.n*10/c.hedef);c.n++;const g2=Math.floor(c.n*10/c.hedef),tam=c.n===c.hedef;
  if(tam){c.bit++;gl.dv[c.d]=(gl.dv[c.d]||0)+1}gSave();bZikir();drawGul(1);
  if(g2>g)navigator.vibrate?.(tam?[70,80,70,80,120]:60);
  if(cn?.hazir&&!az()){let v=Math.min(1023,Math.round(c.n/c.hedef*1023));while(v>0&&cn.yr[v]<0)v--;const k=cn.yr[v],W=cn.k.width,i=document.createElement('i');i.className='gp';i.style.cssText=`left:${(k%W)/W*100}%;top:${Math.floor(k/W)/cn.k.height*100}%`;i.onanimationend=()=>i.remove();$('#gsP').append(i)}
}
$('#gsA').addEventListener('click',e=>{if(e.target.id!=='gsTi')gCek()});
$('#gsA').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();gCek()}});
$('#gsBir').onclick=()=>{const c=gc();if(c.n&&c.n<c.hedef){c.n--;gSave();drawGul()}};
const cSon=d=>{const i=CN.findIndex(x=>x[0]===d),s=CN.map((_,k)=>CN[(i+1+k)%7][0]);return s.find(x=>!gl.dv[x])||s[0]}; // sıradaki, önce duvarda olmayan
$('#gsSif').onclick=async()=>{const c=gc();if(c.n>=c.hedef){c.n=0;c.d=cSon(c.d)}else if(await ask({title:'Sıfırlansın mı?',text:`${c.ad} için çekilen ${num(c.n)} sayısı silinir, çini baştan boyanır.`,ok:'Sıfırla'}))c.n=0;else return;gSave();drawGul()};
const cKart=(x,ek,cls)=>`<img src="${cR(x[0]+'-k.webp')}" alt="" loading="lazy" class="${cls}" style="aspect-ratio:${x[2]}"><b>${x[1]}</b>${ek}`;
$('#gsDv').onclick=()=>{const n=CN.filter(x=>gl.dv[x[0]]).length;$('#dvS').textContent=n?`7 çiniden ${n} tanesi duvarda`:'İlk çini bitince buraya asılır';$('#dvL').innerHTML=CN.map(x=>{const k=gl.dv[x[0]]||0;return`<li>${cKart(x,`<small>${k?k+' kez tamamlandı':'Bekliyor'}</small>`,k?'':'sol')}</li>`}).join('');$('#dv').showModal();$('#dv').scrollTop=0};
$('#dvX').onclick=()=>$('#dv').close();
function gForm(){
  const c=gc();$('#gdC').innerHTML=gl.l.map((x,i)=>`<button type="button" class="cip" data-i="${i}" aria-pressed="${i===gl.cur}">${esc(x.ad)}</button>`).join('')+'<button type="button" class="cip" data-i="y">+ Yeni</button>';
  $('#gdD').innerHTML=CN.map(x=>`<button type="button" data-d="${x[0]}" aria-pressed="${x[0]===c.d}">${cKart(x,'','')}</button>`).join('');$('#gdA').value=c.ad;$('#gdO').value=c.oku;$('#gdH').value=c.hedef;$('#gdM').textContent=c.n?`Şu an ${num(c.n)} çekildi.`:'';$('#gdS').hidden=gl.l.length<2;
}
$('#gsB').onclick=()=>{gForm();$('#gd').showModal();$('#gdD [aria-pressed=true]')?.scrollIntoView({inline:'center',block:'nearest'})};
$('#gdC').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.i==='y'){gl.l.push({ad:'Yeni zikir',oku:'',hedef:100,n:0,bit:0,d:cSon(gc().d)});gl.cur=gl.l.length-1;gForm();$('#gdA').focus();$('#gdA').select()}else{gl.cur=+b.dataset.i;gForm()}gSave();drawGul()};
$('#gdD').onclick=e=>{const b=e.target.closest('button');if(!b)return;gc().d=b.dataset.d;gSave();$('#gdD').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));drawGul()};
$('#gdF').onsubmit=e=>{
  e.preventDefault();const c=gc(),ad=$('#gdA').value.trim(),h=$('#gdH').value.trim().replace(/\./g,'');
  if(!ad){$('#gdM').textContent='Bir ad yazın.';return}
  if(!/^\d{2,6}$/.test(h)||+h<10){$('#gdM').textContent='Hedef 10 ile 999.999 arasında olmalı.';return}
  if(+h!==c.hedef&&c.n<c.hedef&&+h<=c.n){$('#gdM').textContent=`Hedef, çekilen ${num(c.n)} sayısından büyük olmalı.`;return}
  if(+h!==c.hedef&&c.n>=c.hedef)c.n=0;
  c.ad=ad;c.oku=$('#gdO').value.trim();c.hedef=+h;gSave();$('#gd').close();drawGul();
};
$('#gdS').onclick=async()=>{const c=gc();$('#gd').close();if(await ask({title:`“${c.ad}” silinsin mi?`,text:'Çekilen sayısı da silinir.',ok:'Sil'})){gl.l=gl.l.filter(x=>x!==c);gl.cur=0;gSave()}drawGul()};
$('#gdX').onclick=()=>$('#gd').close();

// ---------- Esmâ-i Hüsnâ: Tirmizî rivayetindeki sıra
const ESMA=`Allah|اللَّهُ|Her şeyin yaratıcısı ve sahibi
Er-Rahmân|الرَّحْمَٰنُ|Rahmeti her varlığı kuşatan
Er-Rahîm|الرَّحِيمُ|Çok merhamet eden
El-Melik|الْمَلِكُ|Her şeyin hükümdarı
El-Kuddûs|الْقُدُّوسُ|Her eksiklikten uzak
Es-Selâm|السَّلَامُ|Esenlik veren
El-Mü’min|الْمُؤْمِنُ|Güven veren
El-Müheymin|الْمُهَيْمِنُ|Gözetip koruyan
El-Azîz|الْعَزِيزُ|Yenilmeyen, üstün olan
El-Cebbâr|الْجَبَّارُ|Dilediğini yaptıran
El-Mütekebbir|الْمُتَكَبِّرُ|Büyüklükte eşsiz olan
El-Hâlik|الْخَالِقُ|Yaratan
El-Bâri’|الْبَارِئُ|Kusursuz var eden
El-Musavvir|الْمُصَوِّرُ|Şekil ve suret veren
El-Gaffâr|الْغَفَّارُ|Tekrar tekrar bağışlayan
El-Kahhâr|الْقَهَّارُ|Her şeye galip gelen
El-Vehhâb|الْوَهَّابُ|Karşılıksız veren
Er-Rezzâk|الرَّزَّاقُ|Rızık veren
El-Fettâh|الْفَتَّاحُ|Hayır kapılarını açan
El-Alîm|الْعَلِيمُ|Her şeyi bilen
El-Kâbıd|الْقَابِضُ|Daraltan, sıkan
El-Bâsıt|الْبَاسِطُ|Genişleten, bollaştıran
El-Hâfıd|الْخَافِضُ|Alçaltan
Er-Râfi’|الرَّافِعُ|Yükselten
El-Muizz|الْمُعِزُّ|İzzet ve şeref veren
El-Müzill|الْمُذِلُّ|Zelil kılan
Es-Semî’|السَّمِيعُ|Her şeyi işiten
El-Basîr|الْبَصِيرُ|Her şeyi gören
El-Hakem|الْحَكَمُ|Hükmü veren
El-Adl|الْعَدْلُ|Tam adaletli olan
El-Latîf|اللَّطِيفُ|İncelikle lütfeden
El-Habîr|الْخَبِيرُ|Her şeyin iç yüzünden haberdar
El-Halîm|الْحَلِيمُ|Cezada acele etmeyen
El-Azîm|الْعَظِيمُ|Pek yüce, pek büyük
El-Gafûr|الْغَفُورُ|Bağışlaması çok olan
Eş-Şekûr|الشَّكُورُ|Az iyiliğe çok karşılık veren
El-Aliyy|الْعَلِيُّ|Yüceler yücesi
El-Kebîr|الْكَبِيرُ|Büyüklüğünün sınırı olmayan
El-Hafîz|الْحَفِيظُ|Koruyup saklayan
El-Mukît|الْمُقِيتُ|Her canlının gıdasını veren
El-Hasîb|الْحَسِيبُ|Hesaba çeken, kuluna yeten
El-Celîl|الْجَلِيلُ|Azamet ve ululuk sahibi
El-Kerîm|الْكَرِيمُ|Çok cömert
Er-Rakîb|الرَّقِيبُ|Her an gözeten
El-Mücîb|الْمُجِيبُ|Dualara karşılık veren
El-Vâsi’|الْوَاسِعُ|İlmi ve rahmeti geniş olan
El-Hakîm|الْحَكِيمُ|Her işi hikmetli olan
El-Vedûd|الْوَدُودُ|Çok seven, sevilmeye layık
El-Mecîd|الْمَجِيدُ|Şanı yüce olan
El-Bâis|الْبَاعِثُ|Ölüleri dirilten
Eş-Şehîd|الشَّهِيدُ|Her şeye şahit olan
El-Hakk|الْحَقُّ|Varlığı gerçek ve değişmez
El-Vekîl|الْوَكِيلُ|Kendisine güvenilip dayanılan
El-Kaviyy|الْقَوِيُّ|Çok güçlü
El-Metîn|الْمَتِينُ|Gücü sarsılmaz
El-Veliyy|الْوَلِيُّ|İnananların dostu
El-Hamîd|الْحَمِيدُ|Övgüye layık olan
El-Muhsî|الْمُحْصِي|Her şeyin sayısını bilen
El-Mübdi’|الْمُبْدِئُ|İlk olarak yaratan
El-Muîd|الْمُعِيدُ|Yeniden yaratan
El-Muhyî|الْمُحْيِي|Can veren
El-Mümît|الْمُمِيتُ|Ölümü yaratan
El-Hayy|الْحَيُّ|Hep diri olan
El-Kayyûm|الْقَيُّومُ|Her şeyi ayakta tutan
El-Vâcid|الْوَاجِدُ|Dilediğini dilediği an bulan
El-Mâcid|الْمَاجِدُ|Şerefi ve keremi büyük
El-Vâhid|الْوَاحِدُ|Bir ve tek olan
Es-Samed|الصَّمَدُ|Her şeyin muhtaç olduğu
El-Kâdir|الْقَادِرُ|Her şeye gücü yeten
El-Muktedir|الْمُقْتَدِرُ|Kudreti tam olan
El-Mukaddim|الْمُقَدِّمُ|Öne geçiren
El-Muahhir|الْمُؤَخِّرُ|Geriye bırakan
El-Evvel|الْأَوَّلُ|Başlangıcı olmayan
El-Âhir|الْآخِرُ|Sonu olmayan
Ez-Zâhir|الظَّاهِرُ|Varlığı apaçık olan
El-Bâtın|الْبَاطِنُ|Zatı gizli olan
El-Vâlî|الْوَالِي|Kâinatı yöneten
El-Müteâlî|الْمُتَعَالِي|Aklın ötesinde yüce olan
El-Berr|الْبَرُّ|İyiliği bol olan
Et-Tevvâb|التَّوَّابُ|Tövbeleri kabul eden
El-Müntakim|الْمُنْتَقِمُ|Suçluyu cezalandıran
El-Afüvv|الْعَفُوُّ|Günahları silen, affeden
Er-Raûf|الرَّؤُوفُ|Çok şefkatli
Mâlikü’l-Mülk|مَالِكُ الْمُلْكِ|Mülkün gerçek sahibi
Zü’l-Celâli ve’l-İkrâm|ذُو الْجَلَالِ وَالْإِكْرَامِ|Celal ve ikram sahibi
El-Muksit|الْمُقْسِطُ|Her işi denk ve adil yapan
El-Câmi’|الْجَامِعُ|Bir araya toplayan
El-Ganiyy|الْغَنِيُّ|Hiçbir şeye muhtaç olmayan
El-Muğnî|الْمُغْنِي|Zengin eden
El-Mâni’|الْمَانِعُ|Dilemediğine engel olan
Ed-Dârr|الضَّارُّ|Zararı da yaratan
En-Nâfi’|النَّافِعُ|Fayda veren
En-Nûr|النُّورُ|Âlemleri aydınlatan
El-Hâdî|الْهَادِي|Doğru yola ulaştıran
El-Bedî’|الْبَدِيعُ|Eşsiz ve örneksiz yaratan
El-Bâkî|الْبَاقِي|Varlığı sonsuz olan
El-Vâris|الْوَارِثُ|Her şeyin son sahibi
Er-Reşîd|الرَّشِيدُ|Her işi doğruya ulaştıran
Es-Sabûr|الصَّبُورُ|Çok sabırlı`.split('\n').map(x=>x.split('|'));
const HIZ=[[0,'İnmesin'],[26,'Çok yavaş'],[18,'Yavaş'],[12,'Orta'],[8,'Hızlı'],[5,'Çok hızlı']];
const em=Object.assign({s:{},hiz:2,mod:'oku',kut:0},store.get('esma',null)||{}); // s: 0 görüldü, 1 bir kez bilindi, 2 öğrenildi
const eSave=()=>store.set('esma',em),eBil=()=>Object.values(em.s).filter(v=>v===2).length;
let eq=null,eSon=[],eT=0; // eq: ekrandaki isim {i,tur:'yeni'|'soru',sik,bitti}
const rast=a=>a[Math.floor(Math.random()*a.length)];
function eSec(){
  const h=[...ESMA.keys()],ak=h.filter(i=>em.s[i]===0||em.s[i]===1),ye=h.find(i=>em.s[i]===undefined),og=h.filter(i=>em.s[i]===2);
  if(ye!==undefined&&(ak.length<3||(ak.length<6&&Math.random()<.3)))return{i:ye,tur:'yeni'};
  let a=ak.filter(i=>!eSon.includes(i));if(og.length&&(!a.length||Math.random()<.15))a=og.filter(i=>!eSon.includes(i));if(!a.length)a=ak.length?ak:h;
  const i=rast(a),s=[i];while(s.length<3){const j=rast(h);if(!s.includes(j))s.push(j)}
  return{i,tur:'soru',sik:s.sort(()=>Math.random()-.5)};
}
function eYeni(){clearTimeout(eT);eq=eSec();eSon=[eq.i,...eSon].slice(0,2);eCiz()}
function eUst(){
  const b=eBil();$('#esK').textContent=`${b} / 99 isim öğrendin`;$('#esI').style.width=b/.99+'%';
  seg($('#esM'),[['oku','Okunuş'],['anlam','Anlam']],em.mod,k=>{if(em.mod===k)return;em.mod=k;eSave();eq&&eq.tur==='soru'?eYeni():eUst()});
  $('#esH').value=em.hiz;$('#esHt').textContent=HIZ[em.hiz][1];
}
function eCiz(){
  eUst();const[o,ar,an]=ESMA[eq.i],c=$('#esC'),ac=eq.tur==='yeni'||eq.bitti,k=em.mod==='oku'?0:2;
  c.className='kart'+(ar.length>17?' uzn':'')+(ac?' ack':'')+(eq.bitti?' '+eq.bitti:'');c.style.animation='none';
  c.innerHTML=`<span>${eq.tur==='yeni'?'Yeni isim, ':''}${eq.i+1}. isim</span><b lang="ar" dir="rtl">${ar}</b>${ac?`<strong>${o}</strong><p>${an}</p>`:''}`;
  $('#esS').innerHTML=eq.tur==='yeni'?'<button data-x="bil" class="ik">Zaten biliyorum</button><button data-x="dev" class="an">Tamam, sıradaki</button>':eq.bitti&&eq.bitti!=='dogru'?'<button data-x="dev" class="an">Devam</button>':eq.sik.map(j=>`<button data-j="${j}" ${eq.bitti?'disabled':''} class="${eq.bitti&&j===eq.i?'dg':''}">${ESMA[j][k]}</button>`).join('');
  $('#esS').dataset.n=$('#esS').children.length;
  $('#esD').textContent=eq.tur==='yeni'?'':eq.bitti==='yanlis'?'Doğrusu bu, birazdan yeniden sorulacak':eq.bitti==='kacti'?'Yetişmedi, birazdan yeniden gelecek':'';
  if(!ac)eDus();
}
function eDus(){ // isim kutunun tepesinden dibine iner
  const c=$('#esC'),s=HIZ[em.hiz][0];if(!eq||eq.tur!=='soru'||eq.bitti)return;
  const y=$('#esB').clientHeight-c.offsetHeight-8;c.classList.toggle('ort',!s||az());if(!s||az()||y<8){c.style.animation='none';return}
  c.style.setProperty('--y',y+'px');c.style.animation='none';void c.offsetWidth;c.style.animation=`dus ${s}s linear forwards`;
}
function eBitir(k){if(!eq||eq.bitti)return;eq.bitti=k;if(k==='dogru')em.s[eq.i]=Math.min(2,(em.s[eq.i]??0)+1);else if(k==='yanlis')em.s[eq.i]=0;eSave();eCiz();
  if(k==='dogru'){navigator.vibrate?.(25);eT=setTimeout(eSonra,1900)}}
async function eSonra(){eYeni();const kb=Math.floor(eBil()/33);if(kb>(em.kel||0)){em.kel=kb;eSave();if(kb<3)await ask({title:`${kb*33} isim öğrendin`,text:'Bahçene bir kelebek geldi.'})}if(eBil()===99&&!em.kut){em.kut=1;eSave();await ask({title:'99 ismin hepsini öğrendin',text:'Maşallah. Bahçende artık üç kelebek uçuyor. İsimler tekrar için gelmeye devam edecek.'})}}
$('#esC').addEventListener('animationend',e=>{if(e.animationName==='dus')eBitir('kacti')});
$('#esS').onclick=e=>{const b=e.target.closest('button');if(!b||!eq)return;if(b.dataset.j)eBitir(+b.dataset.j===eq.i?'dogru':'yanlis');else{if(eq.tur==='yeni'){em.s[eq.i]=b.dataset.x==='bil'?2:0;eSave()}eSonra()}};
$('#esH').oninput=e=>{em.hiz=+e.target.value;eSave();$('#esHt').textContent=HIZ[em.hiz][1];eDus()};
$('#esL').onclick=()=>{$('#elL').innerHTML=ESMA.map(([o,ar,an],i)=>`<li class="${em.s[i]===2?'og':''}"><i>${i+1}</i><div><strong>${o}</strong><span>${an}</span></div><b lang="ar" dir="rtl">${ar}</b>${em.s[i]===2?'<u aria-label="öğrenildi">✓</u>':'<u></u>'}</li>`).join('');$('#esW').classList.add('dur');$('#el').showModal()};
$('#el').addEventListener('close',()=>$('#esW').classList.remove('dur'));
$('#elS').onclick=async()=>{$('#el').close();if(await ask({title:'Baştan başlansın mı?',text:'Öğrendin diye işaretlenen isimler silinir.',ok:'Başla'})){em.s={};em.kut=0;eSave();eSon=[];eYeni()}};
document.addEventListener('visibilitychange',()=>$('#esW').classList.toggle('dur',document.hidden||$('#el').open));
function drawEsma(){if(!eq)eYeni();else if(!$('#esC').childElementCount)eCiz()}

// ---------- Zikir sayfasına bağlama
let oAcik='';
function drawOyun(k){ // k: gul, esma ya da boş
  $('#gsW').hidden=k!=='gul';$('#ebW').hidden=k!=='ebru';$('#esW').hidden=k!=='esma';const ilk=oAcik!==k;oAcik=k;
  if(k==='gul')drawGul();else if(k==='ebru')drawEbru();else if(k==='esma'){drawEsma();if(ilk)eCiz()}else clearTimeout(eT);
}
addEventListener('resize',()=>{if(view!=='zikir')return;if(zs.tab==='gul')drawGul();else if(zs.tab==='ebru')drawEbru();else if(zs.tab==='esma')eDus()});
if(view==='zikir')drawView();
