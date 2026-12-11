/* Phase 3.1: isolated transactional preview model. No network or durable storage. */
(function(root){'use strict';
const clone=x=>JSON.parse(JSON.stringify(x));
const allowed=['profile','accounts','exams','colleges','common','uc','trackers','student','parent'];
function create(initial,clock=()=>new Date().toISOString()){
 let state=clone(initial),revision=0;const audit=[],rules=[];
 function snapshot(){return clone(state)}
 function register(rule){if(typeof rule!=='function')throw Error('Invalid rule');rules.push(rule)}
 function commit(next,actor){if(!['staff','family'].includes(actor))throw Error('Unknown preview role');const candidate=clone(next);const changes=[];
 function diff(a,b,path){if(JSON.stringify(a)===JSON.stringify(b))return;if(a&&b&&typeof a==='object'&&typeof b==='object'){for(const k of new Set([...Object.keys(a),...Object.keys(b)]))diff(a[k],b[k],[...path,k]);}else changes.push({path,before:a,after:b});}
 diff(state,candidate,[]);if(!changes.length)return revision;
 for(const c of changes){const p=c.path;if(!allowed.includes(p[0]))throw Error('Unknown section');if(actor==='family'&&(!(p[0]==='student'||p[0]==='parent')||p.length!==3||p[2]!=='6'||!state[p[0]][p[1]]||!['❌','✅'].includes(c.after)))throw Error('Family edit denied');}
 const effects={tasks:[],notifications:[]};for(const rule of rules)rule({previous:snapshot(),next:candidate,changes:clone(changes),effects,actor});
 state=candidate;revision++;audit.push({revision,actor,at:clock(),paths:changes.map(c=>c.path.join('.')),effects:clone(effects)});return revision;
 }
 return {snapshot,commit,register,get revision(){return revision},history:()=>clone(audit)};
}
root.PreviewEngine={create};if(typeof module!=='undefined')module.exports=root.PreviewEngine;
})(typeof globalThis!=='undefined'?globalThis:this);
