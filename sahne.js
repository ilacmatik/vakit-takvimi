'use strict';
// Bahçenin yaşayan arka planı: bulutlar kayar, göl kırışır, yapraklar oynar, baca tüter.
const bRes=n=>window.BG?window.BG[n]:'bahce/'+n;
const SAHNE=['sabah','gunduz','aksam','gece']; // hazır saatler: sabah, gunduz, aksam, gece
function sahneAd(t){
  const p=place(),x=times(p,0,t),sa=36e5,a=t<+x[1]-.7*sa||t>+x[4]+.6*sa?'gece':t<+x[1]+1.5*sa?'sabah':t<+x[3]?'gunduz':'aksam';
  return SAHNE.includes(a)?a:'aksam';
}
const SFR=`precision highp float;varying vec2 v;uniform sampler2D im,ma,go;uniform float t,ga,ba,ka;uniform vec3 du;
float m9(float x){return x-289.*floor(x/289.+.0015);}float pm(float x){return m9((34.*x+1.)*x);}
float h(vec2 p){p=floor(p+.5);return pm(m9(pm(m9(p.x))+m9(p.y)))/289.;}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return .55*n(p)+.3*n(p*2.1+7.)+.15*n(p*4.3+3.);}
void main(){
  vec2 u=v;vec3 m=texture2D(ma,u).rgb;
  float r=.55+.45*sin(t*.31+u.x*3.);
  u+=m.b*r*vec2(sin(t*1.25+u.y*24.+u.x*11.)*.0021,sin(t*1.05+u.x*29.+u.y*8.)*.0009);
  vec2 s=u;float d=(u.y-.5)*22.;
  s+=m.g*vec2(sin(u.y*760.-t*1.9+sin(u.x*23.+t*.6)*2.)*.0019,sin(u.y*1150.+u.x*70.+t*1.5)*.0011);
  if(texture2D(ma,s).g<.6)s=mix(u,s,smoothstep(.1,.6,texture2D(ma,s).g));
  vec3 c=texture2D(im,s).rgb;
  float gl=n(vec2(u.x*130.+sin(t*.5)*2.,u.y*900.-t*1.1))*n(vec2(u.x*60.-t*.5,u.y*420.+t*.7));
  c+=m.g*smoothstep(.38,.85,gl)*vec3(1.,.88,.7)*.2;
  float k=texture2D(ma,u).r,a=fract(t/70.),b=fract(t/70.+.5);vec2 g=vec2(u.x,u.y/ga);
  vec3 q=mix(texture2D(go,g+vec2((.5-a)*.085,0.)).rgb,texture2D(go,g+vec2((.5-b)*.085,0.)).rgb,abs(2.*a-1.));
  if(du.r<.5){vec2 w=v*vec2(34.,60.),i=floor(w),o=fract(w)-.5;float h=fract(sin(dot(i,vec2(41.3,289.1)))*4758.5);
    vec2 j=vec2(fract(h*57.)-.5,fract(h*131.)-.5)*.7;float z=length(o-j);
    vec3 yz=step(.8,h)*smoothstep(.085+.05*fract(h*17.),0.,z)*(.55+.45*sin(t*(.5+fract(h*9.)*1.3)+h*60.))*smoothstep(.4,.12,v.y)*smoothstep(.36,.2,q.r)*vec3(.8,.87,1.)*.8;if(ka>.5)q+=yz;else c+=yz*k*.7;}
  c=mix(c,q,k*ka);
  vec2 e=v-vec2(.2785,.3952);float y=-e.y;
  if(ba>.5&&y>-.002&&y<.2){float w=.0045+y*.16,x=e.x*.5625-y*y*1.6-sin(y*26.-t*.55)*y*.07;
    float f=fb(vec2(x*52./(1.+y*9.),y*34.-t*.62))*exp(-x*x/(w*w))*smoothstep(-.002,.008,y)*pow(1.-y/.2,1.6);c=mix(c,du,clamp(f*1.15,0.,.66));}
  gl_FragColor=vec4(c,1.);
}`;
const DUMAN={sabah:[.86,.88,.92],gunduz:[.93,.94,.95],aksam:[.93,.84,.83],gece:[.36,.39,.47]};
let sg=null,sAd='',sHaz=false,sRaf=0,sOnce=0;
function sKur(){
  const c=$('#bagC'),g=c.getContext('webgl',{antialias:false,alpha:true,premultipliedAlpha:false});if(!g)return null;
  const sh=(k,s)=>{const x=g.createShader(k);g.shaderSource(x,s);g.compileShader(x);return x},p=g.createProgram();
  g.attachShader(p,sh(g.VERTEX_SHADER,'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'));g.attachShader(p,sh(g.FRAGMENT_SHADER,SFR));g.linkProgram(p);
  if(!g.getProgramParameter(p,g.LINK_STATUS))return null;
  g.useProgram(p);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(p,0,'p');g.linkProgram(p);g.useProgram(p);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
  const U={};['im','ma','go','t','ga','du','ba','ka'].forEach(k=>U[k]=g.getUniformLocation(p,k));['im','ma','go'].forEach((k,i)=>g.uniform1i(U[k],i));
  const tx=[0,1,2].map(i=>{const x=g.createTexture();g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,x);for(const[a,b]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,a,b);return x});
  c.addEventListener('webglcontextlost',e=>{e.preventDefault();c.style.visibility='hidden';sg=null;sAd='';sHaz=false});
  return{g,U,c,tx};
}
function sahne(w,h){ // bahçe her çizildiğinde çağrılır
  const yol=bMod==='yol',ad=yol?'y-'+yolAd():sahneAd(now()),f=$('#bagF'),b=$('#bag'),yA=ad.slice(2),res=yol?yRes(yA+'.webp'):bRes('bahce-'+ad+'.webp');
  if(b.dataset.s!==ad){b.dataset.s=ad;f.style.backgroundImage=`url("${res}")`}
  if(!sg)sg=sKur();if(!sg)return;
  const z=Math.min(2,devicePixelRatio||1),W=Math.round(Math.min(w*z,1080)),H=Math.round(W/.5625);if(sg.c.width!==W||sg.c.height!==H){sg.c.width=W;sg.c.height=H;sg.g.viewport(0,0,W,H)}
  if(sAd!==ad){
    sAd=ad;sHaz=false;const yuk=n=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=n});
    const kay=!yol||yA==='aksam'||yA==='gunduz';Promise.all([yuk(res),yuk(yol?yRes('maske.webp'):bRes('maske.webp')),yuk(yol?yRes(`gok-${kay?yA:'aksam'}.webp`):bRes(`gok-${ad}.webp`))]).then(a=>{if(sAd!==ad||!sg)return;const{g,U}=sg;a.forEach((i,k)=>{g.activeTexture(g.TEXTURE0+k);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,i)});g.uniform1f(U.ga,a[2].height/a[2].width*.5625);g.uniform3fv(U.du,yol?(yA==='gece'||yA==='sahur'?[.3,.3,.3]:[1,1,1]):DUMAN[ad]);g.uniform1f(U.ba,yol?0:1);g.uniform1f(U.ka,kay?1:0);sHaz=true;sDon(0)}).catch(()=>{if(sAd===ad)sAd=''});
  }
  if(!sRaf)sRaf=requestAnimationFrame(sDon);
}
const sCiz=s=>{const{g,U,c}=sg;g.uniform1f(U.t,s);g.drawArrays(g.TRIANGLES,0,3);c.style.visibility='visible'};
function sDon(n){ // saniyede 30 kare yeter, sayfa kapalıyken durur
  sRaf=0;if(view!=='bahce'||document.hidden||!sg)return;
  if(sHaz&&(n-sOnce>=31||!n)){sOnce=n;sCiz((window.S_T??performance.now()/1000)%4200)}
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches)sRaf=requestAnimationFrame(sDon);
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&view==='bahce'&&!sRaf)sRaf=requestAnimationFrame(sDon)});
