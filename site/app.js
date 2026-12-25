const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const journey = { morning: "walk", evening: "nightwalk", island: "poetry" };
const choices = {
  morning: {walk:"沿白堤慢慢走",boat:"先坐船看湖面"},
  evening: {nightwalk:"湖边夜色与灯影",teahouse:"找间茶室坐一会儿"},
  island: {poetry:"一段关于西湖的诗",route:"一条自己的湖上路线"}
};
const routeOptions = {
  walk: {title:"白堤与湖岸散步",detail:"断桥残雪 → 白堤 → 平湖秋月",tip:"步行约 1.5 小时"},
  boat: {title:"从湖面认识西湖",detail:"湖滨码头 → 湖心岛 → 三潭印月",tip:"留意当日游船航线与末班时间"},
  nightwalk: {title:"把夜色留给湖边",detail:"长桥公园 → 雷峰塔远眺 → 南山路",tip:"日落时间随季节变化"},
  teahouse: {title:"在茶香里停一停",detail:"花港观鱼 → 太子湾 → 湖畔茶室",tip:"茶室营业时间请出发前确认"},
  poetry: {title:"带走一首西湖的诗",detail:"苏堤春晓 → 曲院风荷 → 孤山",tip:"适合慢走与阅读"},
  route: {title:"给自己一条湖上路线",detail:"花港码头 → 小瀛洲 → 湖心亭",tip:"船线与登岛安排以现场公告为准"}
};

