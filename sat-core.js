export const ids=Array.from({length:13},(_,i)=>String(i).padStart(2,'0'));
export const count=id=>id.endsWith('00')?10:id.startsWith('R')?27:22;
export const seconds=id=>id.startsWith('R')?1920:2100;
export const testName=id=>id.endsWith('00')?'Sample test':'Test '+Number(id.slice(1));
export const subject=id=>id[0]==='R'?'Reading and Writing':'Math';
export const labels=['Module 1','Module 2 · Easier','Module 2 · Harder'];
export const time=n=>[Math.floor(n/60),n%60].map(v=>String(v).padStart(2,'0')).join(':');
const R=[200,200,200,200,200,200,200,200,200,210,230,240,250,260,280,290,320,340,350,360,370,370,380,390,400,410,420,420,430,440,450,460,460,470,480,490,490,500,510,520,530,540,540,550,560,570,580,590,590,600,610,620,630,630,640,650,660,670,680,690,700,710,720,730,750,770,790];
const M=[200,200,200,200,200,200,200,200,200,220,250,280,290,300,310,320,330,330,340,350,360,370,370,380,390,400,420,430,440,460,470,480,500,510,520,530,550,560,570,580,590,600,620,630,650,670,690,710,730,740,750,760,770,780,790];
export function estimate(id,correct){
 const r=id[0]==='R',table=r?R:M,i=Math.round(correct*(table.length-1)/(2*count(id))),lo=table[i];
 const hi=Math.min(800,lo+(r?(i<=6?0:i===7||i===66?10:20):(i<=6?0:i===7?20:30)));
 return lo===hi?String(lo):lo+'–'+hi;
}
export function checkBank({id,parts}){
 if(!/^[RM](0[0-9]|1[0-2])$/.test(id)||parts.length!==3)throw Error('Unrecognized section file.');
 let issues=0;
 for(const list of parts){
  if(list.length!==count(id))throw Error('Wrong question count in '+id);
  for(const q of list){
   const images=[q.p,...(id[0]==='R'?[q.s]:[]),...q.c];
   if(q.flags.length||images.some(x=>!x.startsWith('data:image/webp;base64,'))||!(q.c.length===4?/^[ABCD]$/.test(q.key):!q.c.length&&id[0]==='M'&&q.key))issues++;
  }
 }
 return issues;
}
