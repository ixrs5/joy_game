(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const overlay = document.getElementById('startOverlay');
  const startButton = document.getElementById('startButton');
  const distanceEl = document.getElementById('distance');
  const bestEl = document.getElementById('best');
  const stateEl = document.getElementById('stateLabel');
  const scoreStatus = document.getElementById('scoreStatus');
  const dot = document.getElementById('connectionDot').parentElement;
  let w=800,h=390,dpr=1,running=false,last=0,distance=0,best=0,speed=0.22,lane=0,targetLane=0,jump=0,jumpV=0,keys={},remoteX=null,remoteJump=false,ws=null,retry=null;
  const obstacles=[];
  function resize(){const r=canvas.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,2);w=Math.max(1,r.width);h=Math.max(1,r.height);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)}
  new ResizeObserver(resize).observe(canvas);resize();
  function setStatus(t){stateEl.textContent=t;scoreStatus.textContent=t}
  function start(){if(running)return;running=true;distance=0;obstacles.length=0;last=performance.now();overlay.classList.add('hidden');setStatus('RUNNING');requestAnimationFrame(loop)}
  function end(){running=false;best=Math.max(best,Math.floor(distance));bestEl.textContent=String(best).padStart(4,'0');overlay.classList.remove('hidden');overlay.querySelector('h2').textContent='Run complete.';overlay.querySelector('p').textContent='Press start to try again.';startButton.textContent='RUN AGAIN';setStatus('FINISHED')}
  function steer(v){targetLane=Math.max(-1,Math.min(1,v))}
  function doJump(){if(running&&jump<=0){jump=1;jumpV=0.022}}
  function key(e,down){keys[e.code]=down;if(down&&['ArrowLeft','ArrowRight','ArrowUp','Space'].includes(e.code))e.preventDefault();if(down&&(e.code==='Space'||e.code==='ArrowUp'))doJump()}
  addEventListener('keydown',e=>key(e,true));addEventListener('keyup',e=>key(e,false));
  function bindHold(id,down,up){const b=document.getElementById(id);b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);down()});['pointerup','pointercancel','lostpointercapture'].forEach(n=>b.addEventListener(n,up))}
  bindHold('leftButton',()=>steer(-1),()=>steer(0));bindHold('rightButton',()=>steer(1),()=>steer(0));bindHold('jumpButton',doJump,()=>{});
  startButton.addEventListener('click',start);
  function connect(){if(location.protocol==='https:'||!('WebSocket'in window))return;try{ws=new WebSocket('ws://'+location.hostname+':81/');ws.onopen=()=>{dot.classList.add('connected');document.getElementById('connectionText').textContent='ESP8266 CONNECTED'};ws.onmessage=e=>{try{const d=JSON.parse(e.data);if(typeof d.x==='number')remoteX=d.x;if(d.jump&&!remoteJump)doJump();remoteJump=!!d.jump}catch(_){}};ws.onclose=()=>{dot.classList.remove('connected');document.getElementById('connectionText').textContent='KEYBOARD MODE';ws=null;clearTimeout(retry);retry=setTimeout(connect,1800)};ws.onerror=()=>{if(ws)ws.close()}}catch(_){ws=null}}
  connect();
  function obstacle(){obstacles.push({x:(Math.random()*1.5-.75),z:1})}
  function draw(){ctx.clearRect(0,0,w,h);const sky=ctx.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#17283b');sky.addColorStop(1,'#253647');ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);const horizon=h*.43;ctx.fillStyle='#1b2b36';ctx.fillRect(0,horizon,w,h-horizon);
    ctx.strokeStyle='#405361';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(w*.5,horizon);ctx.lineTo(w*.02,h);ctx.moveTo(w*.5,horizon);ctx.lineTo(w*.98,h);ctx.stroke();
    for(let i=0;i<12;i++){const z=((i/12+distance*.012)%1);const y=horizon+z*z*(h-horizon);ctx.strokeStyle='rgba(165,243,107,'+(0.05+z*.12)+')';ctx.beginPath();ctx.moveTo(w*.5-z*w*.49,y);ctx.lineTo(w*.5+z*w*.49,y);ctx.stroke()}
    obstacles.forEach(o=>{const z=o.z,y=horizon+z*z*(h-horizon),scale=.15+z*.85,x=w*.5+o.x*w*.42*z;ctx.fillStyle='#f0a35d';ctx.fillRect(x-10*scale,y-22*scale,20*scale,22*scale)});
    const px=w*.5+lane*w*.25,py=h*.79-jump*h*.23;ctx.fillStyle='#a5f36b';ctx.beginPath();ctx.ellipse(px, h*.82, 18,5,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d7f6c1';ctx.fillRect(px-9,py-37,18,29);ctx.fillStyle='#a5f36b';ctx.fillRect(px-12,py-8,9,13);ctx.fillRect(px+3,py-8,9,13);ctx.fillStyle='#d7f6c1';ctx.beginPath();ctx.arc(px,py-44,9,0,Math.PI*2);ctx.fill()}
  function loop(t){if(!running)return;const dt=Math.min(40,t-last);last=t;distance+=dt*.018;speed+=dt*.000001;lane+=(targetLane-lane)*Math.min(1,dt*.012);if(keys.ArrowLeft||keys.KeyA)steer(-1);else if(keys.ArrowRight||keys.KeyD)steer(1);else if(remoteX!==null)steer(remoteX<.38?-1:remoteX>.62?1:0);else steer(0);if(jump>0){jump+=jumpV*dt;jumpV-=.000075*dt;if(jump<=0)jump=0}
    if(Math.random()<dt*.00065)obstacle();obstacles.forEach(o=>o.z-=dt*.00032*speed/.22);while(obstacles.length&&obstacles[0].z<0)obstacles.shift();if(obstacles.some(o=>o.z<.09&&o.z>.015&&Math.abs(o.x-lane*.8)<.22&&jump<.25)){end();draw();return}draw();distanceEl.textContent=String(Math.floor(distance)).padStart(4,'0');requestAnimationFrame(loop)}
  draw();
})();