function seeded(seed){let x=seed>>>0;return()=>{x=(x*1664525+1013904223)>>>0;return x/4294967296}}
function path(ctx,points){ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);ctx.closePath()}
function mountain(ctx,w,h,base,peaks,color,alpha=1){
  ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(0,h*base);
  peaks.forEach(([x,y],i)=>{if(i===0)ctx.lineTo(w*x,h*y);else ctx.quadraticCurveTo(w*(peaks[i-1][0]+x)/2,h*(peaks[i-1][1]+y)/2,w*x,h*y)});
  ctx.lineTo(w,h*base);ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.closePath();ctx.fill();ctx.restore();
}
class LakeScene{
  constructor(canvas,index){
    this.canvas=canvas;this.ctx=canvas.getContext("2d");this.kind=canvas.dataset.art;this.index=index;this.w=0;this.h=0;this.dpr=1;this.time=0;this.running=false;this.last=0;this.random=seeded(index+29);
    this.mist=Array.from({length:14},()=>({x:this.random(),y:.42+this.random()*.3,r:.025+this.random()*.055,s:.4+this.random()*.8}));
    this.stars=Array.from({length:90},()=>({x:this.random(),y:this.random()*.42,a:.15+this.random()*.6,p:this.random()*6}));
    this.resize();this.draw(0);
  }
  resize(){const rect=this.canvas.getBoundingClientRect();this.w=Math.max(1,rect.width);this.h=Math.max(1,rect.height);this.dpr=Math.min(window.devicePixelRatio||1,2);this.canvas.width=Math.round(this.w*this.dpr);this.canvas.height=Math.round(this.h*this.dpr);this.ctx.setTransform(this.dpr,0,0,this.dpr,0,0);this.draw(this.time)}
  start(){if(this.running)return;this.running=true;this.last=0;this.frame=requestAnimationFrame(t=>this.tick(t))}
  stop(){this.running=false;if(this.frame)cancelAnimationFrame(this.frame)}
  tick(now){if(!this.running)return;const dt=this.last?Math.min((now-this.last)/1000,.05):0;this.last=now;this.time+=dt;this.draw(this.time);this.frame=requestAnimationFrame(t=>this.tick(t))}
  draw(t){
    const c=this.ctx,w=this.w,h=this.h,k=this.kind;const horizon=k==="dawn"?.49:k==="sunset"?.51:k==="night"?.48:.47;
    const palettes={
      dawn:["#172b32","#47636a","#a9b8ac","#d9c9a7","#7b9992","#d4d1b8"],
      bridge:["#182c31","#3e6260","#9baea0","#c6c6a4","#5e897e","#d5d1b5"],
      sunset:["#242d36","#725d58","#d5a16f","#edc68d","#b8795e","#e7c99d"],
      island:["#111f2a","#354c59","#879c9b","#c4c1aa","#6f9290","#d6c9a7"],
      night:["#0b1723","#1c3441","#536c72","#9a9c87","#3e6262","#d1b77d"]
    }[k];
    const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,palettes[0]);sky.addColorStop(.52,palettes[1]);sky.addColorStop(1,palettes[2]);c.fillStyle=sky;c.fillRect(0,0,w,h);
    if(k==="night"||k==="island"){this.stars.forEach(s=>{const a=s.a*(.7+.3*Math.sin(t*.7+s.p));c.fillStyle="rgba(245,229,192,"+a+")";c.beginPath();c.arc(s.x*w,s.y*h,1.05,0,Math.PI*2);c.fill()})}
    const sunX=k==="sunset"?.73:k==="night"||k==="island"?.72:.68,sunY=k==="sunset"?.38:k==="night"||k==="island"?.27:.29;
    const glow=c.createRadialGradient(w*sunX,h*sunY,1,w*sunX,h*sunY,w*.24);glow.addColorStop(0,k==="night"||k==="island"?"#e6d6ad55":palettes[3]+"aa");glow.addColorStop(1,"transparent");c.fillStyle=glow;c.fillRect(0,0,w,h*.8);
    c.fillStyle=k==="night"||k==="island"?"#e9dfc4":"#f1d6a8";c.globalAlpha=k==="dawn"?.55:k==="bridge"?.42:.9;c.beginPath();c.arc(w*sunX,h*sunY,k==="night"||k==="island"?w*.035:w*.047,0,Math.PI*2);c.fill();c.globalAlpha=1;
    mountain(c,w,h,.62,[[0,.53],[.09,.35],[.18,.47],[.29,.31],[.39,.5],[.52,.34],[.63,.48],[.76,.29],[.88,.44],[1,.32]],palettes[2],.38);
    mountain(c,w,h,.66,[[0,.6],[.12,.45],[.23,.56],[.36,.39],[.49,.55],[.62,.4],[.76,.56],[.88,.42],[1,.54]],palettes[1],.65);
    mountain(c,w,h,.7,[[0,.66],[.15,.57],[.28,.64],[.43,.52],[.57,.66],[.72,.53],[.86,.64],[1,.56]],palettes[4],.8);
    const water=c.createLinearGradient(0,h*horizon,0,h);water.addColorStop(0,palettes[4]);water.addColorStop(1,k==="night"?"#0b1c25":"#304f50");c.fillStyle=water;c.fillRect(0,h*horizon,w,h*(1-horizon));
    // A restrained, broken reflection rather than a flat gradient.
    for(let i=0;i<35;i++){const y=h*(horizon+.035+i*.012),width=(w*.035+i*w*.003)*(0.65+.35*Math.sin(t*.8+i));const x=w*sunX-width/2+Math.sin(i*2+t*.3)*w*.012;c.globalAlpha=(1-i/42)*.17;c.strokeStyle=k==="night"?"#e6d3a3":palettes[3];c.lineWidth=i%4===0?2:1;c.beginPath();c.moveTo(x,y);c.lineTo(x+width,y+Math.sin(t+i)*1.2);c.stroke()}c.globalAlpha=1;
    // Far shore, willow rhythm and soft haze.
    c.strokeStyle=palettes[5];c.globalAlpha=.35;c.lineWidth=1;c.beginPath();c.moveTo(0,h*.64);c.quadraticCurveTo(w*.5,h*.61,w,h*.65);c.stroke();c.globalAlpha=1;
    if(k==="bridge"||k==="dawn"){
      // White causeway and its low arched bridge.
      c.fillStyle="#b8b59f";c.globalAlpha=.78;path(c,[[0,h*.64],[w*.18,h*.625],[w*.35,h*.64],[w*.53,h*.635],[w*.68,h*.65],[w*.68,h*.665],[w*.5,h*.653],[w*.32,h*.66],[w*.15,h*.645],[0,h*.66]]);c.fill();c.globalAlpha=1;
      c.strokeStyle="#d5c9aa";c.lineWidth=Math.max(2,w*.003);c.beginPath();c.moveTo(w*.34,h*.64);c.quadraticCurveTo(w*.41,h*.55,w*.49,h*.64);c.stroke();
      // Willow trees: slender trunks and hanging brush strokes.
      for(let i=0;i<10;i++){const x=w*(.04+i*.065),y=h*(.615+Math.sin(i)*.008);c.strokeStyle="#273f39";c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+5,y-h*.06,x+2,y-h*.13);c.stroke();for(let j=0;j<5;j++){c.strokeStyle="#8fa18a";c.globalAlpha=.52;c.lineWidth=1.4;c.beginPath();c.moveTo(x+2,y-h*.11);c.quadraticCurveTo(x+(j-2)*7,y-h*(.08+j*.004),x+(j-2)*11,y-h*.025);c.stroke()}c.globalAlpha=1}
    }
    if(k==="sunset"||k==="night"){
      // Leifeng pagoda silhouette, readable but painterly.
      const x=w*.72,y=h*.57,s=Math.min(w,h)*.34;c.save();c.translate(x,y);c.fillStyle=k==="night"?"#101f24":"#34413d";
      c.fillRect(-s*.035,-s*.82,s*.07,s*.8);
      for(let level=0;level<5;level++){const yy=-s*(.72-level*.16),ww=s*(.16+level*.105);c.beginPath();c.moveTo(-ww,yy);c.lineTo(0,yy-s*.09);c.lineTo(ww,yy);c.lineTo(ww*.88,yy+s*.025);c.lineTo(-ww*.88,yy+s*.025);c.closePath();c.fill();c.fillRect(-ww*.72,yy+s*.025,ww*1.44,s*.105)}
      c.beginPath();c.moveTo(-s*.04,-s*.81);c.lineTo(0,-s*.96);c.lineTo(s*.04,-s*.81);c.fill();c.restore();
      // shoreline trees
      for(let i=0;i<15;i++){const x=w*(.45+i*.045),y=h*(.68+Math.sin(i*2)*.012),r=h*(.025+(i%3)*.008);c.fillStyle="#172b2a";c.beginPath();c.arc(x,y-r*.3,r,0,Math.PI*2);c.fill();c.fillRect(x-1,y-r*.2,3,r*1.4)}
    }
    if(k==="island"){
      // Three small stone lanterns on the island, each with a reflection.
      for(let i=0;i<3;i++){const x=w*(.48+i*.085),y=h*(.66+Math.sin(i)*.008),s=h*.08;c.fillStyle="#293f40";c.fillRect(x-s*.12,y-s*.65,s*.24,s*.65);c.fillRect(x-s*.24,y-s*.7,s*.48,s*.09);c.fillRect(x-s*.18,y-s*.82,s*.36,s*.12);c.fillStyle="#e7d8b2";c.globalAlpha=.75;c.beginPath();c.arc(x,y-s*.72,s*.025,0,Math.PI*2);c.fill();c.globalAlpha=1;c.strokeStyle="#d3bd8d66";c.lineWidth=1;c.beginPath();c.moveTo(x,y+3);c.lineTo(x+Math.sin(t+i)*5,y+s*.55);c.stroke()}
    }
    // A tiny boat: a moving brushstroke that gives the lake scale.
    const bx=w*(.25+((t*.012)%1)*.55),by=h*(.73+Math.sin(t*.6)*.008);c.save();c.translate(bx,by);c.fillStyle="#172d31";c.beginPath();c.moveTo(-w*.025,0);c.quadraticCurveTo(0,h*.018,w*.025,0);c.lineTo(w*.018,h*.009);c.lineTo(-w*.018,h*.009);c.fill();c.strokeStyle="#d5c6a5";c.lineWidth=1;c.beginPath();c.moveTo(0,0);c.lineTo(0,-h*.045);c.stroke();c.restore();
    // Mist bands drift slowly across the water and the lower mountain slopes.
    this.mist.forEach((m,i)=>{const x=((m.x*w+t*m.s*4)%(w*1.3))-w*.15,y=m.y*h+Math.sin(t*.18+i)*h*.008;const g=c.createRadialGradient(x,y,0,x,y,m.r*w);g.addColorStop(0,k==="night"?"#a5b9b355":"#e2dfc7aa");g.addColorStop(1,"transparent");c.fillStyle=g;c.fillRect(x-m.r*w,y-m.r*w*.45,m.r*w*2,m.r*w*.9)});
    // Water ripple strokes: sparse, irregular, never a tiled pattern.
    for(let i=0;i<24;i++){const x=(i*137%997)/997*w,y=h*(.69+(i%8)*.036),len=w*(.008+(i%5)*.004),offset=Math.sin(t*.7+i*3)*2;c.strokeStyle=k==="night"?"#d6c49a":"#c3d0bb";c.globalAlpha=.1+(i%3)*.035;c.lineWidth=1;c.beginPath();c.moveTo(x-len,y+offset);c.quadraticCurveTo(x,y+offset-1,x+len,y+offset);c.stroke()}c.globalAlpha=1;
    // Fine atmospheric wash at the horizon.
    const haze=c.createLinearGradient(0,h*horizon-h*.04,0,h*horizon+h*.14);haze.addColorStop(0,"transparent");haze.addColorStop(.5,k==="night"?"#9aab9b18":"#e0ddc688");haze.addColorStop(1,"transparent");c.fillStyle=haze;c.fillRect(0,h*horizon-h*.04,w,h*.18);
  }
}
// Build a single pinned cinema stage. The long runway is the film reel: scroll position drives camera cuts.
const filmRoot=$("#film"), routeSection=$("#your-route"), filmScenes=$$(".film-scene");
const cinemaStage=document.createElement("div");cinemaStage.className="cinema-stage";cinemaStage.setAttribute("aria-label","西湖电影放映画面");
const filmRunway=document.createElement("div");filmRunway.className="film-runway";filmRunway.setAttribute("aria-hidden","true");
filmScenes.forEach((scene,index)=>{cinemaStage.appendChild(scene);const step=document.createElement("div");step.className="film-step";step.dataset.step=String(index);filmRunway.appendChild(step)});
filmRoot.insertBefore(cinemaStage,filmRoot.firstChild);filmRoot.insertBefore(filmRunway,routeSection);
filmScenes.forEach((scene,index)=>{scene.style.opacity=index===0?"1":"0";scene.style.transform=index===0?"scale(1)":"scale(1.12)";scene.classList.toggle("is-active",index===0);scene.setAttribute("aria-hidden",String(index!==0))});

