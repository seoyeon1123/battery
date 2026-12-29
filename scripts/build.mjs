// 정적 페이지 생성: node scripts/build.mjs  (SITE_URL=https://주소/경로)
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import * as esbuild from 'esbuild';
const R=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),rd=f=>fs.readFileSync(path.join(R,f),'utf8'),js=f=>JSON.parse(rd(f));
const SITE=(process.env.SITE_URL||'http://localhost:8080').replace(/\/$/,''),BASE=new URL(SITE).pathname.replace(/\/$/,'');
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const toys=js('data/toys.json');let G=null;try{G=js('data/genrank.json')}catch{console.warn('GenRank 데이터 없음: 안내 문구로 대신합니다')}
const sum=q=>Object.entries(q.reduce((r,[,t,c])=>(r[t]=(r[t]||0)+c,r),{})).map(([t,c])=>`${t} ${c}개`).join(', ');
const josa=(w,a,c)=>w+(/[013678]$/.test(w)||(w.charCodeAt(w.length-1)-44032)%28>0?a:c);
const week=G&&new Date(G.week+'T00:00:00Z').toLocaleDateString('ko-KR',{timeZone:'UTC',year:'numeric',month:'long',day:'numeric'});
const need=t=>`${t.n}에는 ${sum(t.b)}가 필요합니다. ${t.b.map(b=>b.join(' ')+'개').join(', ')}입니다.`;
const src=t=>`출처: <a href="https://www.genrank.com/ko-kr/q/${t.q}">GenRank.com</a>, ${week} 주 답변.`;
function data(t){if(!G)return `<p class="empty">이번 주 AI 답을 아직 읽지 못했습니다. 건전지 규격은 제조사 설명서 기준이라 그대로 쓸 수 있습니다.</p>`;
 const [a,s]=G.toys[t.slug]||[0,0];
 return `<p class="lead">${a?`${josa(t.n,'이','가')} 나온 AI 답 ${a}개 중 건전지가 필요하다고 말한 답은 ${s}개였습니다.`:`이번 주에는 ${josa(t.n,'이','가')} 나온 AI 답이 없었습니다.`}</p>
 <div class="cnt" style="--n:${G.ai.length}" role="img" aria-label="AI별로 답 ${G.questions}개 중 건전지나 충전을 언급한 수. ${G.ai.map(x=>x[0]+' '+x[1]).join(', ')}">${G.ai.map(([n,c,f])=>`<div class="col"><div class="wins">${Array.from({length:G.questions},(_,i)=>`<i class="${i>=c?'':i<f?'hit':'yes'}"></i>`).join('')}</div><b>${c}</b><span>${esc(n)}</span></div>`).join('')}</div>
 <p>장난감 질문 ${G.questions}개를 AI ${G.ai.length}곳에 물은 답입니다. 건전지나 충전을 언급한 답이 ${G.mention}개, <b class="r">규격과 개수까지 모두 알려 준 답은 ${G.full}개</b>입니다.</p>
 <small>건전지가 필요 없는 장난감이 나온 답도 섞여 있습니다. ${src(t)} AI가 언급한 기록이며 품질 순위가 아닙니다.</small>`}
