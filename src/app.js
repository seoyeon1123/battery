const dev=[{n:'TV 리모컨',stop:'TV를 못 켜요'},{n:'헤드랜턴',stop:'캄캄해요'},{n:'벽시계',stop:'그대로 멈췄어요'},{n:'무드등',stop:'불이 꺼졌어요'},{n:'게임 패드',stop:'조작이 안 돼요'}];
// 건전지 규칙: 한 칸은 한 물건에서 나온 한 벌이나 새로 산 한 벌로만 채운다
const $=i=>document.getElementById(i),D=JSON.parse($('data').textContent),toys=D.toys,KEY='battery-home';
let S={t:D.t,on:[],h:[['AAA',2],['AAA',3],['AA',1],['AA',3],['AA',2]],m:''};
try{const h=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(h)&&h.length===5&&h.every(x=>['AAA','AA','C'].includes(x[0])&&x[1]>0&&x[1]<5))S.h=h}catch{}
const josa=(w,a,c)=>w+(/[013678]$/.test(w)||(w.charCodeAt(w.length-1)-44032)%28>0?a:c);
const T=()=>toys[S.t],bays=()=>T().b.map((_,i)=>S.on.find(x=>x[1]===i)?.[0]??-1);
const sum=q=>Object.entries(q.reduce((r,[,t,c])=>(r[t]=(r[t]||0)+c,r),{})).map(([t,c])=>t+' '+c+'개').join(', ');
const sets=q=>q.map(x=>x[0]+' 칸에 '+x[1]+' '+x[2]+'개 한 벌').join(', ');
const need=()=>T().b.filter((_,i)=>bays()[i]<0),off=i=>S.on.some(x=>x[0]===i),full=()=>!need().length;
const bat=(t,f)=>`<svg class="bat${f?' flip':''}" viewBox="0 0 26 64" aria-hidden="true"><path class="tip" d="M9 0h8v6H9z"/><path class="cop" d="M2 5h22v18H2z"/><path class="blk" d="M2 23h22v39H2z"/><path class="shine" d="M6 5h4v57H6z"/><text x="14" y="18">+</text></svg>`;
// 빈 칸 기준으로 물건 i를 빌릴 수 있는지: on 빌림, ok 가능, type 규격 다름, few 한 벌이 안 됨, done 다 채움
function fits(i){if(off(i))return{r:'on'};const [t,c]=S.h[i],e=T().b.map((x,j)=>[...x,j]).filter(x=>bays()[x[3]]<0);if(!e.length)return{r:'done'};
 const same=e.filter(x=>x[1]===t);if(!same.length)return{r:'type',want:e[0][1]};
 const f=same.filter(x=>x[2]<=c).sort((x,y)=>y[2]-x[2])[0];return f?{r:'ok',bay:f[3],n:f[2]}:{r:'few',min:Math.min(...same.map(x=>x[2]))}}
const tag=i=>({on:'멈춤, 눌러서 돌려놓기',ok:'빌릴 수 있어요',type:'규격이 달라요',few:'개수가 모자라요',done:'그대로 두세요'})[fits(i).r];
function line(){if(S.m)return S.m;const n=need();
 if(!n.length)return josa(T().n,'이','가')+' 켜졌어요! 대신 '+S.on.map(x=>josa(dev[x[0]].n,'은','는')+' '+dev[x[0]].stop).join(', ')+'.';
 if(!dev.some((_,i)=>fits(i).r==='ok'))return `집에는 더 빌릴 한 벌이 없어요. ${sets(n)}을 새로 사서 넣으면 켜져요.`;
 return S.on.length?'이제 '+sets(n)+'이 더 필요해요.':'건전지가 없어요. 노란 표시가 있는 물건을 눌러 한 벌을 빌려 주세요!'}