const canvases=$$(".scene-canvas").map((canvas,i)=>new LakeScene(canvas,i));
window.addEventListener("resize",()=>canvases.forEach(scene=>scene.resize()),{passive:true});

function setChoice(group,value){
  journey[group]=value;
  const buttons=$$('[data-choice]',$("#choice-"+group));
  buttons.forEach(button=>{const selected=button.dataset.choice===value;button.classList.toggle("selected",selected);button.setAttribute("aria-pressed",String(selected))});
  updateRecap();
}
$$("[data-choice]").forEach(button=>button.addEventListener("click",()=>{const group=button.closest(".scene-choice").id.replace("choice-","");setChoice(group,button.dataset.choice);button.animate?.([{transform:"translateY(0)"},{transform:"translateY(-3px)"},{transform:"translateY(0)"}],{duration:260})}));

$$("[data-reveal]").forEach(button=>button.addEventListener("click",()=>{
  const panel=$("#reveal-"+button.dataset.reveal);if(!panel)return;
  const opening=panel.hidden;panel.hidden=!opening;button.setAttribute("aria-expanded",String(opening));button.querySelector("span").textContent=opening?"−":"＋";
  if(opening&&window.gsap&&!reduceMotion)gsap.fromTo(panel,{autoAlpha:0,y:12},{autoAlpha:1,y:0,duration:.45,ease:"power2.out"});
}));
function updateRecap(){
  const values=Object.entries(journey).map(([group,value])=>choices[group][value]);
  const recap=$("#journey-recap");if(recap)recap.innerHTML='<span>YOUR STORY</span><strong>'+values.join(" · ")+'</strong>';
  renderRoute();
}
function renderRoute(){
  const selected=[journey.morning,journey.evening,journey.island];
  const names=["DAY 01 · 清晨","DAY 02 · 黄昏","DAY 03 · 湖心"];
  const html=selected.map((key,i)=>{const item=routeOptions[key];return '<article class="route-day"><span>'+names[i]+'</span><h3>'+item.title+'</h3><p>'+item.detail+'</p><small>'+item.tip+'</small></article>'}).join("");
  const target=$("#route-result");if(target)target.innerHTML=html;
}
function currentScene(index){
  const labels=$$(".film-scene");$("#progress-label").textContent=labels[index]?.dataset.title||"西湖来信";$("#progress-count").textContent=String(index+1).padStart(2,"0")+" / 05";$("#progress-bar").style.width=((index+1)/5*100)+"%";
}
let activeSceneIndex=0;
function activateScene(index){
  index=Math.max(0,Math.min(4,index));activeSceneIndex=index;currentScene(index);
  filmScenes.forEach((scene,i)=>{const active=i===index;scene.classList.toggle("is-active",active);scene.setAttribute("aria-hidden",String(!active));});
  if(!reduceMotion)canvases.forEach((scene,i)=>i===index?scene.start():scene.stop());
}
activateScene(0);

