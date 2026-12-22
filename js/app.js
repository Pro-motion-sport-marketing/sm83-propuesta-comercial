(() => {
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* portada: versión liviana y vertical en el celular */
const cv=$('#cvBg');
if(cv&&!calm){cv.src=innerWidth<700&&innerHeight>innerWidth?cv.dataset.m:cv.dataset.d;
  new IntersectionObserver(([e])=>{e.isIntersecting?cv.play().catch(()=>{}):cv.pause()}).observe(cv);}

/* navegación */
const nav=$('#nav'),links=$('#navLinks'),tg=$('#navToggle'),mbar=$('#mbar'),fin=$('#contacto');
const menu=o=>{links.classList.toggle('open',o);tg.setAttribute('aria-expanded',o);tg.setAttribute('aria-label',o?'Cerrar menú':'Abrir menú');document.body.style.overflow=o?'hidden':''};
tg.addEventListener('click',()=>menu(!links.classList.contains('open')));
links.addEventListener('click',e=>{if(e.target.closest('a'))menu(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&links.classList.contains('open')){menu(false);tg.focus()}});
const onS=()=>{nav.classList.toggle('solid',scrollY>innerHeight*.6);mbar.classList.toggle('show',scrollY>innerHeight&&fin.getBoundingClientRect().top>innerHeight*.7)};
addEventListener('scroll',onS,{passive:true});onS();
const navA=$$('a',links),io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)navA.forEach(a=>a.classList.toggle('on',a.hash==='#'+e.target.id))}),{rootMargin:'-45% 0px -55%'});
$$('main section[id],footer[id]').forEach(s=>io.observe(s));

/* videos: uno a la vez */
const stopVp=x=>$$('.vp.play').forEach(f=>f!==x&&$('video',f).pause());
$$('.vp').forEach(f=>{const v=$('video',f),p=$('.vp-play',f),s=$('.vp-snd',f),b=$('.vp-bar',f);
  const t=()=>{if(v.paused){stopVp(f);v.play().catch(()=>{})}else v.pause()};
  p.addEventListener('click',t);v.addEventListener('click',t);
  v.addEventListener('play',()=>{f.classList.add('play');f.classList.remove('pause')});
  v.addEventListener('pause',()=>{f.classList.remove('play');f.classList.add('pause')});
  v.addEventListener('ended',()=>{f.classList.remove('pause');v.load()});
  v.addEventListener('timeupdate',()=>{b.firstElementChild.style.width=(v.currentTime/v.duration*100||0)+'%'});
  b.addEventListener('click',e=>{const r=b.getBoundingClientRect();v.currentTime=(e.clientX-r.left)/r.width*v.duration});
  s.addEventListener('click',()=>{v.muted=!v.muted;s.classList.toggle('mute',v.muted);s.setAttribute('aria-label',v.muted?'Activar sonido':'Silenciar')});
  new IntersectionObserver(([e])=>{if(!e.isIntersecting)v.pause()}).observe(f);
});