function draw(){const t=T(),f=bays();
 $('need').textContent=sum(t.b);const all=t.b.reduce((n,x)=>n+x[2],0),got=S.on.reduce((n,x)=>n+t.b[x[1]][2],0);
 $('fill').textContent=got===all?`${all}칸을 모두 채웠어요`:got?`${all}칸 중 ${got}칸을 채웠고 ${all-got}칸이 남았어요`:`${all}칸이 모두 비어 있어요`;
 $('slots').innerHTML=t.b.map((x,i)=>`<div class="bay ${x[1]}${f[i]<0?'':' in'}" id="b${i}"><div class="well">${Array.from({length:x[2]},(_,j)=>`<span class="cell">${f[i]<0?`<i>${j%2?'−':'+'}</i>`:bat(x[1],j%2)}</span>`).join('')}</div><p><b>${x[0]} ${x[1]} ${x[2]}개</b>${f[i]<0?'비어 있음':dev[f[i]].n+'에서'}</p></div>`).join('');
 $('say').textContent=line();
 scene();
 $('undo').hidden=!S.on.length;
 $('plan').innerHTML=t.b.map((x,i)=>`<li><span>${x[0]} 칸</span><b>${f[i]<0?'새 '+x[1]+' '+x[2]+'개 한 벌':dev[f[i]].n+' '+x[2]+'개 한 벌'}</b></li>`).join('');
 $('buy').textContent=sum(need())||'없음';
 $('back').innerHTML=S.on.length?S.on.map(x=>`<li><button type="button" data-r="${x[0]}" aria-label="${dev[x[0]].n} ${t.b[x[1]][1]} ${t.b[x[1]][2]}개, 돌려놓기"><b>${dev[x[0]].n}</b> ${t.b[x[1]][1]} ${t.b[x[1]][2]}개<i></i></button></li>`).join(''):'<li><span>아직 없어요</span></li>';}
function rows(){$('rows').innerHTML=dev.map((d,i)=>`<div class="row"><span>${d.n}</span><select id="k${i}" data-i="${i}" data-f="0" aria-label="${d.n} 건전지 규격">${['AAA','AA','C'].map(x=>`<option${x===S.h[i][0]?' selected':''}>${x}</option>`).join('')}</select><select id="c${i}" data-i="${i}" data-f="1" aria-label="${d.n} 건전지 개수">${[1,2,3,4].map(x=>`<option value="${x}"${x===S.h[i][1]?' selected':''}>${x}개</option>`).join('')}</select></div>`).join('')}
function tap(i){const d=dev[i],[t,c]=S.h[i],q=fits(i),at=S.on.findIndex(x=>x[0]===i);S.m='';
 if(at>=0){S.on.splice(at,1);S.m=josa(d.n,'이','가')+' 다시 작동해요. '+T().n+'에는 '+sum(need())+'가 비었어요.';return draw()}
 if(q.r==='done'){S.m='이미 다 채웠어요. '+josa(d.n,'은','는')+' 그대로 두세요.';return draw()}
 if(q.r==='type')S.m=`${josa(d.n,'은','는')} ${t}라서 안 맞아요. 지금은 ${q.want} 칸이 비어 있어요.`;
 else if(q.r==='few')S.m=`${d.n}에는 ${t} ${c}개뿐이라 ${q.min-c}개가 모자라요. 이 건전지는 쓰지 않고, 새 ${t} ${q.min}개를 한 벌로 사야 해요.`;
 else{S.on.push([i,q.bay]);return draw()}
 draw();G.zs[i].nod=G.no=performance.now();snd.no();wake()}
document.addEventListener('click',e=>{const d=e.target.closest('[data-d]'),b=e.target.closest('[data-r]');if(b)return tap(+b.dataset.r);
 if(d){const i=+d.dataset.d;tap(i);$('d'+i).focus({preventScroll:true})}
 if(e.target.closest('[data-no]')){S.m='도어락과 화재경보기는 안전 때문에 빌리지 않아요.';draw()}});
$('undo').addEventListener('click',()=>{S.on=[];S.m='모두 돌려놓았어요. 집 안 물건이 다시 작동해요.';draw()});
$('rows').addEventListener('change',e=>{const x=e.target.dataset;S.h[x.i][x.f]=x.f==='1'?+e.target.value:e.target.value;S.on=S.on.filter(q=>q[0]!==+x.i);S.m='';try{localStorage.setItem(KEY,JSON.stringify(S.h))}catch{}draw()});
$('copy').addEventListener('click',async()=>{const tx=T().n+' ('+sum(T().b)+' 필요)\n오늘 살 것: '+$('buy').textContent+'\n돌려놓을 것: '+(S.on.map(x=>dev[x[0]].n+' '+T().b[x[1]][1]+' '+T().b[x[1]][2]+'개').join(', ')||'없음')+'\n'+location.href.split('#')[0];let ok=1;try{await navigator.clipboard.writeText(tx)}catch{ok=0}$('copy').textContent=ok?'복사했어요':'복사가 안 됐어요. 화면을 캡처해 주세요';setTimeout(()=>$('copy').textContent='목록 복사하기',2200)});
