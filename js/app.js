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
