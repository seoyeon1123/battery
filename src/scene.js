/*APP*/
// ───────── 밤 거실 화면 ─────────
// 불이 모두 꺼진 방 그림 위에 물건마다의 불빛 층(d0~d4)을 겹친다. 건전지를 빌리면 그 물건의 층만 꺼진다.
// 좌표는 그림 크기 기준: 가로 화면 1376x774, 세로 화면 774x1376
const stage=$('stage'),world=$('world'),toyEl=$('toy'),tray=$('tray'),fx=$('fx'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,tallQ=matchMedia('(max-aspect-ratio:13/10)');
// at 물건 자리, tag 이름표 자리, hit 누르는 자리[x,y,너비,높이]
const V={w:{W:1376,H:774,hand:[165,184,40],toy:[604,640,1],tray:[826,636,.54],
  dev:[{at:[328,448],tag:[335,474],hit:[[222,232,310,215],[285,430,90,40]]},{at:[1062,262],tag:[1112,292],hit:[[1005,195,125,105]]},{at:[165,184],tag:[165,262],hit:[[98,112,134,146]]},{at:[909,350],tag:[985,400],hit:[[855,292,108,146]]},{at:[424,612],tag:[266,588],hit:[[306,575,192,82]]}]},
 p:{W:774,H:1376,hand:[147,467,28],toy:[330,985,1.12],tray:[512,1092,.74],
  dev:[{at:[100,765],tag:[98,812],hit:[[14,540,256,215],[50,740,110,55]]},{at:[708,590],tag:[690,436],hit:[[640,505,134,120]]},{at:[147,467],tag:[147,528],hit:[[88,402,118,128]]},{at:[596,680],tag:[598,762],hit:[[540,630,114,150]]},{at:[688,872],tag:[690,910],hit:[[605,840,166,130]]}]}};
V.s={...V.p,toy:[330,952,1.02],tray:[500,1034,.66],dev:V.p.dev.map((d,i)=>i===4?{...d,tag:[690,898]}:d)};
const TALL={'봇리 2.0':268,'코딩 크리터스':232,'피아노 아기체육관':226,'타이니러브 모빌':292};
// 받침 그림 속 구멍 자리 [가운데 x, y, 반지름 x, y] (원본 단위)
const TRAY={2:{w:278,h:144,c:[[91,42,40,17],[185,66,42,18]]},3:{w:354,h:160,c:[[87,41,40,16],[174,61,39,16],[267,84,41,17]]}},BIG={AAA:1,AA:1.1,C:1.28};
let flying=0;const air=n=>{flying+=n;stage.classList.toggle('fly',flying>0)};
let turn=0,v=V.w,k=1,ox=0,oy=0,W=0,H=0,shown=-1,inb=[],ver=[],slots=[],okAt=0,litNow=false;
const G={zs:dev.map(()=>({nod:0})),no:0};
// 소리: 파일 없이 그때그때 만든다
let ac=null,mute=false;try{mute=localStorage.getItem('battery-mute')==='1'}catch{}
function beep(f,d=.12,ty='sine',g0=.09,to=f,at=0){if(mute||!navigator.userActivation?.hasBeenActive)return;try{ac??=new AudioContext();const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+at;o.type=ty;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(to,n+d);g.gain.setValueAtTime(g0,n);g.gain.exponentialRampToValueAtTime(.0008,n+d);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+d+.02)}catch{}}
const snd={out:()=>beep(520,.1,'triangle',.08,860),plug:i=>{beep(170,.09,'square',.045,90);beep(620+i*110,.13,'triangle',.08)},off:()=>beep(320,.4,'sawtooth',.03,60),no:()=>{beep(190,.12,'square',.04,150);beep(150,.18,'square',.04,110,.12)},on:()=>[523,659,784,1047,1319].forEach((f,i)=>beep(f,.26,'triangle',.08,f,i*.085)),back:()=>beep(760,.16,'triangle',.07,420)};
const px=(e,o)=>{for(const n in o)e.style[n]=typeof o[n]==='number'?o[n]+'px':o[n]};
// 방 그림이 화면을 채우도록 크기를 맞춘다. 아래 바에 장난감이 가려지지 않게 높이를 정한다
// 휴대폰은 주소창이 접히고 펴질 때 화면 높이가 바뀐다. 처음 높이를 지켜 방이 커졌다 작아지지 않게 한다
const touch=matchMedia('(pointer:coarse)');let lockW=0,lockH=0;
function lock(){if(!touch.matches){stage.style.height='';lockW=0;return}const w=innerWidth,h=innerHeight;if(w===lockW&&Math.abs(h-lockH)<lockH*.25)return;lockW=w;lockH=h;stage.style.height='';stage.style.height=stage.clientHeight+'px'}
function size(){lock();W=stage.clientWidth;H=stage.clientHeight;const t=tallQ.matches,hud=stage.querySelector('.hud').offsetTop,nav=$('toys'),top=nav.offsetTop+nav.offsetHeight,n=t?(hud-top-70<W*1.008?V.s:V.p):V.w;stage.classList.toggle('tall',t);stage.classList.toggle('short',n===V.s);if(n!==v||!slots.length){v=n;place()}
 if(t){k=W/745;ox=Math.min(0,Math.max(W-v.W*k,W-770*k));const a=(v===V.s?408:392)*k,b=(v===V.s?1058:1150)*k,bot=hud-$('say').offsetHeight-18;oy=Math.round((top+bot)/2-(a+b)/2);if(oy+a<top)oy=bot-b;if(oy+v.H*k<H&&oy+v.H*k>H-60)oy=H-v.H*k}
 else{k=Math.max(W/v.W,H/v.H)*1.012;ox=Math.min(0,Math.max(W-v.W*k,W/2-(W/k<1180?622:688)*k));oy=Math.min(0,Math.max(H-v.H*k,hud-650*k))}
 px(world,{width:v.W,height:v.H,transform:`translate(${ox}px,${oy}px) scale(${k})`});world.classList.toggle('fade',oy>0||oy+v.H*k<H-1);tags()}
