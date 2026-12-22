import fs from 'node:fs';
const origin=process.env.PORTFOLIO_URL || 'http://127.0.0.1:5173';
const output=process.argv[2] || '/tmp';
const target=(await(await fetch((process.env.CHROME_DEBUG_URL || 'http://localhost:9475')+'/json/list')).json()).find(t=>t.type==='page');
const ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let seq=0;const pending=new Map();ws.onmessage=e=>{const d=JSON.parse(e.data);if(pending.has(d.id)){pending.get(d.id)(d);pending.delete(d.id)}};
async function call(method,params={}){let id=++seq;const wait=new Promise(r=>pending.set(id,r));ws.send(JSON.stringify({id,method,params}));let d=await wait;if(d.error)throw Error(JSON.stringify(d.error));return d.result}
const sleep=n=>new Promise(r=>setTimeout(r,n));const ev=async expression=>(await call('Runtime.evaluate',{expression,returnByValue:true})).result.value;
const shot=async name=>fs.writeFileSync(output+'/kapil-work-'+name+'.png',Buffer.from((await call('Page.captureScreenshot')).data,'base64'));

for (const [width,height] of [[1440,950],[390,844]]) {
  await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<500});
  await call('Page.navigate',{url:origin+'/#work'});
  for(let i=0;i<40 && !await ev("!!document.querySelector('.lead-story img')?.naturalWidth");i++) await sleep(150);
  await ev("document.getElementById('work').scrollIntoView()");
  await sleep(350);
  if(await ev("document.documentElement.scrollWidth > innerWidth")) throw Error('Horizontal overflow');
  if(!await ev("document.querySelector('.film-story img').naturalWidth")) throw Error('Missing film still');
  await shot(width+'-spread');
  await ev("document.querySelector('.feature-spread').style.gridTemplateColumns='repeat(2,minmax(0,1fr))'");
  await shot(width+'-equal');
  await ev("document.querySelector('.feature-spread').style.gridTemplateColumns=''");
  await ev("document.querySelector('.contact-sheet').scrollIntoView()");
  await sleep(500);
  if(!await ev("[...document.querySelectorAll('.contact-sheet img')].every(i=>i.naturalWidth>0)"))throw Error('Missing project media');
  await shot(width+'-gallery');
  console.log(width+'px: images loaded, page fits viewport');
}
ws.close();
