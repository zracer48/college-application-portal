// Executes the actual HTML and classic page scripts in jsdom. No layout engine.
const fs=require('node:fs'),path=require('node:path'),{JSDOM,VirtualConsole}=require('jsdom');
function page({today='2026-12-10',setup=''}={}){
 let clock=today+'T18:00:00Z';const errors=[],network=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e.message));
 let html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8').replace(/<script src="([^"]+)"><\/script>/g,(_,src)=>'<script>'+fs.readFileSync(path.join(__dirname,src),'utf8').replace(/<\/script/gi,'<\\/script')+'</script>');
 // Fixture edits precede the application's initial render, not its implementation.
 if(setup)html=html.replace('<script>\'use strict\';\nconst sections=',`<script>${setup}</script><script>'use strict';\nconst sections=`);
 const dom=new JSDOM(html,{url:'https://preview.example.test/',runScripts:'dangerously',virtualConsole:vc,beforeParse(w){const Date0=w.Date;class Clock extends Date0{constructor(...args){super(...(args.length?args:[clock]))}static now(){return +new Date0(clock)}}w.Date=Clock;const blocked=(kind)=>{network.push(kind);throw Error('Unexpected network: '+kind)};w.fetch=()=>blocked('fetch');w.XMLHttpRequest=function(){blocked('xhr')};w.WebSocket=function(){blocked('websocket')};w.navigator.sendBeacon=()=>blocked('beacon');}});
 const w=dom.window,doc=w.document;
 function evaluate(code){return w.eval(code)}
 function change(node,value){if(!node)throw Error('Missing control');if(node.disabled)throw Error('Disabled control');node.value=value;node.dispatchEvent(new w.Event('change',{bubbles:true}));if(errors.length)throw Error(errors.join('\n'));}
 function button(text){const b=[...doc.querySelectorAll('button')].find(x=>x.textContent===text);if(!b)throw Error('Missing button '+text);b.click();if(errors.length)throw Error(errors.join('\n'));}
 return {w,doc,errors,network,evaluate,change,button,role:value=>change(doc.getElementById('role'),value),nav:name=>{const b=[...doc.querySelectorAll('#nav button')].find(x=>x.textContent===name);if(!b)throw Error('Missing navigation '+name);b.click();if(errors.length)throw Error(errors.join('\n'));},label:name=>[...doc.querySelectorAll('[aria-label]')].find(x=>x.getAttribute('aria-label')===name),clock:date=>clock=date+'T18:00:00Z',close:()=>w.close()};
}
module.exports={page};