$$("[data-next]").forEach(button=>button.addEventListener("click",()=>filmRunway.querySelector('[data-step="1"]').scrollIntoView({behavior:reduceMotion?"auto":"smooth"})));
$("#replay-film").addEventListener("click",()=>{filmRunway.querySelector('[data-step="0"]').scrollIntoView({behavior:reduceMotion?"auto":"smooth"});$$(".discovery-card").forEach(el=>el.hidden=true)});
$("#back-to-film").addEventListener("click",()=>filmRunway.querySelector('[data-step="0"]').scrollIntoView({behavior:reduceMotion?"auto":"smooth"}));
$("#copy-route").addEventListener("click",async()=>{
  const text=["我的西湖慢游路线",...Object.entries(journey).map(([group,key],i)=>["第一天","第二天","第三天"][i]+"："+routeOptions[key].title+"｜"+routeOptions[key].detail)].join("\n");
  const button=$("#copy-route");
  try{await navigator.clipboard.writeText(text);button.textContent="已复制路线 ✓"}catch{button.textContent="请手动选择路线文字"}
});
renderRoute();updateRecap();

// The sound control creates a very quiet, opt-in ambient bed. Nothing plays before a user gesture.
let audioContext=null,ambientNodes=null;
$("#sound-toggle").addEventListener("click",async()=>{
  const button=$("#sound-toggle"),enabled=button.getAttribute("aria-pressed")!=="true";
  if(enabled){
    const AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx)return;
    audioContext=audioContext||new AudioCtx();await audioContext.resume();
    const buffer=audioContext.createBuffer(1,audioContext.sampleRate*2,audioContext.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*.12;
    const noise=audioContext.createBufferSource();noise.buffer=buffer;noise.loop=true;
    const filter=audioContext.createBiquadFilter();filter.type="lowpass";filter.frequency.value=420;
    const gain=audioContext.createGain();gain.gain.setValueAtTime(0,audioContext.currentTime);gain.gain.linearRampToValueAtTime(.055,audioContext.currentTime+1.8);
    noise.connect(filter).connect(gain).connect(audioContext.destination);noise.start();ambientNodes={noise,gain};
  }else if(ambientNodes){ambientNodes.gain.gain.setTargetAtTime(0,audioContext.currentTime,.25);ambientNodes.noise.stop(audioContext.currentTime+1);ambientNodes=null}
  button.setAttribute("aria-pressed",String(enabled));button.querySelector("span").textContent=enabled?"ON":"OFF";
});

