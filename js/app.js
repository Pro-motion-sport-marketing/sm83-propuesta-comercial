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
const navA=$$('a',links),io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)navA.forEach(a=>a.classList.toggle('on',a.hash==='#'+e.target.id))}),{rootMargin:'-45% 0px -50%'});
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

/* galerías */
$$('.rail').forEach(r=>{const t=$('.rail-track',r),p=$('.prev',r),n=$('.next',r),st=()=>{p.disabled=t.scrollLeft<8;n.disabled=t.scrollLeft>t.scrollWidth-t.clientWidth-8};
  const mv=d=>t.scrollBy({left:d*t.clientWidth*.7,behavior:'smooth'});p.addEventListener('click',()=>mv(-1));n.addEventListener('click',()=>mv(1));t.addEventListener('scroll',st,{passive:true});addEventListener('resize',st);st()});
const lb=$('#lb'),lbi=$('img',lb);let set=[],k=0;
const show=i=>{k=(i+set.length)%set.length;lbi.src=set[k].dataset.full;lbi.alt=$('img',set[k]).alt};
$$('.cell').forEach(c=>c.addEventListener('click',()=>{set=$$('.cell',c.parentElement);show(set.indexOf(c));lb.showModal()}));
$('.prev',lb).addEventListener('click',()=>show(k-1));$('.next',lb).addEventListener('click',()=>show(k+1));$('.x',lb).addEventListener('click',()=>lb.close());
lb.addEventListener('click',e=>{if(e.target===lb)lb.close()});lb.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(k-1);if(e.key==='ArrowRight')show(k+1)});