function page(i,home){const t=toys[i],url=SITE+(home?'/':`/toys/${t.slug}/`),title=home?'건전지 별매: 장난감 건전지, 집에서 빌릴 수 있을까?':`${t.n} 건전지 규격과 개수: ${sum(t.b)} | 건전지 별매`,desc=home?'AI가 권한 장난감에 건전지가 몇 개 필요한지 확인하고, 집 안 물건에서 한 벌을 빌리면 무엇이 멈추는지 눌러 보세요.':`${need(t)} 집 안 물건에서 한 벌을 빌리면 무엇이 멈추는지 눌러 보고, 오늘 살 건전지 목록을 받으세요.`,og=`${SITE}/og/${home?'home':t.slug}.png`;
 const ld={'@context':'https://schema.org','@type':'FAQPage',mainEntity:[{'@type':'Question',name:`${t.n}에는 어떤 건전지가 몇 개 필요한가요?`,acceptedAnswer:{'@type':'Answer',text:need(t)}}]};
 return `<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:locale" content="ko_KR"><meta property="og:site_name" content="건전지 별매"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${BASE}/icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@700&family=IBM+Plex+Sans+KR:wght@400;500;600&display=swap"><link rel="stylesheet" href="${BASE}/style.css">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g,'\\u003c')}</script></head><body>
<main><section id="stage" aria-label="밤 거실. 물건을 누르면 건전지를 빌립니다">${world(t)}<div id="tags"></div>
<header><p class="brand">${home?'건전지 별매':`<a href="${BASE}/">건전지 별매</a>`}</p><h1>${home?'AI가 권한 이 장난감, <br>오늘 밤에 켤 수 있을까요?':`${t.n}에 ${sum(t.b)}, <br>오늘 밤에 켤 수 있을까요?`}</h1></header>
<nav id="toys" aria-label="장난감 고르기">${toys.map((x,j)=>`<a href="${BASE}/toys/${x.slug}/"${i===j?' aria-current="page"':''}><img src="${IMG(x.slug)}" width="88" height="88" alt=""><span><b>${x.n}</b>${sum(x.b)}</span></a>`).join('')}</nav>
<p id="say" aria-live="polite"><noscript>물건을 눌러 보려면 자바스크립트를 켜 주세요.</noscript></p>
<div class="hud"><div class="h1b"><h2>빌린 건전지</h2><ul id="back"><li><span>아직 없어요</span></li></ul><button id="undo" type="button" hidden>모두 돌려놓기</button></div><div class="h2b"><h2>사야 할 건전지</h2><p id="buy">${sum(t.b)}</p><button id="copy" type="button">목록 복사하기</button></div></div>
<button id="keep" type="button" data-no="1">도어락과 화재경보기는 빌리지 않아요</button><button id="mute" type="button"></button><a class="down" href="#gap">AI 추천의 빈틈 보기</a></section>
<section class="gap data" id="gap"><h2>AI 추천의 빈틈</h2><div>${data(t)}</div></section>
<section class="more"><details><summary>건전지 넣는 자리<span id="fill"></span></summary><div><p>필요한 건전지: <b id="need">${sum(t.b)}</b></p><div id="slots">${t.b.map(b=>`<p>${b.join(' ')}개</p>`).join('')}</div><ul id="plan">${t.b.map(b=>`<li><span>${b[0]} 칸</span><b>새 ${b[1]} ${b[2]}개 한 벌</b></li>`).join('')}</ul></div></details>
<details class="rule"><summary>안전하게 쓰는 법<span>한 칸에는 한 벌만</span></summary><div><p>${need(t)}</p><p>새것과 쓰던 것, 종류가 다른 건전지는 섞지 않습니다. 그래서 한 칸은 한 물건에서 나온 한 벌이나 새로 산 한 벌로만 채웁니다. 충전지와 일반 건전지도 섞지 말고, 교체는 어른이 해 주세요. 도어락과 화재경보기는 안전 때문에 빌리지 않습니다.</p><small><b>${t.w||'설명서로 확인한 값'}</b> 장난감 규격과 개수: <a href="${esc(t.s[1])}">${t.s[0]}</a>${t.x?'. '+t.x:''}</small><small>화면 속 장난감은 이해를 돕는 그림이라 실제 제품과 생김새가 다릅니다.</small></div></details>
<details><summary>우리 집 물건 맞추기<span>처음 개수는 예시</span></summary><div><div id="rows"></div><small><b>확인되지 않은 예시 값</b> 집 안 물건의 규격과 개수입니다. 뚜껑을 열어 보고 맞추면 다음에 올 때도 기억합니다.</small></div></details></section></main>
<footer>AI 답변 데이터 출처: <a href="https://www.genrank.com">GenRank.com</a></footer>
<script type="application/json" id="data">${JSON.stringify({t:i,toys:toys.map(x=>({n:x.n,b:x.b,r:+(GEO[x.slug][0]/GEO[x.slug][1]).toFixed(4),...(process.env.PREVIEW_IMG&&home?{i:[RM(x.slug+'-0'),RM(x.slug+'-1')]}:{})}))}).replace(/</g,'\\u003c')}</script><script src="${BASE}/app.js"></script></body></html>`}
const GEO=js('src/room/geo.json'),RM=(f)=>process.env.PREVIEW_IMG?'data:image/webp;base64,'+fs.readFileSync(path.join(R,`src/room/${f}.webp`)).toString('base64'):`${BASE}/room/${f}.webp`;
// 방 그림: 세로 화면과 가로 화면이 다른 그림을 쓴다
const pic=(f,c,alt='')=>`<picture><source media="(max-aspect-ratio:13/10)" srcset="${RM('p-'+f)}"><img class="${c}" src="${RM('w-'+f)}" alt="${alt}"${GEO.w[f]?` data-g='${JSON.stringify({w:GEO.w[f],p:GEO.p[f]})}' style="left:${GEO.w[f][0]}%;top:${GEO.w[f][1]}%;width:${GEO.w[f][2]}%;height:${GEO.w[f][3]}%"`:''}></picture>`;
const world=t=>`<div id="world">${pic('off','room','밤 거실. 벽시계, TV, 무드등, 헤드랜턴, 게임 패드가 있습니다')}${[3,0,2,1,4].map(i=>pic('d'+i,'lt l'+i)).join('')}<i id="hand"></i><div id="hits" aria-hidden="true"></div><div id="toy" role="img" aria-label="${t.n} 꺼짐"><div><img src="${RM(t.slug+'-0')}" alt=""><img src="${RM(t.slug+'-1')}" alt=""></div></div><div id="tray" data-t2="${RM('tray2')}" data-t3="${RM('tray3')}" data-b="${RM('bat')}"></div><div id="fx"></div></div>`;
const IMG=s=>process.env.PREVIEW_IMG?'data:image/webp;base64,'+fs.readFileSync(path.join(R,`src/img/${s}.webp`)).toString('base64'):`${BASE}/img/${s}.webp`;
const JS=(await esbuild.build({stdin:{contents:rd('src/scene.js').replace('/*APP*/',()=>rd('src/app.js')).replace('/*PV*/',()=>process.env.PREVIEW?'if(window.PV)window.PV({S,draw});':'').replace('/*TEST*/',()=>process.env.TEST_JS?fs.readFileSync(process.env.TEST_JS,'utf8'):''),loader:'js'},minify:!process.env.DEBUG,format:'iife',target:'es2020',write:false,legalComments:'none'})).outputFiles[0].text;
const out=process.env.OUT_DIR||path.join(R,'dist'),w=(f,s)=>{const p=path.join(out,f);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,s)};
fs.rmSync(out,{recursive:true,force:true,maxRetries:3});
w('index.html',page(0,true));toys.forEach((t,i)=>w(`toys/${t.slug}/index.html`,page(i)));
w('404.html',`<!DOCTYPE html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>페이지를 찾지 못했습니다 | 건전지 별매</title><link rel="stylesheet" href="${BASE}/style.css"><body><section class="nf"><div><h1>페이지를 찾지 못했습니다</h1><p>장난감 주소가 바뀌었을 수 있습니다. <a href="${BASE}/">처음 화면에서 장난감 고르기</a></p></div></section></body></html>`);
w('style.css',rd('src/style.css'));w('app.js',JS);
w('icon.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path fill="#1c1316" d="M0 0h64v64H0z"/><path fill="#cfc7ba" d="M26 6h12v7H26z"/><path fill="#dc8a3f" d="M18 12h28v16H18z"/><path fill="#fbeedb" d="M18 28h28v30H18z"/></svg>');
const urls=['/',...toys.map(t=>`/toys/${t.slug}/`)];
w('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u=>`<url><loc>${SITE}${u}</loc></url>`).join('')}</urlset>`);
w('robots.txt',`User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
fs.cpSync(path.join(R,'src/room'),path.join(out,'room'),{recursive:true,filter:f=>!f.endsWith('.json')});
fs.cpSync(path.join(R,'src/img'),path.join(out,'img'),{recursive:true});
for(const f of fs.existsSync(path.join(R,'src/og'))?fs.readdirSync(path.join(R,'src/og')):[]){fs.mkdirSync(path.join(out,'og'),{recursive:true});fs.copyFileSync(path.join(R,'src/og',f),path.join(out,'og',f))}
// 미리보기 한 장: PREVIEW=파일경로
if(process.env.PREVIEW){process.env.PREVIEW_IMG='1';const cut=(h,c)=>h.match(c==='data'?/<section class="gap data"[\s\S]*?<\/section>/:/<details class="rule">[\s\S]*?<\/details>/)[0],P=toys.map((t,i)=>{const h=page(i);return{h:h.match(/<h1>[\s\S]*?<\/h1>/)[0].slice(4,-5),d:cut(h,'data'),r:cut(h,'rule')}});
 let h=page(0,true).replace(/<link rel="(canonical|icon)"[^>]*>|<meta property[^>]*>|<meta name="twitter[^>]*>|<script type="application\/ld[\s\S]*?<\/script>/g,'').replace(/<title>[^<]*<\/title><meta name="description"[^>]*>/,'<title>건전지 별매 밤 거실</title><meta name="claude:search" content="장난감이 켜질 때까지 밤 거실의 물건을 눌러 건전지 한 벌씩 빌리는 한국어 웹 서비스 시안. 물건을 빌릴 때마다 무드등, TV, 헤드랜턴 불빛이 꺼져 방이 어두워진다. 건전지 계산기, 인터랙티브 일러스트.">').replace(/<link rel="stylesheet" href="[^h][^"]*style.css">/,()=>'<style>'+rd('src/style.css')+'</style>');
 h=h.replace(/<script src="[^"]*app.js"><\/script>/,()=>`<script>window.PV=({S,draw})=>{const PV=${JSON.stringify(P).replace(/</g,'\\u003c')};document.querySelectorAll('#toys a').forEach((a,i)=>a.addEventListener('click',e=>{e.preventDefault();S.t=i;S.on=[];S.m='';document.querySelector('h1').innerHTML=PV[i].h;document.querySelector('.data').outerHTML=PV[i].d;document.querySelector('.rule').outerHTML=PV[i].r;document.querySelectorAll('#toys a').forEach((x,j)=>j===i?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current'));draw()}))}</script><script>${JS.replace(/<\/script/g,'<\\/script')}</script>`);fs.writeFileSync(process.env.PREVIEW,h)}
console.log('완료:',urls.length,'페이지');