// GSAP turns scroll into a continuous camera language: crossfades, lens push-ins and chapter cuts.
if(window.gsap&&window.ScrollTrigger&&!reduceMotion){
  gsap.registerPlugin(ScrollTrigger);
  gsap.set(filmScenes.slice(1),{autoAlpha:0,scale:1.12});
  filmScenes.forEach((scene,index)=>{if(index===0)return;
    const previous=filmScenes[index-1],step=filmRunway.querySelector('[data-step="'+index+'"]');
    const timeline=gsap.timeline({scrollTrigger:{trigger:step,start:"top top",end:"bottom top",scrub:1,onEnter:()=>activateScene(index),onEnterBack:()=>activateScene(index-1),onUpdate:self=>{if(self.progress>.52)activateScene(index);else activateScene(index-1)}}});
    timeline.to(previous,{autoAlpha:0,scale:1.1,duration:1,ease:"none"},0)
      .fromTo(scene,{autoAlpha:0,scale:1.12},{autoAlpha:1,scale:1,duration:1,ease:"none"},0)
      .fromTo(scene.querySelector(".scene-copy,.finale-copy"),{y:34,autoAlpha:0},{y:0,autoAlpha:1,duration:.45,ease:"none"},.48);
  });
  gsap.from(".route-day",{scrollTrigger:{trigger:".route-result",start:"top 80%"},y:35,autoAlpha:0,stagger:.15,duration:.8,ease:"power3.out"});
}else{
  const updateFilm=()=>{const rect=filmRunway.getBoundingClientRect();const progress=Math.max(0,Math.min(4,Math.floor((-rect.top+innerHeight*.45)/innerHeight)));activateScene(progress)};
  window.addEventListener("scroll",updateFilm,{passive:true});updateFilm();
}
