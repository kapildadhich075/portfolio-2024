const hero=document.querySelector('.hero'), canvas=hero.querySelector('canvas'), still=document.querySelector('#still'), hint=document.querySelector('#hint');
const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true});
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const names=['smile','hovered','held','pulled','dazed','fedUp'];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function smooth(a,b,v){const n=clamp((v-a)/(b-a),0,1);return n*n*(3-2*n)}
const framed=document.documentElement.classList.contains('framed');
let size,left,top;
function resize(){
 const w=innerWidth,h=innerHeight,phone=w<=760;
 size=phone?Math.min(w*1.55,h*.8):Math.min(h*.917,w*.68);
 left=phone?w/2-size*.513:w*.5108-size/2;
 top=phone?Math.min(h-size,document.querySelector('h1').getBoundingClientRect().bottom-size*.07):h-size;
 Object.assign(still.style,{width:size+'px',left:left+'px',top:top+'px'});
 Object.assign(hint.style,{left:left+size*.86+'px',top:top+size*.6+'px'});
 const ratio=Math.min(devicePixelRatio,2);
 canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
}
const observer=new ResizeObserver(resize);observer.observe(hero);resize();
function placeholder(mask){
 const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
 function oval(x,y,w,h,color){g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill()}
 if(mask){g.fillStyle='black';g.fillRect(0,0,256,256);oval(128,85,66,44,'white')}
 else{oval(128,255,90,70,'#bc3431');oval(128,139,66,78,'#ecae87');oval(128,83,65,38,'#402719');oval(98,130,6,7,'#241911');oval(156,128,6,7,'#241911');oval(129,167,13,3,'#8f4536')}
 return c;
}

async function load(name){const img=new Image();img.crossOrigin='anonymous';img.src='./assets/faces/'+name+'.webp';try{await img.decode();return img}catch{return placeholder(name.endsWith('-hair'))}}
// The hint waits for the face it points at.
still.decode().catch(()=>{}).then(()=>hint.classList.remove('gone'));
still.onerror=()=>{still.onerror=null;still.src=placeholder(false).toDataURL()};
const vertex=`attribute vec2 pos,uv;attribute float shade;uniform vec4 box;varying vec2 p;varying float light;
void main(){p=uv;light=shade;gl_Position=vec4((box.xy+pos*box.zw)*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);}`;
const fragment=`precision mediump float;
varying vec2 p;varying float light;uniform sampler2D prevFace,face,prevHair,hair,clean;
uniform float blend,rest,fade,dye;uniform vec2 gaze,lids;uniform vec3 tint;
float ellipse(vec2 q,vec2 r){return 1.-smoothstep(.9,1.,length(q/r));}
vec3 eye(vec3 col,vec2 center,vec2 iris,float lid){
 vec2 q=p-center;float eyeMask=ellipse(q,vec2(.059,.052))*rest;
 vec4 white=texture2D(clean,p);vec2 sampleUV=p-gaze;float disk=ellipse(sampleUV-iris,vec2(.0376));
 vec3 shifted=mix(white.rgb,texture2D(face,sampleUV).rgb,disk);
 float cover=1.-smoothstep(-.004,.004,q.y+.052-lid*.107);
 vec3 skin=texture2D(face,vec2(p.x,center.y-.075+q.y*.05)).rgb;
 float lash=min(lid*.107-.052,.03*(1.-q.x*q.x/.0035));
 skin*=1.-.75*(1.-smoothstep(.002,.005,abs(q.y-lash)));
 return mix(col,mix(shifted,skin,cover),eyeMask);
}
void main(){if(any(lessThan(p,vec2(0)))||any(greaterThan(p,vec2(1))))discard;
 vec4 c=mix(texture2D(prevFace,p),texture2D(face,p),blend);if(c.a<.002)discard;
 c.rgb=eye(c.rgb,vec2(.383,.514),vec2(.397,.515),lids.x);c.rgb=eye(c.rgb,vec2(.611,.494),vec2(.599,.498),lids.y);
 float mask=mix(texture2D(prevHair,p).r,texture2D(hair,p).r,blend),lum=dot(c.rgb,vec3(.299,.587,.114));
 c.rgb=mix(c.rgb,tint*(.16+2.2*lum)+pow(lum,3.)*.9,dye*mask);
 c.a*=1.-fade*smoothstep(.9,.995,p.y);gl_FragColor=vec4(c.rgb*c.a*light,c.a);}`;