/* carrusel 3D de formatos */
(()=>{const root=$('.fmt');if(!root)return;
  const items=$$('.fmt-item',root),tabs=$$('.fmt-tabs button',root),count=$('.fmt-count',root),st=$('.fmt-stage',root),n=items.length;let idx=0,vis=false;
  const mute=(it,m)=>{const v=$('video',it),b=$('.fmt-snd',it);v.muted=m;if(b){b.classList.toggle('con',!m);b.setAttribute('aria-label',m?'Activar sonido':'Silenciar')}};
  const stop=x=>items.forEach(it=>{if(it!==x){$('video',it).pause();mute(it,true)}});
  const layout=()=>{const w=items[0].offsetWidth||280,mob=innerWidth<640,mx=mob?1:3;
    items.forEach((it,i)=>{let d=i-idx;if(d>n/2)d-=n;if(d<-n/2)d+=n;const a=Math.abs(d);
      it.style.transform=`translateX(${d*w*(mob?.78:.7)}px) scale(${1-Math.min(a,3)*.12}) rotateY(${Math.max(-3,Math.min(3,d))*-16}deg)`;
      it.style.zIndex=20-a;it.style.opacity=a>mx?0:1;it.style.filter=a?`brightness(${1-Math.min(a,3)*.18})`:'none';it.style.pointerEvents=a>mx?'none':'auto';it.classList.toggle('on',!d);it.inert=!!d&&a>mx;
      $$('a,button',it).forEach(x=>x.tabIndex=d?-1:0)});
    tabs.forEach(t=>{const on=t.dataset.f===items[idx].dataset.f;t.classList.toggle('on',on);t.setAttribute('aria-pressed',on)});count.textContent=`${idx+1} / ${n}`};
  const go=i=>{idx=(i+n)%n;layout();const it=items[idx],v=$('video',it);stop(it);if(!vis)return;if(!v.src)v.src=v.dataset.src;
    v.onended=()=>go(idx+1);if(calm)return;v.currentTime=+(it.dataset.start||0);v.play().catch(()=>{})};
  $('.fmt-tabs',root).removeAttribute('role');
  items.forEach((it,i)=>{it.addEventListener('click',e=>{if(e.target.closest('a,.fmt-snd'))return;if(i!==idx)go(i)});
    $('.fmt-snd',it)?.addEventListener('click',e=>{e.stopPropagation();const v=$('video',it);mute(it,!v.muted);if(!v.muted){stopVp();v.play().catch(()=>{})}})});
  tabs.forEach(t=>t.addEventListener('click',()=>go(items.findIndex(it=>it.dataset.f===t.dataset.f))));
  $('.fmt-prev',root).addEventListener('click',()=>go(idx-1));$('.fmt-next',root).addEventListener('click',()=>go(idx+1));
  let sx=null;st.addEventListener('touchstart',e=>{sx=e.touches[0].clientX},{passive:true});
  st.addEventListener('touchend',e=>{if(sx===null)return;const dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>40)go(idx+(dx<0?1:-1));sx=null});
  new IntersectionObserver(([e])=>{vis=e.isIntersecting;vis?go(idx):stop(null)},{threshold:.35}).observe(st);
  addEventListener('resize',layout);layout();
})();

/* publicaciones estilo Instagram */
$$('.igp').forEach(p=>{const tr=$('.igp-track',p),dots=$$('.igp-dots i',p),n=dots.length,c=$('.igp-n',p),a=$('.igp-prev',p),b=$('.igp-next',p);let t;
  const upd=()=>{const i=Math.round(tr.scrollLeft/tr.clientWidth)||0;dots.forEach((d,k)=>d.classList.toggle('on',k===i));c.textContent=`${i+1}/${n}`;a.disabled=!i;b.disabled=i===n-1};
  tr.addEventListener('scroll',()=>{clearTimeout(t);t=setTimeout(upd,60)},{passive:true});
  a.addEventListener('click',()=>tr.scrollBy({left:-tr.clientWidth,behavior:'smooth'}));b.addEventListener('click',()=>tr.scrollBy({left:tr.clientWidth,behavior:'smooth'}));upd()});

/* los más vistos */
(()=>{const box=$('.top');if(!box)return;const v=$('.top-v video',box),a=$('.top-v a',box),bs=$$('ol button',box);let vis=false;
  const run=()=>{if(vis&&!calm){if(!v.src)v.src=v.dataset.src;v.play().catch(()=>{})}};
  const set=b=>{if(b.getAttribute('aria-pressed')==='true')return;bs.forEach(x=>x.setAttribute('aria-pressed',x===b));v.poster=b.dataset.p;v.dataset.src=b.dataset.v;v.src=b.dataset.v;a.href=b.dataset.l;run()};
  bs.forEach(b=>{b.addEventListener('click',()=>{set(b);if(innerWidth<900)$('.top-v',box).scrollIntoView({behavior:'smooth',block:'center'})});if(matchMedia('(hover:hover)').matches){let t;b.addEventListener('mouseenter',()=>{t=setTimeout(()=>set(b),140)});b.addEventListener('mouseleave',()=>clearTimeout(t))}});
  new IntersectionObserver(([e])=>{vis=e.isIntersecting;vis?run():v.pause()},{threshold:.25}).observe($('.top-v',box));
})();