const slot=(q,c)=>{const x=(c[0]-q.w/2),y=c[1]-q.h;return{x:v.tray[0]+x*q.s,y:v.tray[1]+y*q.s,r:c[2]*q.s,ry:c[3]*q.s}};
function place(){const m=v===V.w?'w':'p';world.querySelectorAll('[data-g]').forEach(e=>{const g=JSON.parse(e.dataset.g)[m];['left','top','width','height'].forEach((n,i)=>e.style[n]=g[i]+'%')});
 $('hits').innerHTML=v.dev.map((d,i)=>d.hit.map(h=>`<i data-d="${i}" style="left:${h[0]}px;top:${h[1]}px;width:${h[2]}px;height:${h[3]}px"></i>`).join('')).join('');
 px($('hand'),{left:v.hand[0],top:v.hand[1]-v.hand[2],height:v.hand[2]*1.2});shown=-1;if(T())sync(true)}
function mkToy(){const t=toys[S.t],h=TALL[t.n]*v.toy[2],im=toyEl.querySelectorAll('img');if(t.i&&im[0].getAttribute('src')!==t.i[0]){im[0].src=t.i[0];im[1].src=t.i[1]}
 px(toyEl,{left:v.toy[0],top:v.toy[1],width:h*t.r,height:h});toyEl.dataset.t=S.t;
 // 받침: 칸마다 한 벌. 건전지는 구멍 안쪽부터 솟아 보이도록 잘라 그린다
 tray.innerHTML='';const T0=v.tray[0]+(t.b.length>1?v===V.w?24:v===V.s?-58:-44:0);slots=t.b.map((b,i)=>{const n=b[2]>2?3:2,q={...TRAY[n]};q.s=v.tray[2]*BIG[b[1]]*(t.b.length>1?.8:1);const e=document.createElement('div');e.className='base';px(e,{width:q.w*q.s,height:q.h*q.s,left:T0-q.w*q.s/2+(i-(t.b.length-1)/2)*q.w*q.s*1.1,top:v.tray[1]-q.h*q.s});e.innerHTML=`<img src="${tray.dataset['t'+n]}" alt="">`;tray.append(e);
  const cells=q.c.slice(0,b[2]).map(c=>{const p=slot(q,c),o=document.createElement('div');p.x+=T0-v.tray[0]+(i-(t.b.length-1)/2)*q.w*q.s*1.1;const bw=p.r*1.72,bh=bw*2.14;o.className='hole';px(o,{left:p.x-p.r,top:p.y+p.ry-bh*1.7,width:p.r*2,height:bh*1.7,borderRadius:`0 0 ${p.r}px ${p.r}px / 0 0 ${p.ry}px ${p.ry}px`});tray.append(o);return{o,p,bw,bh,on:false}});return{e,cells}});inb=t.b.map(()=>-1);ver=t.b.map(()=>++turn);
 $('bt').innerHTML=t.b.map((x,i)=>`<span id="bt${i}">${x[0]} <b>${x[1]} ${x[2]}개</b></span>`).join('');shown=S.t}
