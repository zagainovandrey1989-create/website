/* Живой фон: рябь на воде и мокром камне, мерцание огней, медленное небо. Одна сцена в работе, вне экрана — пауза. */
(()=>{
 const T=matchMedia('(prefers-reduced-motion: reduce)').matches; if(T||(navigator.connection&&navigator.connection.saveData))return;
 const V='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
 const F=`precision mediump float;varying vec2 v;uniform sampler2D a,k;uniform float t,g;uniform vec4 c;uniform vec2 r;
 float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 vec3 s(vec2 u){return texture2D(a,vec2(u.x*c.z+c.w,u.y)).rgb;}
 void main(){vec2 u=vec2(v.x*c.x+c.y,(1.-v.y)*r.x+r.y);vec4 m=texture2D(k,u);float d=.35+u.y;
  float w1=n(vec2(u.x*46./d,u.y*170./d-t*.55)),w2=n(vec2(u.x*90./d+t*.22,u.y*260./d+t*.35));float w=(w1+w2-1.);
  vec2 o=vec2(w*.0026,w*.0040)*m.r*g*d;
  vec2 fl=vec2(.0115,.0006);float f1=fract(t*.021),f2=fract(t*.021+.5);
  vec3 x=s(u+o);
  if(m.b>.02){vec3 s1=s(u-fl*(f1-.5)*m.b),s2=s(u-fl*(f2-.5)*m.b);x=mix(x,mix(s1,s2,abs(f1*2.-1.)),m.b);}
  float l=max(x.r,max(x.g,x.b));
  float sp=pow(n(vec2(u.x*340./d,u.y*900./d-t*1.1)),7.)*smoothstep(.30,.75,l)*m.r*g;x+=x*sp*1.15;
  float ph=n(u*vec2(61.,34.));float fk=.5+.5*sin(t*1.15+ph*21.);x*=1.+m.g*(fk-.35)*.20;
  gl_FragColor=vec4(x,1.);}`;
 const S=[...document.querySelectorAll('.scene')].filter(s=>s.querySelector('.layer.bg')),small=innerWidth<=900,G={s1:.55};
 const mk=(s)=>{const im=s.querySelector('.layer.bg'),id=(im.currentSrc||im.src).match(/s(\d\w?)_(?:bg|m)/);if(!id)return null;
  const c=document.createElement('canvas');c.className='layer bg alive';c.setAttribute('aria-hidden','true');c.style.cssText='opacity:0;transition:opacity .9s;pointer-events:none';
  const g=c.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power',failIfMajorPerformanceCaveat:true});if(!g)return null;
  const sh=(t,x)=>{const o=g.createShader(t);g.shaderSource(o,x);g.compileShader(o);return o},P=g.createProgram();g.attachShader(P,sh(g.VERTEX_SHADER,V));g.attachShader(P,sh(g.FRAGMENT_SHADER,F.replace('mediump',g.getShaderPrecisionFormat(g.FRAGMENT_SHADER,g.HIGH_FLOAT).precision?'highp':'mediump')));g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))return null;g.useProgram(P);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(P,0,'p');g.vertexAttribPointer(g.getAttribLocation(P,'p'),2,g.FLOAT,false,0,0);
  const U=n=>g.getUniformLocation(P,n),tx=(i,m,n)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,g.createTexture());for(const k of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,m);g.uniform1i(U(n),i)};
  const o={s,c,im,ok:0};c.addEventListener('webglcontextlost',e=>{e.preventDefault();o.ok=0;c.style.opacity=0});
  const K=new Image();K.src='img/l/s'+id[1]+'_k.webp?v=29';
  Promise.all([K.decode(),im.decode()]).then(()=>{tx(0,im,'a');tx(1,K,'k');g.uniform1f(U('g'),G[s.id]||1);
   const fs=1920/1072,cw=im.naturalWidth/im.naturalHeight/fs;                                   // телефонный снимок — вырез полного кадра
   o.fit=()=>{const b=im.getBoundingClientRect();if(!b.width)return;const D=Math.min(devicePixelRatio||1,small?1.5:1.25),W=Math.round(b.width*D),H=Math.round(b.height*D);if(c.width!==W||c.height!==H){c.width=W;c.height=H;g.viewport(0,0,W,H)}
     if(cw<.99&&b.width/b.height>cw*fs){c.style.display='none';return}c.style.display='';const px=parseFloat(getComputedStyle(im).objectPosition)/100,ar=b.width/b.height;let sx=1,sy=1;if(ar<fs)sx=ar/fs;else sy=fs/ar;
     g.uniform4f(U('c'),sx,(1-sx)*px,1/cw,-px*(1-cw)/cw);g.uniform2f(U('r'),sy,(1-sy)*.5);o.sy=sy};
   (im.parentNode.tagName==='PICTURE'?im.parentNode:im).after(c);o.fit();addEventListener('resize',o.fit);o.draw=t=>{g.uniform1f(U('t'),t);g.drawArrays(g.TRIANGLES,0,3)};o.ok=1}).catch(()=>{});
  return o};
 const M=new Map();const RQ=matchMedia('(max-width:900px) and (max-aspect-ratio:5/8)');RQ.addEventListener&&RQ.addEventListener('change',()=>{const v=[...M.values()];M.clear();wait=performance.now()+1500;v.forEach(o=>{if(o){removeEventListener('resize',o.fit);o.c.remove();const x=o.c.getContext('webgl');x&&x.getExtension('WEBGL_lose_context')&&x.getExtension('WEBGL_lose_context').loseContext()}})});let wait=0;let last=0,slow=0,off=0;
 const act=s=>window.__act?window.__act(s.querySelector('.figwrap')||s):s.classList.contains('on');
 const loop=n=>{requestAnimationFrame(loop);if(off||document.hidden||n<wait||n-last<(small?48:31))return;const dt=n-last;last=n;
  for(const s of S){if(!act(s)||!s.querySelector('.layer.bg').complete||!s.querySelector('.layer.bg').naturalWidth)continue;if(!M.has(s))M.set(s,mk(s));const o=M.get(s);if(o&&o.ok){const a=performance.now();o.draw(n/1000);if(o.c.style.opacity!=='1')o.c.style.opacity=1;
    slow=performance.now()-a>22||dt>140?slow+1:Math.max(0,slow-.2);if(slow>40){off=1;for(const x of M.values())x&&(x.c.style.opacity=0)}}}};
 const go=()=>setTimeout(()=>requestAnimationFrame(loop),600);document.readyState==='complete'?go():addEventListener('load',go,{once:true});
})();
