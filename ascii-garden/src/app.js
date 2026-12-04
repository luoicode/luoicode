import { SEASONS, createWorld, project, createBurst } from './world.js';

const $ = (s) => document.querySelector(s);
const canvas=$('#scene'), ctx=canvas.getContext('2d'), world=createWorld();
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let paused=motion.matches, seasonIndex=0, time=0, previous=0, yaw=-.18, dragYaw=0;
let width=0,height=0,dpr=1,frame=0,particles=[],meteors=[],burstSeed=1,raf=0;
let pointer=null,toastTimeout,audio=null,audioNodes=[],audioGain=null,audioOn=false;
let transition=1,oldSeason=SEASONS[0],cellWidth=6.3,cellHeight=9;
const glyphs={grass:'.:;+=*',rock:'.:+=#%',bark:':/|Y#',leaf:'.+*x#@',rope:':|',moon:'.:*#@'};
const wishes=['Điều ước đã lên đường. Mong bạn luôn tìm thấy ánh sáng.','Một vì sao vừa nhận được lời nhắn của bạn.','Mong những điều dịu dàng sẽ tìm đến bạn.','Vũ trụ rộng lắm. Vẫn có chỗ cho giấc mơ của bạn.'];
let wishCount=0;

function toast(message){$('#toast').textContent=message;$('#toast').classList.add('visible');clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>$('#toast').classList.remove('visible'),3500);}
function color(a,b,t){return a.map((v,i)=>Math.round(v+(b[i]-v)*t));}
function rgb(values,alpha=1){return `rgba(${values.join(',')},${alpha})`;}
function resize(){const bounds=canvas.getBoundingClientRect();width=bounds.width;height=bounds.height;dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);cellHeight=width<500?7.5:8.5;cellWidth=cellHeight*.67;render();}

function render(){
  if(!width||!height)return;
  const theme=SEASONS[seasonIndex], leaves=color(oldSeason.leaf,theme.leaf,transition), earth=color(oldSeason.earth,theme.earth,transition);
  ctx.clearRect(0,0,width,height);
  ctx.font=`${cellHeight}px "Courier New",monospace`;ctx.textAlign='center';ctx.textBaseline='middle';
  // All visible elements in the scene, including the moon and halos, are text.
  for(const star of world.stars){
    const flicker=.22+.35*(.5+.5*Math.sin(time*.65+star.phase));
    ctx.fillStyle=rgb(theme.sky,flicker*(star.size>.7?1:.5));
    ctx.fillText(star.size>.96?'+':'.',star.x*width,35+star.y*(height-105));
  }
  const viewYaw=yaw+dragYaw;
  // Dotted orbital rings are projected in 3D around the island.
  for(let i=0;i<290;i++){
    const a=i/290*Math.PI*2+time*.035;
    const p=project({x:Math.cos(a)*2.8,y:-.6+Math.sin(a)*.19,z:Math.sin(a)*1.75},viewYaw,width,height);
    ctx.fillStyle=rgb(theme.sky,.12+Math.max(0,Math.sin(a))*.12);ctx.fillText(i%12===0?'+':'.',p.x,p.y);
  }
  // Oversized luminous moon, sampled onto the same character grid.
  const moon=project({x:1.38,y:1.63,z:1.8},-.1,width,height),moonR=Math.min(width/6.5,height/5.7)*.58;
  for(let y=-moonR;y<=moonR;y+=cellHeight)for(let x=-moonR;x<=moonR;x+=cellWidth){
    const r=Math.hypot(x,y)/moonR;if(r>1)continue;
    const crater=Math.sin(x*.13+y*.07)*Math.cos(y*.17-x*.02);
    const shade=Math.max(.1,Math.sqrt(1-r*r)*.6+crater*.16);
    ctx.fillStyle=rgb([202,218,190],.12+shade*.63);ctx.fillText('.:+=*#'[Math.min(5,Math.floor(shade*8))],moon.x+x,moon.y+y);
  }
  const cells=new Map();
  function plot(x,y,z,kind,shade,phase=0){
    const point=project({x,y,z},viewYaw,width,height);
    const cx=Math.round(point.x/cellWidth),cy=Math.round(point.y/cellHeight),key=cy*10000+cx;
    if(point.x<0||point.x>width||point.y<35||point.y>height-70)return;
    if(!cells.has(key)||cells.get(key).depth>point.depth)cells.set(key,{...point,x:cx*cellWidth,y:cy*cellHeight,kind,shade,phase});
  }
  for(const p of world.points){
    if(p.kind==='leaf'&&seasonIndex===3&&p.phase>4.8)continue;
    const sway=p.kind==='leaf'?Math.sin(time*.65+p.y*1.7)*.035:0;
    const swing=p.kind==='rope'||(p.kind==='bark'&&p.x>.5&&p.y<0&&p.z>.5)?Math.sin(time*1.1)*(.8-p.y)*.06:0;
    plot(p.x+sway+swing,p.y+Math.sin(time*.6)*.035,p.z,p.kind,p.shade,p.phase);
  }
  // Three soft streams spill into the cosmos.
  for(let stream=0;stream<3;stream++)for(let i=0;i<140;i++){
    const t=i/140,y=-.48-t*1.72;
    plot(-1.2+stream*.055+Math.sin(t*9+time)*.018,y,.60,'water',(.2+.4*((t*3+time*.3)%1))*(1-t*.7));
  }
  for(const p of cells.values()){
    let palette;
    if(p.kind==='leaf')palette=leaves;
    else if(p.kind==='grass')palette=earth;
    else if(p.kind==='bark'||p.kind==='rope')palette=[184,174,139];
    else if(p.kind==='water')palette=[142,201,204];
    else palette=earth.map(v=>v*.65);
    const alpha=Math.min(1,p.shade*(p.kind==='leaf'?.95:.8));
    ctx.fillStyle=rgb(palette,alpha);
    const chars=glyphs[p.kind]||':|!';
    const char=chars[Math.min(chars.length-1,Math.floor(p.shade*chars.length))];
    ctx.fillText(char,p.x,p.y);
  }
  // Drifting petals, fireflies, falling leaves or snow.
  for(let i=0;i<44;i++){
    const speed=seasonIndex===1?.07:.12;
    const u=(i*.6180339+time*speed*.15)%1,v=(i*.382+time*speed*.23)%1;
    const p=project({x:(u-.5)*4.7+Math.sin(time*.5+i)*.15,y:2.2-v*3.7,z:Math.sin(i*2.7)*1.5},viewYaw,width,height);
    ctx.fillStyle=rgb(leaves,.25+Math.sin(i+time)*.15);ctx.fillText(seasonIndex===3?'*':seasonIndex===1?'+':'.',p.x,p.y);
  }
  for(const meteor of meteors){
    const age=time-meteor.born;if(age<0||age>2.3)continue;
    for(let j=0;j<18;j++){
      const u=age-j*.025;if(u<0)continue;
      ctx.fillStyle=rgb(theme.sky,(1-j/18)*Math.min(1,(2.3-age)*2));
      ctx.fillText(j===0?'✦':'.',meteor.x+u*width*.35,meteor.y+u*height*.16);
    }
  }
  particles=particles.filter(p=>time-p.born<p.life);
  for(const p of particles){const age=time-p.born;ctx.fillStyle=rgb(theme.sky,1-age/p.life);ctx.fillText(p.glyph,p.x+p.vx*age,p.y+p.vy*age+age*age*18);}
  if(frame%30===0||paused)$('#glyph-count').textContent=`${cells.size.toLocaleString('vi-VN')} KÝ TỰ · VÔ HẠN MỘNG MƠ`;
}

