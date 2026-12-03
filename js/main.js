/* Escala Viva — animações e conteúdo dinâmico */
(() => {
const N=36, $=s=>document.querySelector(s);
const setF=(el,i)=>{i=((Math.round(i)%N)+N)%N;if(el._f===i)return i;el._f=i;el.style.backgroundPosition=(i%6)*20+'% '+Math.floor(i/6)*20+'%';return i};
const pad=n=>String(n+1).padStart(2,'0');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const prog=el=>{const r=el.getBoundingClientRect();return clamp(-r.top/(r.height-innerHeight))};
const vis=el=>{const r=el.getBoundingClientRect();return clamp((innerHeight-r.top)/(innerHeight+r.height))};

/* conteúdo */
const mods=[
 ['Primeiros acordes e ritmo','Postura, afinação, acordes abertos e levadas que soam bem desde a primeira semana.',8],
 ['Palhetada e precisão','Alternada, econômica e abafada, com metrônomo e riffs para fixar cada movimento.',8],
 ['Pentatônica e primeiros solos','Os cinco desenhos ligados no braço inteiro e as frases que todo guitarrista usa.',9],
 ['Campo harmônico no braço','Por que os acordes combinam, como montar progressões e achar o tom de uma música.',7],
 ['Técnicas de solo','Legato, bends afinados, vibrato, tapping e alavanca usados com intenção.',9],
 ['Improviso e composição','Criar riffs e solos próprios, gravar ideias e montar o seu primeiro tema.',7]];
$('#mods').innerHTML=mods.map((m,i)=>`<article class="mod rv"><div class="n"><span>Módulo ${i+1}</span><em>${m[2]} aulas</em></div><h3>${m[0]}</h3><p>${m[1]}</p></article>`).join('');
const faq=[
 ['Preciso saber tocar alguma coisa?','Não. O primeiro módulo parte do zero: como segurar a guitarra, afinar e fazer os primeiros acordes.'],
 ['Serve para violão?','A maior parte do conteúdo sim, mas técnicas como bends largos, alavanca e timbre são pensadas para guitarra elétrica.'],
 ['Quanto tempo por dia eu preciso?','Com 20 a 30 minutos de prática focada por dia já dá para seguir o curso no ritmo sugerido.'],
 ['Como funciona a garantia?','Você tem 7 dias a partir da compra para pedir o reembolso integral, sem precisar justificar.'],
 ['Por quanto tempo tenho acesso?','Um ano de acesso a todas as aulas, materiais e encontros ao vivo, renovável depois.']];
$('#faq').innerHTML=faq.map(f=>`<details><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join('');


/* guitarras voando atrás do conteúdo */
const fly=$('#fly'), fl=[];
function makeFly(){
 fly.innerHTML='';fl.length=0;
 const W=innerWidth,H=innerHeight,count=W<600?1:W<1024?2:3;
 for(let k=0;k<count;k++){
  const d=.45+Math.random()*.75, el=document.createElement('div');
  el.className='fb '+(k%2?'i-sm':'t-sm');
  const s=Math.round((W<600?62:96)*d*1.25);
  el.style.setProperty('--s',s+'px');
  el.style.opacity=(.35+d*.55).toFixed(2);
  if(d<.6)el.style.filter='blur(1.5px)';
  fly.appendChild(el);
  const a=Math.random()*Math.PI*2, sp=(18+Math.random()*30)*d;
  fl.push({el,d,s,x:Math.random()*W,y:Math.random()*H,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:Math.random()*360,vr:(Math.random()-.5)*30,f:Math.random()*N,fps:7+Math.random()*7});
 }
}
if(!reduce)makeFly();
let rw=innerWidth;addEventListener('resize',()=>{if(Math.abs(innerWidth-rw)>80&&!reduce){rw=innerWidth;makeFly()}});

/* revelar ao entrar na tela */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.rv').forEach((el,i)=>{el.style.transitionDelay=(el.classList.contains('mod')?(i%3)*90:0)+'ms';io.observe(el)});

/* loop principal */
const hg=$('#hg'),fg=$('#fg'),tg=$('#tg'),pg=$('#pg'),nav=$('#nav'),bar=$('#bar'),wipe=$('#wipe');
const steps=[...document.querySelectorAll('.step')],flip=$('#curso'),turn=$('#turn'),prof=$('#professor');
let last=performance.now(),lastY=scrollY,idle=0,vel=0,stepOn=0;

function tick(now){
 const dt=Math.min(.05,(now-last)/1000);last=now;
 const y=scrollY,dy=y-lastY;lastY=y;
 vel+=(dy-vel)*.2;
 idle+=dt*(reduce?0:10);
 const H=innerHeight,W=innerWidth;

 /* hero: gira com o scroll e sozinho em ritmo de flipbook */
 setF(hg,idle+y/14);
 hg.style.setProperty('--r',(-28+y*.04)+'deg');

 /* trecho fixo do curso: scroll controla o quadro */
 const p=prog(flip);setF(fg,p*N*2.999);
 fg.style.transform=`rotate(${-14+p*28}deg) scale(${.92+Math.sin(p*Math.PI)*.12})`;
 const s=Math.min(2,Math.floor(p*3));
 if(s!==stepOn){steps[stepOn].classList.remove('on');steps[s].classList.add('on');stepOn=s}

 /* virada branco → marrom */
 const t=prog(turn), tc=clamp((t-.2)/.45), e=tc*tc*(3-2*tc);
 wipe.style.clipPath=`circle(${(e*75).toFixed(2)}% at 50% 50%)`;
 document.body.style.background=tc>=1||turn.getBoundingClientRect().bottom<H?'rgb(74,40,24)':'#fff';
 setF(tg,idle*.6+t*N*2);
 tg.style.transform=`translate(-50%,-50%) rotate(${-90+t*120}deg) scale(${.35+t*.75})`;
 tg.style.opacity=clamp(t*4);
 nav.classList.toggle('dk',tc>.5);
 nav.classList.toggle('on',y>40);
 bar.style.width=(y/(document.documentElement.scrollHeight-H)*100)+'%';

 /* foto-quadro do professor */
 const pv=vis(prof);
 if(pv>0&&pv<1)setF(pg,idle*.5+pv*N*1.5);

 /* guitarras voando: scroll empurra, acelera o giro e folheia os quadros */
 for(const g of fl){
  g.x+=g.vx*dt; g.y+=g.vy*dt-vel*g.d*.55;
  g.r+=g.vr*dt+vel*.12*(g.vr>0?1:-1);
  g.f+=g.fps*dt+Math.abs(vel)*.08;
  const m=g.s*2.6;
  if(g.x<-m)g.x=W+m*.5;else if(g.x>W+m)g.x=-m*.5;
  if(g.y<-m*1.4)g.y=H+m;else if(g.y>H+m*1.4)g.y=-m;
  g.el.style.transform=`translate3d(${g.x}px,${g.y}px,0) rotate(${g.r}deg)`;
  setF(g.el,g.f);
 }
 requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
$('#buy').addEventListener('click',e=>{if($('#buy').getAttribute('href')==='#')e.preventDefault()});
})();