/* impacto: las tomas pasan de lado a lado, como el carrusel original */
(()=>{const box=$('.pista');if(!box)return;const vs=$$('video',box),tc=$$('.tics button',box),cap=$('.pista-c>p',box),pau=$('.pau',box),N=vs.length;let i=0,vis=false,alto=calm,mov=false;
  const carga=v=>{if(!v.src){v.src=v.dataset.src;v.preload='auto'}return v};
  const toca=()=>{if(vis&&!alto){carga(vs[i]).play().catch(()=>{});carga(vs[(i+1)%N])}else vs[i].pause()};
  const ir=(n,d=1)=>{n=(n+N)%N;if(n===i||mov)return;const a=vs[i],b=carga(vs[n]);mov=true;b.currentTime=0;b.classList.add('on');b.style.transform=`translateX(${100*d}%)`;void b.offsetWidth;
    if(!calm){a.classList.add('mov');b.classList.add('mov')}a.style.transform=`translateX(${-100*d}%)`;b.style.transform='none';
    i=n;tc.forEach((t,q)=>{t.setAttribute('aria-current',q===n);$('i',t).style.setProperty('--p',0)});cap.textContent=tc[n].dataset.t;toca();
    setTimeout(()=>{a.pause();a.classList.remove('on','mov');b.classList.remove('mov');a.style.transform=b.style.transform='';mov=false},calm?0:1040)};
  vs.forEach((v,n)=>{v.muted=true;v.addEventListener('ended',()=>{if(n===i)ir(i+1)});v.addEventListener('timeupdate',()=>{if(n===i&&v.duration)$('i',tc[n]).style.setProperty('--p',Math.min(1,v.currentTime/v.duration+.03))})});
  tc.forEach((t,n)=>t.addEventListener('click',()=>ir(n,n>i?1:-1)));
  const est=()=>{box.classList.toggle('quieta',alto);pau.setAttribute('aria-label',alto?'Reproducir videos':'Pausar videos')};est();pau.addEventListener('click',()=>{alto=!alto;est();toca()});
  let x0=null,y0=0;box.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});box.addEventListener('touchend',e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4)ir(i+(dx<0?1:-1),dx<0?1:-1)});
  new IntersectionObserver(([e])=>{vis=e.isIntersecting;toca()},{threshold:.15}).observe(box);
  const io=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting&&!calm)carga(v).play().catch(()=>{});else v.pause()}),{threshold:.3});$$('.clip video').forEach(v=>{v.muted=true;io.observe(v)});
})();

/* galerías */
$$('.rail').forEach(r=>{const t=$('.rail-track',r),p=$('.prev',r),n=$('.next',r),st=()=>{p.disabled=t.scrollLeft<8;n.disabled=t.scrollLeft>t.scrollWidth-t.clientWidth-8};
  const mv=d=>t.scrollBy({left:d*t.clientWidth*.7,behavior:'smooth'});p.addEventListener('click',()=>mv(-1));n.addEventListener('click',()=>mv(1));t.addEventListener('scroll',st,{passive:true});addEventListener('resize',st);st()});
const lb=$('#lb'),lbi=$('img',lb);let set=[],k=0;
const show=i=>{k=(i+set.length)%set.length;lbi.src=set[k].dataset.full;lbi.alt=$('img',set[k]).alt};
$$('.cell').forEach(c=>c.addEventListener('click',()=>{set=$$('.cell',c.parentElement);show(set.indexOf(c));lb.showModal()}));
$('.prev',lb).addEventListener('click',()=>show(k-1));$('.next',lb).addEventListener('click',()=>show(k+1));$('.x',lb).addEventListener('click',()=>lb.close());
lb.addEventListener('click',e=>{if(e.target===lb)lb.close()});lb.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(k-1);if(e.key==='ArrowRight')show(k+1)});