function tick(now){raf=0;if(paused||document.hidden)return;if(previous&&now-previous<32){raf=requestAnimationFrame(tick);return;}const dt=previous?Math.min((now-previous)/1000,.05):0;previous=now;time+=dt;frame++;yaw+=dt*.035;transition=Math.min(1,transition+dt*.8);render();raf=requestAnimationFrame(tick);}
function schedule(){if(!raf&&!paused&&!document.hidden){previous=0;raf=requestAnimationFrame(tick);}}
function syncPause(){
  $('#pause').setAttribute('aria-pressed',String(paused));$('#pause').setAttribute('aria-label',paused?'Tiếp tục chuyển động':'Tạm dừng chuyển động');
  $('#pause').innerHTML=paused?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 10 7-10 7Z"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg>';
}
$('#pause').addEventListener('click',()=>{paused=!paused;syncPause();if(paused){cancelAnimationFrame(raf);raf=0;render();}else schedule();});
motion.addEventListener('change',event=>{paused=event.matches;syncPause();if(paused){cancelAnimationFrame(raf);raf=0;render();}else schedule();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;if(audioOn)audio?.suspend();}else{if(audioOn)audio?.resume();schedule();}});

for(const button of document.querySelectorAll('[data-season]'))button.addEventListener('click',()=>{
  oldSeason=SEASONS[seasonIndex];seasonIndex=Number(button.dataset.season);transition=paused?1:0;
  const theme=SEASONS[seasonIndex];
  document.documentElement.style.setProperty('--season',theme.accent);
  document.querySelectorAll('[data-season]').forEach(b=>{const active=b===button;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
  $('#season-poem').textContent=theme.poem;$('#scene-name').textContent=theme.name;$('.scene-number').textContent=`0${seasonIndex+1} / 04`;
  if(audioOn)tuneSound();render();
});

function burst(x,y){const born=time-(paused?.45:0);particles.push(...createBurst(x,y,born,burstSeed++));particles=particles.slice(-650);if(paused)render();}
canvas.addEventListener('pointerdown',event=>{pointer={id:event.pointerId,x:event.clientX,y:event.clientY,lastX:event.clientX,moved:false};canvas.setPointerCapture(event.pointerId);});
canvas.addEventListener('pointermove',event=>{if(!pointer||pointer.id!==event.pointerId)return;const dx=event.clientX-pointer.x,dy=event.clientY-pointer.y;if(Math.hypot(dx,dy)>6)pointer.moved=true;dragYaw+=(event.clientX-pointer.lastX)*.008;pointer.lastX=event.clientX;if(paused)render();});
canvas.addEventListener('pointerup',event=>{if(pointer?.id!==event.pointerId)return;if(!pointer.moved){const rect=canvas.getBoundingClientRect();burst(event.clientX-rect.left,event.clientY-rect.top);}pointer=null;});
canvas.addEventListener('pointercancel',()=>{pointer=null;});
canvas.addEventListener('keydown',event=>{if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();dragYaw+=event.key==='ArrowLeft'?-.15:.15;render();}if(event.key==='Enter'||event.key===' '){event.preventDefault();burst(width*.5,height*.4);}});

$('#wish').addEventListener('click',()=>{
  if(paused){toast('Bật chuyển động bằng nút phát để ngắm sao bay nhé.');burst(width*.5,height*.3);return;}
  $('#wish-caption').textContent=wishes[wishCount++%wishes.length];
  for(let i=0;i<7;i++)meteors.push({x:width*(.05+i*.08),y:height*(.13+(i%3)*.07),born:time+i*.19});
  meteors=meteors.filter(m=>time-m.born<3);
  burst(width*.45,height*.27);
  if(audioOn)chime();
});

$('#save').addEventListener('click',()=>{
  // Composite a solid background: transparent PNGs disappear on light photo viewers.
  const image=document.createElement('canvas');image.width=canvas.width;image.height=canvas.height;
  const imageCtx=image.getContext('2d');imageCtx.fillStyle='#080f14';imageCtx.fillRect(0,0,image.width,image.height);imageCtx.drawImage(canvas,0,0);
  imageCtx.font=`${Math.max(12,14*dpr)}px Georgia`;imageCtx.fillStyle='#b9d9c6';imageCtx.fillText('miền ký tự. / '+SEASONS[seasonIndex].name,24*dpr,image.height-20*dpr);
  image.toBlob(blob=>{if(!blob){toast('Chưa lưu được ảnh. Bạn thử lại nhé.');return;}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`mien-ky-tu-${['xuan','ha','thu','dong'][seasonIndex]}.png`;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);toast('Đã tạo ảnh. Trên điện thoại, chọn Lưu hình ảnh nếu được hỏi.');},'image/png');
});