async function start(){
 const images=await Promise.all([...names,...names.map(n=>n+'-hair'),'clean'].map(load));
 if(!gl)return;
 const program=gl.createProgram();
 for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
 const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
 if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));gl.attachShader(program,shader)}
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
 const textures=images.map(img=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const param of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,param,gl.LINEAR);for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);return t});
 const uniforms=Object.fromEntries('box prevFace face prevHair hair clean blend rest fade dye gaze lids tint'.split(' ').map(k=>[k,gl.getUniformLocation(program,k)]));
 const N=73,count=N*N,h=1.32/72,omega=2.4*Math.PI*2;
 const arr=()=>new Float32Array(count);
 const x=arr(),y=arr(),dx=arr(),dy=arr(),vx=arr(),vy=arr(),ax=arr(),ay=arr(),weight=arr(),sx=arr(),sy=arr(),hw=arr(),stiff=arr();
 const stream=new Float32Array(count*5),indices=[];
 for(let i=0;i<count;i++){const col=i%N,row=Math.floor(i/N);x[i]=col*h-.16;y[i]=row*h-.16;hw[i]=1-smooth(.73,.84,y[i]);stiff[i]=omega**2*(1+2.5*smooth(.76,.9,y[i]));vy[i]=reduced.matches?0:.9*hw[i];if(col<N-1&&row<N-1)indices.push(i,i+1,i+N,i+1,i+N+1,i+N)}
 const elements=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,elements);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,stream.byteLength,gl.DYNAMIC_DRAW);
 for(const [key,n,off] of [['pos',2,0],['uv',2,8],['shade',1,16]]){const loc=gl.getAttribLocation(program,key);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,n,gl.FLOAT,false,20,off)}
 function pixels(img){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.drawImage(img,0,0,256,256);return g.getImageData(0,0,256,256).data}
 const alpha=pixels(images[0]),mask=pixels(images[6]);
 let u=.5,v=.5,du=0,dv=0,zone='',hoverAt=0,active=null,startV,downX,downY,peak=0,px=0,py=0,lastMove=-1e5,downAt=0,mouse=false,angle=0,angular=0,shiftX=0,shiftY=0,shiftVX=0,shiftVY=0;
 let mood='',until=0,grabs=[],color=0,previousColor=0,dyeAt=0,first=0,second=0,changed=0,last=performance.now(),acc=0,raf,blinkAt=last+2000,idleAt=last+4500,idle=-1,previousIdle=-1,idleStart=0,gx=0,gy=0;
 const palette=[[0,0,0],[1,.2,.55],[.13,.27,1],[.18,.95,.62],[.92,.90,.86],[1,.45,.1]];
 function hit(){if(u<0||v<0||u>=1||v>=1)return '';const k=4*(Math.floor(v*256)*256+Math.floor(u*256));if(alpha[k+3]<128)return '';
 for(const [name,cx,cy,rx,ry] of [['mouth',.506,.652,.117,.039],['eye',.383,.514,.061,.057],['eye',.611,.494,.061,.057],['nose',.5,.591,.061,.045],['ear',.254,.61,.055,.072],['ear',.764,.598,.051,.064]])if(((u-cx)/rx)**2+((v-cy)/ry)**2<1)return name;
 return mask[k]>89?'hair':v<.76?'face':'body'}
 function setMood(name,ms){mood=name;until=performance.now()+ms}
 function wakeUp(){setMood('held',380);for(let i=0;i<count;i++)vy[i]-=.35*hw[i]}
 function point(e){const now=performance.now(),a=(e.clientX-left)/size,b=(e.clientY-top)/size,w=1-smooth(.73,.84,b),cx=a-.503-shiftX*w,cy=b-.811-shiftY*w,rot=-angle*w;
 const nu=.503+cx*Math.cos(rot)-cy*Math.sin(rot),nv=.811+cx*Math.sin(rot)+cy*Math.cos(rot),dt=Math.max(.008,(now-lastMove)/1000);
 du=(du+clamp((nu-u)/dt,-8,8))*.5;dv=(dv+clamp((nv-v)/dt,-8,8))*.5;u=nu;v=nv;lastMove=now;mouse=e.pointerType==='mouse';const z=hit();if(z!==zone)hoverAt=now;zone=z;
 if(idle===3)wakeUp();idle=-1;idleAt=now+4500;
 if(active!==null){const a=(e.clientX-downX)/size,b=(e.clientY-downY)/size,d=Math.hypot(a,b),scale=d?.3*Math.tanh(d/.3)/d:0;px=a*scale;py=b*scale;peak=Math.max(peak,d)}
 hero.style.cursor=active!==null?'grabbing':zone==='hair'?'pointer':zone?'grab':''}
 let grabbed='';
 hero.onpointermove=e=>{if(active===null||active===e.pointerId)point(e)};
 hero.onpointerleave=()=>{if(active===null){zone='';mouse=false}};
 hero.onpointerdown=e=>{if(active!==null||e.target.closest('a,button')||e.button!==0)return;point(e);if(!zone)return;
 active=e.pointerId;grabbed=zone;hero.setPointerCapture(active);hint.classList.add('gone');downAt=performance.now();startV=v;downX=e.clientX;downY=e.clientY;peak=px=py=0;
 for(let i=0;i<count;i++){const ox=x[i]+dx[i]-u,oy=y[i]+dy[i]-v,d=ox*ox+oy*oy,r=zone==='body'?.12:.1;weight[i]=d<4*r*r?Math.exp(-d/(r*r*.45)):0;sx[i]=dx[i]-.25*weight[i]*ox;sy[i]=dy[i]-.25*weight[i]*oy}}
 // Dragging the head stretches it; a swipe on the hoodie or background scrolls the page.
 hero.addEventListener('touchstart',e=>{if(active!==null&&grabbed!=='body')e.preventDefault()},{passive:false});
 function spark(delay=0){const el=document.createElement('span');el.className='spark';el.textContent='★';Object.assign(el.style,{color:'#ffd23f',fontSize:size*.027+'px',left:left+size*(.35+Math.random()*.3)+'px',top:top+size*.21+'px',opacity:'0'});hero.append(el);const anim=el.animate([{opacity:0,transform:'scale(.3)'},{opacity:1,offset:.2},{opacity:0,transform:'translate('+((Math.random()-.5)*60)+'px,-120px) rotate('+((Math.random()-.5)*40)+'deg) scale(.8)'}],{duration:1400,delay,easing:'cubic-bezier(.2,.7,.3,1)'});anim.onfinish=()=>el.remove()}
 function release(e){if(active!==e.pointerId)return;const now=performance.now();if(e.type==='pointerup')point(e);active=null;
 if(e.type==='pointerup'){if(peak<.03||(now-downAt<320&&peak*size<7)){
 if(grabbed==='hair'){previousColor=color;color=(color+1)%palette.length;dyeAt=now;setMood('held',450);for(let i=0;i<count;i++)vy[i]-=.35*hw[i];for(let i=0;i<4;i++)spark(i*70)}
 else{const poke=['eye','nose'].includes(grabbed);setMood(poke?'pulled':'held',poke?520:380);for(let i=0;i<count;i++){const a=x[i]-u,b=y[i]-v,d=Math.hypot(a,b)||.001,k=(grabbed==='ear'?1:-1)*(poke?.8:.7)*Math.exp(-((d/(poke?.06:.07))**2))/d;vx[i]+=a*k;vy[i]+=b*k}}}
 else{grabs=grabs.filter(t=>now-t<15000);grabs.push(now);if(grabs.length===4){setMood('fedUp',2600);grabs=[]}else setMood('dazed',600+2000*Math.min(1,peak/.3));if(peak>.105)for(let i=0;i<3;i++)spark(120*i)}}
 px=py=0;if(!mouse)zone='';hero.style.cursor=zone?'grab':''}
 hero.onpointerup=hero.onpointercancel=hero.onlostpointercapture=release;
 function step(dt,rub){
 const target=active!==null&&startV<.84?clamp(px*.8,-.22,.22):mouse?clamp((u-.5)*.05,-.04,.04):0;
 angular+=(70*(target+(idle===3?.12*smooth(0,5800,performance.now()-idleStart):0)-angle)-7*angular)*dt;angle+=angular*dt;
 shiftVX+=(60*(px*.1-shiftX)-9*shiftVX)*dt;shiftVY+=(60*(py*.08-shiftY)-9*shiftVY)*dt;shiftX+=shiftVX*dt;shiftY+=shiftVY*dt;
 const wave=(.1*omega/h)**2,vis=.009/(h*h);
 for(let i=0;i<count;i++){const l=i%N?i-1:i,r=i%N<N-1?i+1:i,t=i>=N?i-N:i,b=i<count-N?i+N:i;
 ax[i]=wave*(dx[l]+dx[r]+dx[t]+dx[b]-4*dx[i])-stiff[i]*dx[i]-.3*omega*vx[i]+vis*(vx[l]+vx[r]+vx[t]+vx[b]-4*vx[i]);
 ay[i]=wave*(dy[l]+dy[r]+dy[t]+dy[b]-4*dy[i])-stiff[i]*dy[i]-.3*omega*vy[i]+vis*(vy[l]+vy[r]+vy[t]+vy[b]-4*vy[i]);
 if(active!==null){ax[i]+=weight[i]*(4200*(sx[i]+px-dx[i])-90*vx[i]);ay[i]+=weight[i]*(4200*(sy[i]+py-dy[i])-90*vy[i])}
 else if(rub){const d=(x[i]-u)**2+(y[i]-v)**2;if(d<.0144){const k=26*Math.exp(-d/.0036);ax[i]+=k*(du*.22-vx[i]);ay[i]+=k*(dv*.22-vy[i])}}}
 for(let i=0;i<count;i++){vx[i]=clamp(vx[i]+ax[i]*dt,-8,8);vy[i]=clamp(vy[i]+ay[i]*dt,-8,8);dx[i]+=vx[i]*dt;dy[i]+=vy[i]*dt;if(Math.hypot(dx[i],dy[i])>.7)dx[i]=dy[i]=vx[i]=vy[i]=0}}
 function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(now-lastMove>60){du*=.8;dv*=.8}
 if(!reduced.matches&&now>=idleAt&&active===null&&now>=until){idle=(previousIdle+1+Math.floor(Math.random()*3))%4;previousIdle=idle;idleStart=now;idleAt=Infinity}
 const phase=(now-idleStart)/1000;if(idle>=0&&phase>(idle===3?5.8:1.6)){if(idle===3)wakeUp();idle=-1;idleAt=now+3000+Math.random()*2500}
 let expression=active!==null?(Math.hypot(px,py)>.045?'pulled':'held'):now<until?mood:mouse&&now-hoverAt>120&&zone&&zone!=='hair'?(zone==='ear'?'held':'hovered'):'smile';
 const next=names.indexOf(expression);if(next!==second){first=second;second=next;changed=now}
 const mix=clamp((now-changed)/(second>=4?160:110),0,1);
 if(expression==='dazed'&&Math.random()<.05)spark();
 let blink=0;if(now>=blinkAt&&second===0&&!reduced.matches){let age=now-blinkAt;blink=age<75?age/75:age<140?1:clamp(1-(age-140)/110,0,1);if(age>=250)blinkAt=now+(Math.random()<.18?260:1800+Math.random()*3800)}
 let lx=blink,ly=lx;let a=now-lastMove<5000?u-.5:0,b=now-lastMove<5000?(v-.5)*1.15:0;
 if(idle===0)a=Math.sin(phase*5);if(idle===1){a=Math.cos(phase*5);b=Math.sin(phase*5)}if(idle===2)ly=Math.sin(Math.min(1,phase/1.6)*Math.PI);if(idle===3)lx=ly=clamp(phase/3,0,1);
 const gaze=.021/(Math.hypot(a,b)+.12);gx+=(a*gaze-gx)*(1-Math.exp(-22*dt));gy+=(b*gaze*.9-gy)*(1-Math.exp(-22*dt));
 acc+=dt;while(acc>=1/240){step(1/240,mouse&&zone&&now-lastMove<4000);acc-=1/240}
 const breath=reduced.matches?0:Math.sin(now/900)*.002;
 for(let i=0;i<count;i++){const w=hw[i],theta=angle*w,cs=Math.cos(theta),sn=Math.sin(theta);
 const xx=x[i]+dx[i]-.503,yy=y[i]+dy[i]-.811;
 const j=i*5;stream[j]=.503+xx*cs-yy*sn+shiftX*w;stream[j+1]=.811+xx*sn+yy*cs+(shiftY+breath)*w;stream[j+2]=x[i];stream[j+3]=y[i];const r=i%N<N-1?i+1:i,b=i<count-N?i+N:i;stream[j+4]=clamp(1+.35*(dx[r]-dx[i]+dy[b]-dy[i])/h,.7,1.18)}
 gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT);gl.bufferSubData(gl.ARRAY_BUFFER,0,stream);
 [first,second,first+6,second+6,12].forEach((n,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,textures[n]);gl.uniform1i(uniforms[['prevFace','face','prevHair','hair','clean'][i]],i)});
 gl.uniform4f(uniforms.box,left/innerWidth,top/innerHeight,size/innerWidth,size/innerHeight);
 const progress=smooth(0,300,now-dyeAt),dye=color===0?1-progress:previousColor===0?progress:1;
 for(const [key,val] of Object.entries({blend:mix,rest:second===0?mix:0,fade:Number(framed||top+size<innerHeight-1),dye}))gl.uniform1f(uniforms[key],val);
 gl.uniform3fv(uniforms.tint,palette[color||previousColor].map((v,i)=>color&&previousColor?palette[previousColor][i]*(1-progress)+v*progress:v));
 gl.uniform2f(uniforms.gaze,gx,gy);gl.uniform2f(uniforms.lids,lx,ly);gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);still.hidden=true;raf=requestAnimationFrame(frame)}
 raf=requestAnimationFrame(frame);
 window.addEventListener('pagehide',e=>{if(!e.persisted){cancelAnimationFrame(raf);observer.disconnect();gl.getExtension('WEBGL_lose_context')?.loseContext()}});
}
start().catch(console.error);