/* estudio del auto: cámara, luces y marca en perspectiva */
(()=>{const st=$('#estudio');if(!st)return;const V=$('#stV'),C=$('#stC'),tabs=$$('.st-tabs button',st),W0=3280;
  /* c: centro, w/h: encuadre, q: esquinas del panel en la foto, s: lienzo */
  const Z={'':{c:[1590,1075],w:2800,h:1500},
    platino:{c:[850,1000],w:660,h:690,q:[[718,850],[930,968],[930,1118],[738,985]],s:[420,260]},
    oro:{c:[2420,1115],w:760,h:560,q:[[2262,1130],[2556,1070],[2616,1128],[2350,1206]],s:[420,130]},
    plata:{c:[520,850],w:400,h:450,q:[[458,806],[566,876],[553,913],[472,866]],s:[260,120]},
    bronce:{c:[1950,920],w:560,h:470,q:[[1872,884],[2040,863],[2064,924],[1926,948]],s:[270,120]}};
  let cur='',brand=null,name='',tour=null,vivo=false,t1;
  const h3d=(q,w,h)=>{const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=q,dx1=x1-x2,dx2=x3-x2,sx=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,sy=y0-y1+y2-y3,d=dx1*dy2-dx2*dy1,g=(sx*dy2-dx2*sy)/d,k=(dx1*sy-sx*dy1)/d;
    return `matrix3d(${[(x1-x0+g*x1)/w,(y1-y0+g*y1)/w,0,g/w,(x3-x0+k*x3)/h,(y3-y0+k*y3)/h,0,k/h,0,0,1,0,x0,y0,0,1].map(n=>+n.toFixed(9)).join()})`};
  const cam=()=>{const z=Z[cur],vw=V.clientWidth,vh=V.clientHeight,u=vw/W0,p=Math.min(vw/z.w,vh/z.h),k=p/u;
    C.style.transform=`translate(${vw/2-z.c[0]*p}px,${vh/2-z.c[1]*p}px) scale(${k})`;C.style.setProperty('--inv',cur?1:1/k);C.classList.toggle('cerca',!!cur);
    $$('.st-mk',st).forEach(m=>{const z=Z[m.dataset.k];m.style.transform=h3d(z.q.map(([x,y])=>[x*u,y*u]),z.s[0],z.s[1])})};
  /* recorta márgenes vacíos o blancos; si el logo es blanco sobre transparente lo pasa a oscuro */
  const trim=cv=>{const x=cv.getContext('2d',{willReadFrequently:true}),{width:w,height:h}=cv,im=x.getImageData(0,0,w,h),d=im.data;let a=w,b=h,c=0,e=0,l=0,n=0,tr=0;
    for(let i=0;i<d.length;i+=4){if(d[i+3]<128)tr++;else{l+=(d[i]+d[i+1]+d[i+2])/3;n++}}
    const claro=tr>w*h*.05&&n&&l/n>205;if(claro){for(let i=0;i<d.length;i+=4){d[i]=16;d[i+1]=21;d[i+2]=28}x.putImageData(im,0,0)}
    for(let y=0;y<h;y++)for(let q=0;q<w;q++){const i=(y*w+q)*4;if(d[i+3]>24&&Math.min(d[i],d[i+1],d[i+2])<238){if(q<a)a=q;if(q>c)c=q;if(y<b)b=y;if(y>e)e=y}}
    if(c<=a||e<=b)return cv;const o=document.createElement('canvas');o.width=c-a+1;o.height=e-b+1;o.getContext('2d').drawImage(cv,-a,-b);return o};
  const texto=ls=>{const o=document.createElement('canvas'),x=o.getContext('2d'),F='600 150px Oswald,"Arial Narrow",sans-serif';x.font=F;o.width=Math.max(...ls.map(l=>x.measureText(l).width))+30;o.height=ls.length*168+50;x.font=F;x.fillStyle='#10151c';x.textAlign='center';x.textBaseline='middle';ls.forEach((l,i)=>x.fillText(l,o.width/2,109+i*168));return trim(o)};
  const pinta=()=>{const t=(name||'Tu marca').toUpperCase(),w=t.split(/\s+/),op=[texto([t])];for(let i=1;i<w.length;i++)op.push(texto([w.slice(0,i).join(' '),w.slice(i).join(' ')]));
    $$('.st-mk',st).forEach(m=>{const [a,b]=Z[m.dataset.k].s,R=4;m.width=a*R;m.height=b*R;m.style.width=a+'px';m.style.height=b+'px';const f=i=>Math.min(a*R/i.width,b*R/i.height),i=brand||op.reduce((p,c)=>f(c)>f(p)?c:p),k=f(i);
      const x=m.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,(a*R-i.width*k)/2,(b*R-i.height*k)/2,i.width*k,i.height*k)});ver()};
  const ver=()=>{const propia=!!(brand||name);$$('.st-mk,.st-cl',st).forEach(e=>e.classList.toggle('ver',propia||e.dataset.k===cur&&e.dataset.listo==='1'));
    $$('.st-txt a',st).forEach(a=>{a.dataset.h=a.dataset.h||a.href;a.href=a.dataset.h+(name?encodeURIComponent(` Mi marca es ${name}.`):'')})};
  const barrido=()=>{st.classList.remove('pasa');void st.offsetWidth;st.classList.add('pasa')};
  const ir=k=>{cur=k;clearTimeout(t1);tabs.forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));$$('.st-svg g',st).forEach(g=>g.classList.toggle('on',g.dataset.k===k));$$('.st-txt>div',st).forEach(d=>d.classList.toggle('on',d.dataset.k===k));
    $$('.st-mk,.st-cl',st).forEach(e=>e.dataset.listo='0');ver();cam();barrido();if(k)t1=setTimeout(()=>{$$(`.st-mk[data-k=${k}],.st-cl[data-k=${k}]`,st).forEach(e=>e.dataset.listo='1');ver()},calm?0:1900)};
  const orden=['platino','oro','plata','bronce',''];
  let hecho=calm,paso=0;const parar=()=>{clearTimeout(tour);tour=null;st.classList.remove('tour');hecho=true};
  const sigue=()=>{if(hecho)return;st.classList.add('tour');ir(orden[paso]);if(!orden[paso++]){parar();return}tour=setTimeout(sigue,5200)};
  tabs.concat($$('.st-dot',st)).forEach(b=>b.addEventListener('click',()=>{parar();ir(b.dataset.k)}));
  $('#stForm').addEventListener('submit',e=>{e.preventDefault();$('#stIn').blur();V.scrollIntoView({behavior:calm?'auto':'smooth',block:'center'})});
  const inp=$('#stIn'),file=$('#stFile'),msg=$('#stMsg'),m0=msg.textContent;
  inp.addEventListener('focus',parar);file.addEventListener('click',parar);
  inp.addEventListener('input',()=>{name=inp.value.trim();brand=null;file.value='';msg.textContent=m0;pinta()});
  file.addEventListener('change',()=>{const f=file.files[0];if(!f)return;const i=new Image(),u=URL.createObjectURL(f);
    i.onload=()=>{const w=i.naturalWidth||600,h=i.naturalHeight||300,k=Math.min(2,900/Math.max(w,h)),o=document.createElement('canvas');o.width=Math.max(1,w*k);o.height=Math.max(1,h*k);o.getContext('2d').drawImage(i,0,0,o.width,o.height);brand=trim(o);pinta();msg.textContent='Listo: tu logo ya está en los cuatro espacios. No se envía a nadie.';URL.revokeObjectURL(u);V.scrollIntoView({behavior:calm?'auto':'smooth',block:'center'})};
    i.onerror=()=>{msg.textContent='No pudimos leer ese archivo. Prueba con una imagen PNG, JPG o SVG.';URL.revokeObjectURL(u)};i.src=u});
  C.style.transition='none';cam();pinta();requestAnimationFrame(()=>requestAnimationFrame(()=>C.style.transition=''));
  document.fonts?.load('600 150px Oswald').then(pinta);
  addEventListener('resize',()=>{C.style.transition='none';cam();void C.offsetWidth;C.style.transition=''});
  new IntersectionObserver(([e])=>{if(e.isIntersecting){if(!vivo){vivo=true;st.classList.add('vivo');if(!hecho)tour=setTimeout(sigue,calm?0:4200)}else if(!hecho&&!tour)tour=setTimeout(sigue,900)}else if(tour){clearTimeout(tour);tour=null}},{threshold:.45}).observe(V);
})();

