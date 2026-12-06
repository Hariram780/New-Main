/* Echo proactive discovery: local, explainable concept matching. */
(function () {
'use strict';
const groups = {
 'session expiry': /\b(stale|expired?|expiry|expiration|invalid token|session token|token refresh)\b/i,
 'connection failure': /\b(disconnect\w*|drops?|lost connection|connection fail\w*|session loss|loses? .*samples)\b/i,
 'wake transition': /\b(wak\w*|sleep\w*|idle|resume\w*)\b/i,
 'packet ordering': /\b(out of order|sequence window|packet order\w*|reorder\w*)\b/i,
 'database locking': /\b(database is locked|sqlite_busy|lock contention|database lock\w*)\b/i,
 'transaction failure': /\b(rollback|transaction\w*|commit fail\w*)\b/i,
 'port conflict': /\b(eaddrinuse|address already in use|port conflict|port occupied)\b/i,
 'authentication': /\b(authentication|unauthorized|401|invalid credentials|api key)\b/i,
 'network timeout': /\b(timeout|timed out|deadline exceeded)\b/i,
 'calibration': /\b(calibrat\w*|sensor drift)\b/i,
 'budget': /\b(budget|invoice|expenditure|funding)\b/i
};
const concepts = text => Object.keys(groups).filter(k => groups[k].test(text));
const words = text => new Set((text.toLowerCase().match(/[a-z0-9]{4,}/g)||[]).filter(w=>!['this','that','with','from','have','when','after','before','current','project','there','were','will','about','into','their','which','please','using','same','issue','problem'].includes(w)));
const blob = x => [x.title,x.body,(x.tags||[]).join(' ')].join(' ');
function rank(activity, items) {
 const text=blob(activity), cs=concepts(text), ws=words(text);
 return items.filter(x=>x.id!==activity.id && x.date && x.date < activity.date).map(x=>{
  const b=blob(x), shared=concepts(b).filter(k=>cs.includes(k)), overlap=[...words(b)].filter(w=>ws.has(w));
  const solution=/\b(fix\w*|solut\w*|resolv\w*|workaround|lesson|decision|recommend\w*|patch)\b/i.test(b);
  const cross=x.project!==activity.project;
  return {item:x,shared,overlap,solution,cross,score:shared.length*5+Math.min(overlap.length,8)+(solution?2:0)+(cross?1:0)};
 }).filter(r=>r.shared.length>=2 || (r.shared.length>=1&&r.overlap.length>=2)||r.overlap.length>=4).sort((a,b)=>b.score-a.score).slice(0,4);
}
if(typeof module!=='undefined'&&module.exports){module.exports={rank};return;}
function start(){
 const anchor=document.getElementById('forgotten-heading'); if(!anchor)return;
 const section=document.createElement('section'); section.className='card'; section.id='proactive-discovery'; section.style.borderTop='4px solid var(--copper)';
 const heading=document.createElement('h2');heading.textContent='Forgotten Knowledge Discovery';section.append(heading);
 const status=document.createElement('p');status.className='help';section.append(status);
 const results=document.createElement('div');results.setAttribute('aria-live','polite');section.append(results);
 anchor.closest('section').before(section); anchor.textContent='Related & Earlier Context · Search results';
 let last='';
 function read(){try{return JSON.parse(localStorage.getItem('echo-workspace-v2')||'[]');}catch{return [];}}
 function el(tag,text,parent){const e=document.createElement(tag);e.textContent=text;parent.append(e);return e;}
 function update(){
  const items=read(); if(!Array.isArray(items))return;
  const value=id=>document.getElementById(id)?.value.trim()||'';
  const draft=[value('note-title'),value('note-body')].join(' ').trim();
  const latest=[...items].sort((a,b)=>String(b.date).localeCompare(String(a.date))||Number(b.seq||0)-Number(a.seq||0))[0];
  const activity=draft.length>=20?{id:'draft',title:value('note-title'),body:value('note-body'),project:value('note-project'),date:'9999-12-31'}:latest;
  const signature=JSON.stringify([activity,items.map(x=>[x.id,x.title,x.body,x.project,x.date,x.tags])]);if(signature===last)return;last=signature;
  results.replaceChildren();if(!activity){status.textContent='Add workspace knowledge to begin automatic discovery.';return;}
  status.textContent='Automatically analyzing '+(activity.id==='draft'?'your current draft':activity.title)+' · Local concept matching';
  const matches=rank(activity,items);if(!matches.length){el('p','No sufficiently related historical records yet.',results);return;}
  for(const r of matches){const x=r.item, card=el('article','',results);card.style.cssText='border:1px solid var(--line);border-radius:10px;padding:12px;margin-top:10px;background:var(--card-subtle)';
   el('strong',x.title,card);el('p',[x.project,x.sourceType||'Note',x.date,r.cross?'Cross-project connection':'Same project'].join(' · '),card).className='help';
   el('p','Why relevant: '+[...r.shared,...r.overlap.slice(0,4)].join(', ')+'.'+(r.solution?' Possible documented solution.':''),card);
   const detail=el('details','',card);el('summary','View original source',detail);el('p',x.body||'No text available.',detail);el('p','Source reference: '+x.id+(x.fileName?' · '+x.fileName:''),detail).className='help';
  }
 }
 document.addEventListener('input',()=>{clearTimeout(start.timer);start.timer=setTimeout(update,350);});setInterval(update,1500);update();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