const bimg=(w,h)=>{const m=new Image();m.src=tray.dataset.b;m.alt='';px(m,{width:w,height:h});return m};
function put(c,drop){const m=bimg(c.bw,c.bh);px(m,{left:c.p.r-c.bw/2,bottom:-c.bh*.3});c.o.replaceChildren(m);c.on=true;if(drop&&!calm)m.animate([{transform:`translateY(${-c.bh*.32}px)`},{transform:'none',offset:.55},{transform:`translateY(${-c.bh*.07}px)`,offset:.78},{transform:'none'}],{duration:300,easing:'ease-in'})}
function spark(x,y,n,far,big=5){if(calm)return;for(let i=0;i<n;i++){const s=document.createElement('i'),a=Math.random()*6.283,d=far*(.4+Math.random()*.6),r=big*(.6+Math.random());s.className='spk';px(s,{left:x,top:y,width:r,height:r});fx.append(s);const X=Math.cos(a)*d,Y=Math.sin(a)*d*.8-far*.35;s.animate([{transform:'none',opacity:1},{transform:`translate(${X}px,${Y}px)`,opacity:1,offset:.6},{transform:`translate(${X*1.1}px,${Y+far*.35}px) scale(.3)`,opacity:0}],{duration:650+Math.random()*500,easing:'cubic-bezier(.15,.7,.4,1)'}).onfinish=()=>s.remove()}}
// 건전지가 물건에서 받침까지 포물선으로 날아간다
function launch(c,d,j,into,wait,done){const a=v.dev[d].at,dst=[c.p.x,c.p.y-c.bh*.45],f=into?a:dst,z=into?dst:a,m=bimg(c.bw,c.bh),up=into?190:130,n=14,e=q=>q<.5?2*q*q:1-(2-2*q)**2/2;m.className='bfly';if(into)air(1);px(m,{left:-c.bw/2,top:-c.bh/2});fx.append(m);
 m.animate(Array.from({length:n+1},(_,i)=>{const q=i/n,p=e(q);return{transform:`translate(${f[0]+(z[0]-f[0])*p}px,${f[1]+(z[1]-f[1])*p-Math.sin(q*Math.PI)*up}px) rotate(${(into?1-p:p)*-400}deg) scale(${1+Math.sin(q*Math.PI)*.3})`,opacity:into||i<n?1:0}}),{duration:into?760:560,delay:wait,fill:'both'}).onfinish=()=>{m.remove();if(into)air(-1);done&&done()}}
const land=()=>slots.every(b=>b.cells.every(c=>c.on));
// 상태가 바뀐 칸만 골라 움직인다. 계산은 하지 않고 S를 그대로 따른다
function sync(still){if(shown!==S.t){mkToy();still=true}if(calm)still=true;const f=bays();
 f.forEach((d,b)=>{const o=inb[b],B=slots[b];if(o===d)return;inb[b]=d;const id=ver[b]=++turn;
  if(o>=0)B.cells.forEach((c,j)=>{if(c.on&&!still)launch(c,o,j,false,j*70);c.o.replaceChildren();c.on=false});if(o>=0&&!still)snd.back();
  if(d>=0){if(still)B.cells.forEach(c=>put(c));else{snd.out();B.cells.forEach((c,j)=>launch(c,d,j,true,100+j*150,()=>{if(ver[b]!==id)return;put(c,true);snd.plug(j);spark(c.p.x,c.p.y-8,6,34);setTimeout(toy,300)}))}}
  B.e.classList.toggle('in',d>=0)});
 dev.forEach((d,i)=>{const st=off(i),b=$('d'+i),r=fits(i).r,l=world.querySelector('.l'+i);if(st!==l.classList.contains('out')){l.classList.toggle('out',st);l.classList.toggle('now',!!still);if(st&&!still)setTimeout(snd.off,260)}
  b.className=st?'stop':r==='ok'?'can':'no';b.setAttribute('aria-pressed',st);b.setAttribute('aria-label',`${d.n} ${S.h[i].join(' ')}개, ${tag(i)}`);b.lastChild.innerHTML=st?'멈춤':'<i></i>'.repeat(S.h[i][1])+S.h[i].join(' ')+'개'});
 world.classList.toggle('dim',off(3));$('hand').classList.toggle('out',off(2));toy(still);tags()}