/* espacios por nivel */
const zn=$('#zones');$$('.zf button').forEach(b=>b.addEventListener('click',()=>{const z=b.dataset.z;$$('.zf button').forEach(x=>x.setAttribute('aria-pressed',x===b));
  z?zn.dataset.f=z:delete zn.dataset.f;$$('[data-z]',zn).forEach(x=>x.classList.toggle('is',x.dataset.z===z))}));

/* calculadora */
const f=$('#calc');if(f){const m=n=>'$'+Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'.'),x=n=>(Math.round(n*10)/10).toString().replace('.',',');
  const up=()=>{const o=$('input[name=plan]:checked',f),inv=+o.dataset.v,r=+$('#races').value,ec=$('#tax').checked,exp=o.dataset.r*r,sav=inv*.7375,real=inv-sav;
    $('#rl').textContent=r;$('#cExp').innerHTML=m(exp).replace(/\./g,'<i class="pt">.</i>');$('#cInv').textContent=m(inv);$('#cSav').textContent='−'+m(sav);$('#cReal').textContent=m(real);$('.cr',f).classList.toggle('no',!ec);
    $('#cMul').textContent=`${x(exp/inv)} veces el patrocinio`+(ec?` y ${x(exp/real)} veces la inversión real`:'');
    $('#cWa').href='https://wa.me/593999877800?text='+encodeURIComponent(`Hola Sebastián, usé la calculadora de tu propuesta 2027: plan ${o.value} (${m(inv)} + IVA), ${r} ${r===1?'carrera':'carreras'}, valor de exposición estimado ${m(exp)}. Quiero conversar.`)};
  f.addEventListener('input',up);up()}
})();
