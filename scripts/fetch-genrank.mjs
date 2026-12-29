// GenRank API v2에서 답변을 받아 집계만 저장한다. 답변 원문은 저장하지 않는다.
// GENRANK_API_KEY=... node scripts/fetch-genrank.mjs
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const NAME={'serpapi/google-ai-overview':'구글 AI 개요','serpapi/naver-ai-mode':'네이버 AI탭','serpapi/naver-ai-overview':'네이버 AI 브리핑'},SHORT={anthropic:'Claude',google:'Gemini',openai:'ChatGPT'};
export const MENTION=/전지|배터리|충전|별매|LR44|\bAAA?\b/i,SPEC=/\bAAA?\b|LR\d+|[CD]형/i,COUNT=/(?:AAA?|LR\d+|[CD]형|건전지|배터리)[^.\n]{0,12}?\d+\s*개|\d+\s*개[^.\n]{0,8}(?:건전지|배터리|AAA?)/i;
// 장난감 이름이 나온 줄과 그 아래 딸린 줄만 본다. 옆에 있는 다른 제품 설명은 세지 않는다.
const about=(x,n)=>{const L=x.split('\n'),ind=l=>l.match(/^\s*/)[0].length,out=[];L.forEach((l,i)=>{if(!n.test(l))return;const h=/^\s*#/.test(l);let j=i+1;while(j<L.length&&(h?!/^\s*#/.test(L[j]):L[j].trim()&&ind(L[j])>ind(l)))j++;out.push(L.slice(i,j).join('\n'))});return out};
export function tally(results,toys){const ai={},r={week:'',method:'api',questions:results.length,answers:0,mention:0,full:0,ai:[],toys:Object.fromEntries(toys.map(t=>[t.slug,[0,0]]))};
 for(const q of results){r.week=q.week_start>r.week?q.week_start:r.week;const names=Object.fromEntries((q.models||[]).map(m=>[m.model_id,m.name]));
  for(const a of q.responses||[]){const x=(a.response_text||'').replace(/\(https?:[^)]*\)/g,'');if(!x)continue;const c=ai[a.model_id]??=[NAME[a.model_id]||SHORT[a.model_id.split('/')[0]]||names[a.model_id]||a.model_id,0,0];r.answers++;
   if(MENTION.test(x)){r.mention++;c[1]++;if(SPEC.test(x)&&COUNT.test(x)){r.full++;c[2]++}}
   for(const t of toys){const n=new RegExp(t.alias,'i');if(!n.test(x))continue;r.toys[t.slug][0]++;if(about(x,n).some(p=>MENTION.test(p)))r.toys[t.slug][1]++}}}
 r.ai=Object.values(ai).sort((a,b)=>b[1]-a[1]||a[2]-b[2]);return r}
async function main(){const R=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),key=process.env.GENRANK_API_KEY;if(!key)throw Error('GENRANK_API_KEY가 없습니다');
 const get=async u=>{let r;for(let n=0;n<3;n++){r=await fetch('https://www.genrank.com/api/v2/'+u,{headers:{Authorization:'Bearer '+key},signal:AbortSignal.timeout(30000)});if(r.status!==429&&r.status!==503)break;await new Promise(f=>setTimeout(f,1000*Math.min(90,+r.headers.get('retry-after')||30)))}
  if(!r.ok)throw Error(`${u.split('?')[0]}: ${r.status} ${(await r.json().catch(()=>({}))).code||''}`);return r.json()};
 // 두 장난감 카테고리에서 지금 측정 중인 질문을 모두 쓴다 (골라 내지 않는다). 한 번에 세 번만 호출한다.
 const slugs=new Set();for(const c of ['products-baby-toys','products-baby-educational-toys'])for(const q of (await get(`categories/${c}/questions?language=ko&limit=200`)).questions)if(q.status==='active')slugs.add(q.slug);
 const {results}=await get(`questions/results?language=ko&slugs=${[...slugs].slice(0,50).join(',')}`),toys=JSON.parse(fs.readFileSync(path.join(R,'data/toys.json'),'utf8'));
 const last=results.map(q=>q.week_start).sort().at(-1),out=tally(results.filter(q=>q.week_start===last),toys);if(!out.answers)throw Error('답변이 비어 있어 이전 데이터를 그대로 둡니다');
 fs.writeFileSync(path.join(R,'data/genrank.json'),JSON.stringify(out,null,1)+'\n');console.log(JSON.stringify(out))}
if(process.argv[1]===fileURLToPath(import.meta.url))main().catch(e=>{console.error('받아 오지 못했습니다:',e.message);process.exit(1)});