const about=$('#about');$('#about-open').addEventListener('click',()=>about.showModal());$('#about-close').addEventListener('click',()=>about.close());about.addEventListener('click',event=>{if(event.target===about){const r=about.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)about.close();}});

function tuneSound(){
  const base=SEASONS[seasonIndex].note;
  audioNodes.forEach((node,i)=>node.frequency.setTargetAtTime(base*[.5,1,1.5,2.002][i],audio.currentTime,1.8));
}
function chime(){const osc=audio.createOscillator(),gain=audio.createGain();osc.type='sine';osc.frequency.value=SEASONS[seasonIndex].note*4;gain.gain.setValueAtTime(.04,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+2);osc.connect(gain).connect(audioGain);osc.start();osc.stop(audio.currentTime+2);}
$('#sound').addEventListener('click',async()=>{
  try{
    if(!audio){const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw new Error('unsupported');audio=new Audio();audioGain=audio.createGain();audioGain.gain.value=0;audioGain.connect(audio.destination);audioNodes=Array.from({length:4},(_,i)=>{const oscillator=audio.createOscillator(),gain=audio.createGain();oscillator.type='sine';gain.gain.value=[.18,.11,.055,.03][i];oscillator.connect(gain).connect(audioGain);oscillator.start();return oscillator;});tuneSound();}
    await audio.resume();audioOn=!audioOn;audioGain.gain.setTargetAtTime(audioOn?.18:0,audio.currentTime,.45);$('#sound').setAttribute('aria-pressed',String(audioOn));$('#sound-label').textContent=audioOn?'Tắt âm thanh':'Bật âm thanh';
  }catch{toast('Trình duyệt này chưa bật được âm thanh. Khu vườn vẫn ở đây.');}
});

new ResizeObserver(resize).observe(canvas);syncPause();resize();schedule();