// 건전지가 모두 꽂힌 다음에 장난감이 깨어난다
function toy(still){const go=full()&&land();if(go===litNow)return;litNow=go;document.body.classList.toggle('on',go);toyEl.setAttribute('aria-label',T().n+(go?' 켜짐':' 꺼짐'));
 if(go&&!still){snd.on();const h=toyEl.offsetHeight;spark(v.toy[0],v.toy[1]-h*.55,34,h*.95,8);toyEl.firstElementChild.animate([{transform:'none'},{transform:'scale(1.08,.88)',offset:.14},{transform:'translateY(-26%) scale(.95,1.07)',offset:.42},{transform:'translateY(0) scale(1.07,.92)',offset:.7},{transform:'none'}],{duration:820,easing:'ease-out'})}tags()}
const scene=()=>sync();
// 안 맞는 물건을 눌렀을 때: 이름표와 장난감이 고개를 젓는다
function wake(){if(calm)return;const i=G.zs.findIndex(z=>z.nod===G.no),sh=a=>[0,-a,a,-a*.6,a*.6,0].map(x=>({translate:x+'px 0'}));if(i>=0)$('d'+i).animate(sh(9),{duration:380});toyEl.firstElementChild.animate([0,-4,4,-2,2,0].map(r=>({transform:`rotate(${r}deg)`})),{duration:460})}
const pin=(b,x,y,up)=>{const w=b.offsetWidth,h=b.offsetHeight;b.style.transform=`translate(${Math.round(Math.max(6,Math.min(W-w-6,ox+x*k-w/2)))}px,${Math.round(Math.max(6,Math.min(H-h-6,oy+y*k-(up?h:0))))}px)`};
function tags(){v.dev.forEach((d,i)=>pin($('d'+i),...d.tag));const y=$('say');if(v!==V.w)y.style.transform=`translate(${Math.round((W-y.offsetWidth)/2)}px,${stage.querySelector('.hud').offsetTop-y.offsetHeight-10}px)`;else pin(y,v.toy[0],v.toy[1]-toyEl.offsetHeight-14,true);
 slots.forEach((B,i)=>{const e=$('bt'+i);e&&v!==V.w?pin(e,B.e.offsetLeft+B.e.offsetWidth/2,v.tray[1]+4):(z=>pin(e,z.offsetLeft+z.offsetWidth+14+e.offsetWidth/k/2,v.tray[1]-(slots.length>1?62:46)+i*30/k))(slots[slots.length-1].e)})}
$('tags').innerHTML=dev.map((d,i)=>`<button type="button" id="d${i}" data-d="${i}"><span>${d.n}</span><span class="q"></span></button>`).join('')+'<div id="bt"></div>';
if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!calm)stage.addEventListener('pointermove',e=>{stage.style.setProperty('--mx',(e.clientX/W-.5).toFixed(3));stage.style.setProperty('--my',(e.clientY/H-.5).toFixed(3))});
const hov=e=>{const d=e.target.closest?.('[data-d]')?.dataset.d;dev.forEach((_,i)=>$('d'+i).classList.toggle('hov',String(i)===d))};stage.addEventListener('pointerover',hov);
const mb=$('mute'),ml=()=>{mb.setAttribute('aria-pressed',!mute);mb.textContent=mute?'소리 꺼짐':'소리 켜짐'};mb.addEventListener('click',()=>{mute=!mute;try{localStorage.setItem('battery-mute',mute?'1':'0')}catch{}ml();if(!mute)snd.plug(1)});ml();
setInterval(()=>{if(!off(2)&&!document.hidden)$('hand').style.transform=`scaleX(.93) rotate(${new Date().getSeconds()*6}deg)`},1000);
rows();size();draw();size();new ResizeObserver(size).observe(stage);addEventListener('resize',size);document.fonts?.ready.then(size);
/*PV*/
/*TEST*/
if(window.TEST)window.TEST({S,draw,tap,need,T,dev,G});