/* estudios: cámara, luces y la marca del visitante en perspectiva (auto, overol y complementarios) */
(()=>{const E=$$('.st');if(!E.length)return;
  const lienzo=(w,h)=>{const o=document.createElement('canvas');o.width=Math.max(1,Math.round(w));o.height=Math.max(1,Math.round(h));return o};
  const h3d=(q,w,h)=>{const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=q,dx1=x1-x2,dx2=x3-x2,sx=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,sy=y0-y1+y2-y3,d=dx1*dy2-dx2*dy1,g=(sx*dy2-dx2*sy)/d,k=(dx1*sy-sx*dy1)/d;
    return `matrix3d(${[(x1-x0+g*x1)/w,(y1-y0+g*y1)/w,0,g/w,(x3-x0+k*x3)/h,(y3-y0+k*y3)/h,0,k/h,0,0,1,0,x0,y0,0,1].map(n=>+n.toFixed(9)).join()})`};
  const cambia=(cv,fn)=>{const o=lienzo(cv.width,cv.height),x=o.getContext('2d',{willReadFrequently:true});x.drawImage(cv,0,0);const im=x.getImageData(0,0,o.width,o.height),d=im.data;for(let i=0;i<d.length;i+=4)if(d[i+3])fn(d,i);x.putImageData(im,0,0);return o};
  const recorta=cv=>{const {width:w,height:h}=cv,d=cv.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data;let a=w,b=h,c=0,e=0;
    for(let y=0;y<h;y++)for(let q=0;q<w;q++)if(d[(y*w+q)*4+3]>24){if(q<a)a=q;if(q>c)c=q;if(y<b)b=y;if(y>e)e=y}
    if(c<=a||e<=b)return cv;const o=lienzo(c-a+1,e-b+1);o.getContext('2d').drawImage(cv,-a,-b);return o};
  /* prepara tres versiones: o = sobre tela clara, c = sobre tela oscura, b = todo blanco (sobre color) */
  const versiones=cv=>{const {width:w,height:h}=cv,d=cv.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data;let tr=0;for(let i=3;i<d.length;i+=4)if(d[i]<128)tr++;
    let caja=false;
    if(tr<w*h*.02){const esq=[0,w-1,(h-1)*w,h*w-1].map(i=>Math.min(d[i*4],d[i*4+1],d[i*4+2]));
      if(esq.filter(v=>v>232).length>=3)cv=cambia(cv,(d,i)=>{const m=Math.min(d[i],d[i+1],d[i+2]),k=Math.min(1,Math.max(0,(250-m)/110));if(k<1)for(let n=0;n<3;n++)d[i+n]=k?Math.max(0,Math.min(255,(d[i+n]-(1-k)*255)/k)):0;d[i+3]=k*255});else caja=true}
    cv=recorta(cv);if(caja)return{o:cv,c:cv,b:cv};
    const z=cv.getContext('2d',{willReadFrequently:true}).getImageData(0,0,cv.width,cv.height).data;let l=0,n=0;for(let i=0;i<z.length;i+=4)if(z[i+3]>128){l+=(z[i]+z[i+1]+z[i+2])/3;n++}
    const claro=n&&l/n>205,bl=(d,i)=>{d[i]=d[i+1]=d[i+2]=255};
    return{o:claro?cambia(cv,(d,i)=>{d[i]=16;d[i+1]=21;d[i+2]=28}):cv,c:cambia(cv,(d,i)=>{const M=Math.max(d[i],d[i+1],d[i+2]),m=Math.min(d[i],d[i+1],d[i+2]),v=d[i]*.3+d[i+1]*.59+d[i+2]*.11;if((M-m<60&&v<150)||v<72)bl(d,i)}),b:cambia(cv,bl)}};
  const texto=ls=>{const o=lienzo(1,1),x=o.getContext('2d'),F='600 150px Oswald,"Arial Narrow",sans-serif';x.font=F;const w=Math.max(...ls.map(l=>x.measureText(l).width))+30;o.width=w;o.height=ls.length*168+50;x.font=F;x.fillStyle='#10151c';x.textAlign='center';x.textBaseline='middle';ls.forEach((l,i)=>x.fillText(l,o.width/2,109+i*168));const c=recorta(o),b=cambia(c,(d,i)=>{d[i]=d[i+1]=d[i+2]=255});return{o:c,c:b,b}};
  /* la marca es una sola para todos los estudios */
  let name='',logo=null,logo2=null,op=[];const todos=[];
  const prepara=()=>{const t=(name||'Tu marca').toUpperCase(),w=t.split(/\s+/);op=[texto([t])];for(let i=1;i<w.length;i++)op.push(texto([w.slice(0,i).join(' '),w.slice(i).join(' ')]))};
  const marca=()=>{if(!logo)prepara();todos.forEach(s=>s.pinta())};
  const M0='El logo solo se ve en tu pantalla, no se envía a nadie.',msg=t=>$$('.st-marca p').forEach(p=>p.textContent=t);

  /* pone un dibujo en perspectiva sobre el cuadrilátero q, píxel a píxel y con bordes suaves (el 3D del navegador los deja dentados) */
  const calca=(m,src,q,w,h)=>{const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=q,sx=x0-x1+x2-x3,sy=y0-y1+y2-y3,p1=x1-x2,p2=x3-x2,r1=y1-y2,r2=y3-y2,D=p1*r2-p2*r1,g=(sx*r2-p2*sy)/D,k=(p1*sy-sx*r1)/D;
    const a=x1-x0+g*x1,b=x3-x0+k*x3,d=y1-y0+g*y1,e=y3-y0+k*y3,A=e-y0*k,B=x0*k-b,C=b*y0-x0*e,F=y0*g-d,G=a-x0*g,H=x0*d-a*y0,I=d*k-e*g,J=b*g-a*k,K=a*e-b*d;
    const sw=src.width,sh=src.height,s=src.getContext('2d',{willReadFrequently:true}).getImageData(0,0,sw,sh).data,x=m.getContext('2d'),im=x.createImageData(w,h),o=im.data;
    for(let j=0,i=0;j<h;j++)for(let n=0;n<w;n++,i+=4){const X=n+.5,Y=j+.5,z=I*X+J*Y+K,u=(A*X+B*Y+C)/z*sw-.5,v=(F*X+G*Y+H)/z*sh-.5;if(!(u>=0&&v>=0&&u<sw-1&&v<sh-1))continue;
      const ui=u|0,vi=v|0,fu=u-ui,fv=v-vi,t=(vi*sw+ui)*4,l=t+sw*4,a0=s[t+3]*(1-fu)*(1-fv),a1=s[t+7]*fu*(1-fv),a2=s[l+3]*(1-fu)*fv,a3=s[l+7]*fu*fv,al=a0+a1+a2+a3;if(!al)continue;
      for(let c=0;c<3;c++)o[i+c]=(s[t+c]*a0+s[t+4+c]*a1+s[l+c]*a2+s[l+4+c]*a3)/al;o[i+3]=al}
    x.putImageData(im,0,0)};
  /* logos listos para una reunión: ?para=grupo-ortiz (dos marcas del mismo grupo: juntas, la primera en los espacios Platino y Oro y la otra en los demás; alto: tamaño de letra de cada versión, para elegir la que más se lee) */
  const PARA={'grupo-ortiz':[{n:'Grupo Ortiz',l:[['go-corp',330]]},{n:'Bike Shop',l:[['bike-shop',125],['bike-shop-h',97]]}]};
  const MENOR=new Set(['plata','bronce','hombro','manga','pierna','visera','camiseta','botella','guantes']);
  const solas=PARA[new URLSearchParams(location.search).get('para')]||[],[M1,M2]=solas,
    marcas=(M2?[[M1,M2],[M2,M1]].map(([a,b])=>({n:`${a.n} y ${b.n}`,a,b,d:`${a.n} en los espacios principales y ${b.n} en los demás.`})):[]).concat(solas.map(m=>({n:m.n,a:m,d:`Solo ${m.n}, en todos los espacios.`}))),elegida=n=>{$$('.st-log button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.n===n));if(!n)$$('.st-log p').forEach(p=>p.textContent='')};
  const abre=f=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const o=lienzo(i.naturalWidth,i.naturalHeight);o.getContext('2d').drawImage(i,0,0);ok(o)};i.onerror=no;i.src=`img/marcas/${f}.webp`});
  const blanco=c=>{const o=lienzo(c.width,c.height),x=o.getContext('2d');x.drawImage(c,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#fff';x.fillRect(0,0,o.width,o.height);return o};
  solas.forEach(m=>m.v=Promise.all(m.l.map(async([f,alto])=>{const [o,c]=await Promise.all([abre(f+'-o'),abre(f+'-c')]);return{o,c,b:blanco(o),alto}})));
  const elige=m=>Promise.all([m.a.v,m.b&&m.b.v]).then(([v,w])=>{logo=v;logo2=w||null;name=m.n;$$('.st-marca input').forEach(i=>i.value='');elegida(m.n);$$('.st-log p').forEach(p=>p.textContent=m.d);msg(`Mostrando ${m.n}.`);marca()}).catch(()=>msg('No se pudo cargar ese logo. Revisa la conexión y vuelve a intentarlo.'));

  E.forEach(st=>{const cfg=JSON.parse($('script',st).textContent),W0=cfg.W,Z=cfg.z,V=$('.st-v',st),C=$('.st-c',st),T=$('.st-tabs',st),tabs=$$('button',T),mk=$$('.st-mk',st),cl=$$('.st-cl',st),I=$('.st-img',st);
    let cur='',esc=1,tp,tour=null,vivo=false,t1,hecho=calm,paso=0;const listo=new Set(),dato=m=>Z[m.dataset.k].m[m.dataset.m],orden=[...Object.keys(Z).filter(Boolean),''];
    const cam=()=>{const z=Z[cur].cam,vw=V.clientWidth,vh=V.clientHeight,u=vw/W0,p=Math.min(vw/z.w,vh/z.h),k=p/u;esc=p;
      let X=vw/2-z.c[0]*p;if(cur&&W0*p>vw)X=Math.min(0,Math.max(vw-W0*p,X));C.style.transform=`translate(${X}px,${vh/2-z.c[1]*p}px) scale(${k})`;C.style.setProperty('--inv',cur?1:1/k);C.classList.toggle('cerca',!!cur);};
    const ver=()=>{const propia=!!(logo||name);mk.concat(cl).forEach(e=>e.classList.toggle('ver',propia||listo.has(e.dataset.k)));
      $$('.st-txt a',st).forEach(a=>{a.dataset.h=a.dataset.h||a.href;a.href=a.dataset.h+(name?encodeURIComponent(logo2?` Mis marcas son ${name}.`:` Mi marca es ${name}.`):'')})};
    const H0=+I.getAttribute('height'),pinta=solo=>{mk.forEach(m=>{if(solo&&m.dataset.k!==solo)return;const z=dato(m),[a,b]=z.s,X=z.q.map(p=>p[0]),Y=z.q.map(p=>p[1]),x0=Math.min(...X),y0=Math.min(...Y),bw=Math.max(...X)-x0,bh=Math.max(...Y)-y0,P=Math.min(esc*(devicePixelRatio||1),1500/Math.max(bw,bh));
      const L=(i,j)=>Math.hypot(X[i]-X[j],Y[i]-Y[j])*P,s=lienzo(Math.max(L(0,1),L(3,2)),Math.max(L(0,3),L(1,2))),x=s.getContext('2d'),f=i=>Math.min(a/i.width,b/i.height)*(z.e||1)*.98,g=c=>f(c.o)*(c.alto||1),i=((logo2&&MENOR.has(m.dataset.k)?logo2:logo)||op).reduce((p,c)=>g(c)>g(p)?c:p)[z.t],k=f(i);
      x.setTransform(s.width/a,0,0,s.height/b,0,0);x.imageSmoothingQuality='high';x.drawImage(i,(a-i.width*k)/2,(b-i.height*k)/2,i.width*k,i.height*k);
      const w=m.width=Math.ceil(bw*P)+2,h=m.height=Math.ceil(bh*P)+2;calca(m,s,z.q.map(([p,q])=>[(p-x0)*P+1,(q-y0)*P+1]),w,h);
      Object.assign(m.style,{left:(x0-1/P)/W0*100+'%',top:(y0-1/P)/H0*100+'%',width:w/P/W0*100+'%',height:h/P/H0*100+'%'})});ver()};
    const ir=k=>{cur=k;clearTimeout(t1);if(k)I.sizes='400vw';tabs.forEach(b=>{const s=b.dataset.k===k;b.setAttribute('aria-pressed',s);if(s&&T.scrollWidth>T.clientWidth)T.scrollTo({left:b.offsetLeft-T.clientWidth/2+b.offsetWidth/2,behavior:calm?'auto':'smooth'})});
      $$('.st-svg g',st).forEach(g=>g.classList.toggle('on',g.dataset.k===k));$$('.st-txt>div',st).forEach(d=>d.classList.toggle('on',d.dataset.k===k));
      listo.clear();ver();cam();clearTimeout(tp);if(k)pinta(k);tp=setTimeout(pinta,calm?0:1550);st.classList.remove('pasa');void st.offsetWidth;st.classList.add('pasa');if(k)t1=setTimeout(()=>{listo.add(k);ver()},calm?0:1900)};
    const parar=()=>{clearTimeout(tour);tour=null;st.classList.remove('tour');hecho=true};
    const sigue=()=>{if(hecho)return;st.classList.add('tour');ir(orden[paso]);if(!orden[paso++]){parar();return}tour=setTimeout(sigue,5200)};
    tabs.concat($$('.st-dot',st)).forEach(b=>b.addEventListener('click',()=>{parar();ir(b.dataset.k)}));
    if(marcas.length){const g=document.createElement('div');g.className='st-log';g.setAttribute('role','group');g.setAttribute('aria-label','Elegir el logo que se muestra');g.classList.add('wrap');
      const par=(m,k)=>['c','o'].map(t=>`<img class="${t}${k}" src="img/marcas/${m.l[0][0]}-${t}.webp" alt="">`).join('');
      g.innerHTML='<span>Elige el logo</span>'+marcas.map(m=>`<button type="button" data-n="${m.n}" aria-pressed="false" aria-label="Ver ${m.b?`${m.a.n} como marca principal y ${m.b.n} como secundaria`:`solo ${m.n}`}"${m.b?' class="dos"':''}>${m.b?`<i>${par(m.a,'')}</i><i>${par(m.b,'')}</i>`:par(m.a,'')}</button>`).join('')+'<p aria-live="polite"></p>';V.before(g);
      $$('button',g).forEach((b,i)=>b.addEventListener('click',()=>elige(marcas[i])))}
    const F=$('.st-marca',st),inp=$('input[type=text]',F),file=$('input[type=file]',F),sube=()=>V.scrollIntoView({behavior:calm?'auto':'smooth',block:'center'});
    F.addEventListener('submit',e=>{e.preventDefault();inp.blur();sube()});inp.addEventListener('focus',parar);file.addEventListener('click',parar);
    inp.addEventListener('input',()=>{name=inp.value.trim();logo=logo2=null;elegida();$$('.st-marca input[type=text]').forEach(i=>{if(i!==inp)i.value=inp.value});$$('.st-marca input[type=file]').forEach(i=>i.value='');msg(M0);marca()});
    file.addEventListener('change',()=>{const f=file.files[0];if(!f)return;const i=new Image(),u=URL.createObjectURL(f);
      i.onload=()=>{const w=i.naturalWidth||600,h=i.naturalHeight||300,k=Math.min(2,900/Math.max(w,h)),o=lienzo(w*k,h*k);o.getContext('2d').drawImage(i,0,0,o.width,o.height);logo=[versiones(o)];logo2=null;name='';$$('.st-marca input[type=text]').forEach(i=>i.value='');elegida();marca();msg('Listo: tu logo ya está en todos los espacios. No se envía a nadie.');URL.revokeObjectURL(u);sube()};
      i.onerror=()=>{msg('No pudimos leer ese archivo. Prueba con una imagen PNG, JPG o SVG.');URL.revokeObjectURL(u)};i.src=u});
    const quieto=()=>{C.style.transition='none';cam();void C.offsetWidth;C.style.transition=''};quieto();addEventListener('resize',()=>{quieto();clearTimeout(tp);tp=setTimeout(pinta,200)});todos.push({pinta});
    new IntersectionObserver(([e])=>{if(e.isIntersecting){if(!vivo){vivo=true;st.classList.add('vivo');if(!hecho)tour=setTimeout(sigue,4200)}else if(!hecho&&!tour)tour=setTimeout(sigue,900)}else if(tour){clearTimeout(tour);tour=null}},{threshold:.45}).observe(V)});
  marca();document.fonts?.load('600 150px Oswald').then(marca);if(marcas[0])elige(marcas[0]);
})();

/* calculadora */
const f=$('#calc');if(f){const m=n=>'$'+Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'.'),x=n=>(Math.round(n*10)/10).toString().replace('.',',');
  const up=()=>{const o=$('input[name=plan]:checked',f),inv=+o.dataset.v,r=+$('#races').value,ec=$('#tax').checked,exp=o.dataset.r*r,sav=inv*.7375,real=inv-sav;
    $('#rl').textContent=r;$('#cExp').innerHTML=m(exp).replace(/\./g,'<i class="pt">.</i>');$('#cInv').textContent=m(inv);$('#cSav').textContent='−'+m(sav);$('#cReal').textContent=m(real);$('.cr',f).classList.toggle('no',!ec);
    $('#cMul').textContent=`${x(exp/inv)} veces el patrocinio`+(ec?` y ${x(exp/real)} veces la inversión real`:'');
    $('#cWa').href='https://wa.me/593999877800?text='+encodeURIComponent(`Hola Sebastián, usé la calculadora de tu propuesta 2027: plan ${o.value} (${m(inv)} + IVA), ${r} ${r===1?'carrera':'carreras'}, valor de exposición estimado ${m(exp)}. Quiero conversar.`)};
  f.addEventListener('input',up);up()}
})();
