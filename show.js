'use strict';
const canvas=document.getElementById('show'),ctx=canvas.getContext('2d',{alpha:false}),replay=document.getElementById('replay');
const TAU=Math.PI*2, clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), lerp=(a,b,t)=>a+(b-a)*t;
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
function rng(seed){return ()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
function layer(w,h){let c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c}
const C={gold:[255,193,98],white:[255,226,174],rose:[255,87,148],blue:[91,176,255],violet:[180,119,255],mint:[99,247,224],red:[255,101,93]};
let W,H,D,shore,water,S,sky,city,fire,fc,glow,gc,textParticles=[],shells=[],ripple=[],start,raf,ended=false;
const schedule=[
[.12,.48,.35,1.12,'gold',.38,'peony'],[1.5,.21,.27,1.02,'rose',.29,'peony'],
[2.0,.78,.30,1.1,'blue',.33,'ring'],[2.75,.50,.22,1.13,'white',.43,'peony'],
[4.0,.14,.43,.91,'violet',.28,'willow'],[4.3,.85,.40,1,'gold',.33,'peony'],
[5.0,.38,.32,1.03,'mint',.34,'peony'],[5.45,.67,.24,1.12,'rose',.36,'ring'],
[6.6,.51,.37,1.08,'gold',.47,'chrysanthemum'],[7.05,.19,.23,.92,'blue',.29,'peony'],
[7.45,.83,.23,.96,'violet',.29,'peony'],[8.5,.28,.36,1.01,'red',.35,'ring'],
[8.8,.72,.33,1.13,'white',.39,'peony'],[9.6,.50,.22,1.0,'mint',.39,'peony'],
[10.7,.15,.28,.94,'gold',.29,'willow'],[10.8,.85,.29,1.05,'rose',.30,'willow'],
[11.65,.50,.34,1.08,'white',.49,'chrysanthemum'],[12.15,.31,.22,.95,'blue',.28,'peony'],
[12.48,.70,.24,.95,'violet',.28,'peony'],[13.15,.10,.40,.9,'gold',.27,'willow'],
[13.3,.90,.40,.9,'gold',.27,'willow'],[14.35,.28,.15,.9,'rose',.22,'peony'],
[14.5,.72,.15,.9,'mint',.22,'peony'],[15.2,.07,.29,.8,'white',.21,'willow'],
[15.45,.93,.29,.8,'gold',.21,'willow'],[16.25,.14,.16,.86,'violet',.21,'peony'],
[16.6,.86,.16,.82,'blue',.21,'peony'],[17.05,.09,.58,.75,'gold',.18,'willow'],
[17.2,.91,.57,.75,'gold',.18,'willow'],[18.12,.075,.18,.73,'gold',.18,'peony'],[18.22,.925,.19,.73,'rose',.18,'peony']
];
function rgb(c,a){return 'rgba('+c[0]+','+c[1]+','+c[2]+','+a+')'}
function light(c,x,y,r,color,alpha){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgb(color,alpha));g.addColorStop(.27,rgb(color,alpha*.48));g.addColorStop(1,rgb(color,0));c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
function makeSky(){
  sky=layer(W,H);const c=sky.getContext('2d'),r=rng(123);
  let g=c.createLinearGradient(0,0,0,shore);
  g.addColorStop(0,'#01030c');g.addColorStop(.42,'#070d20');g.addColorStop(.85,'#132440');g.addColorStop(1,'#35405a');c.fillStyle=g;c.fillRect(0,0,W,H);
  light(c,W*.66,shore*.93,W*.7,[105,101,150],.19);light(c,W*.23,shore*.96,W*.46,[169,90,110],.11);
  for(let i=0;i<Math.min(440,W*.54);i++){let x=r()*W,y=r()*shore*.95,a=.13+r()*.53,s=.25+r()*.85;c.fillStyle=rgb([201,224,255],a);c.fillRect(x,y,s,s);if(s>.95)light(c,x,y,3,[170,200,255],a*.25)}
  // Faint stratospheric haze, not a flat gradient.
  for(let i=0;i<30;i++){const x=r()*W,y=shore*(.73+r()*.22);light(c,x,y,S*(.14+r()*.35),[57,70,111],.017+r()*.016)}
}
function makeCity(){
  city=layer(W,H);const c=city.getContext('2d'),r=rng(672);
  const bands=[{fill:'#17233a',edge:'#253a55',scale:.72,base:.985,alpha:.31},{fill:'#101b2b',edge:'#1b2c43',scale:1,base:1.0,alpha:.50},{fill:'#081321',edge:'#182537',scale:.65,base:1.005,alpha:.78}];
  for(let b=0;b<bands.length;b++){
    const band=bands[b];let x=-8,j=0;
    while(x<W+25){
      let bw=(13+r()*38)*Math.max(.78,S/660)*(.75+b*.17);
      let bh=(.04+r()*.135+(r()<.16?.085:0))*H*band.scale;
      if(b===1){const p=x/W;bh*=1+.48*Math.exp(-Math.pow((p-.27)/.13,2))+.53*Math.exp(-Math.pow((p-.78)/.11,2))}
      let bottom=shore*band.base,top=bottom-bh;
      const side=bw*.19;let g=c.createLinearGradient(x,0,x+bw,0);g.addColorStop(0,band.edge);g.addColorStop(.22,band.fill);g.addColorStop(1,'#080f1e');c.fillStyle=g;c.fillRect(x,top,bw,bh);
      c.fillStyle='rgba(131,168,212,.14)';c.fillRect(x,top,1,bh);c.fillStyle=band.edge;c.fillRect(x+1,top,bw-1,1);
      if(r()>.65){let tw=bw*(.35+r()*.32),tx=x+(bw-tw)/2;c.fillStyle=band.fill;c.fillRect(tx,top-bh*.1,tw,bh*.1);if(r()>.65){c.strokeStyle='#526274';c.lineWidth=.65;c.beginPath();c.moveTo(tx+tw*.5,top-bh*.1);c.lineTo(tx+tw*.5,top-bh*.22);c.stroke();c.fillStyle='#d96575';c.fillRect(tx+tw*.5,top-bh*.22,1.3,1.3)}}
      let stepX=Math.max(3.2,bw/Math.ceil(bw/4.5)),stepY=Math.max(4.3,S*.008);
      for(let wy=top+stepY;wy<bottom-2;wy+=stepY){for(let wx=x+2;wx<x+bw-2;wx+=stepX){let a=r();if(a<.45)continue;let warm=r()>.26, color=warm?[255,190+r()*35,105+r()*60]:[116,181,234];c.fillStyle=rgb(color,band.alpha*(.2+r()*.8));c.fillRect(wx,wy,Math.min(2.5,stepX*.53),1.4+r())}}
      if(b===1&&j%5===1){c.fillStyle='rgba(119,186,244,.14)';c.fillRect(x+bw*.76,top+2,1,bh-4)}
      x+=bw*(.74+r()*.32);j++;
    }
  }
  // A pair of recognizable but fictional illuminated glass spires.
  function tower(px,py,bw,bh,kind){let top=py-bh,x=px-bw/2;const g=c.createLinearGradient(x,0,x+bw,0);g.addColorStop(0,'#293e5b');g.addColorStop(.3,'#0d1b30');g.addColorStop(.7,'#1a2c43');g.addColorStop(1,'#0b1524');c.fillStyle=g;
    c.beginPath();c.moveTo(x,py);c.lineTo(x+bw*.12,top+bh*.08);c.lineTo(px,top);c.lineTo(x+bw*.89,top+bh*.11);c.lineTo(x+bw,py);c.closePath();c.fill();
    for(let v=top+bh*.12;v<py;v+=5){c.fillStyle=rgb([132,190,235],.12+r()*.38);c.fillRect(x+bw*.2,v,bw*.6,1)}
    c.strokeStyle='rgba(148,206,255,.57)';c.lineWidth=.9;c.beginPath();c.moveTo(x,py);c.lineTo(x+bw*.12,top+bh*.08);c.lineTo(px,top);c.stroke();c.strokeStyle='#718fa7';c.beginPath();c.moveTo(px,top);c.lineTo(px,top-bh*.14);c.stroke();light(c,px,top-bh*.14,5,[255,94,110],.9);
  }
  tower(W*.19,shore,S*.054,H*.209,'spire');tower(W*.78,shore,S*.063,H*.26,'spire');
  c.fillStyle='#050a10';c.fillRect(0,shore-3,W,6);
  for(let i=0;i<W/3.1;i++){let x=r()*W,y=shore-3+r()*3;c.fillStyle=rgb([255,190,110],.3+r()*.58);c.fillRect(x,y,1+r()*3,1);if(i%7===0)light(c,x,y,5,[255,174,92],.35)}
  // Water below the skyline, with compressed reflections and broken ripples.
  const cityTop=layer(W,shore);cityTop.getContext('2d').drawImage(city,0,0);
  const wg=c.createLinearGradient(0,shore,0,H);wg.addColorStop(0,'#050e19');wg.addColorStop(.5,'#07101d');wg.addColorStop(1,'#02050c');c.fillStyle=wg;c.fillRect(0,shore,W,H-shore);
  c.save();c.globalAlpha=.35;c.translate(0,shore);c.scale(1,-.37);c.drawImage(cityTop,0,-shore);c.restore();
  ripple=[];for(let i=0;i<1600;i++)ripple.push([r()*W,shore+r()*(H-shore),2+r()*18,r(),r()]);
}
function makeShells(){const r=rng(873);shells=schedule.map((v,k)=>{
  const [launch,nx,ny,flight,col,sz,type]=v, n=Math.round((type==='chrysanthemum'?690:type==='willow'?470:440)*(S<490?.80:1));
  const parts=[];const radius=S*sz;
  for(let i=0;i<n;i++){
    let a=r()*TAU,z=r()*2-1,q=Math.sqrt(1-z*z),spd=radius*(.73+r()*.34);
    if(type==='ring')q=.83+r()*.17;
    if(type==='chrysanthemum'&&i%4===0)q*=.5;
    parts.push({vx:Math.cos(a)*q*spd,vy:Math.sin(a)*q*spd*.93,life:(type==='willow'?2.4:1.7)+r()*1.45,phase:r()*TAU,brightness:.56+r()*.44,size:.45+r()*1.2});
  }
  return {launch,burst:launch+flight,flight,x:W*nx,y:H*ny,color:C[col],type,parts,drag:type==='willow'?.88:.67,gravity:S*(type==='willow'?.14:.085),trail:type==='willow'?.38:.21};
})}
function makeText(){
  const mask=layer(W,H),m=mask.getContext('2d'),r=rng(991);
  const lines=W/H>.93?['Happy New Year,','Syifaa Cantikk Sayangg']:['Happy New Year,','Syifaa Cantikk','Sayangg'];
  let size=Math.min(W*.095,H*.092,94), maxW=W*.88;
  while(size>14){m.font='bold italic '+size+'px Georgia,serif';if(Math.max(...lines.map(l=>m.measureText(l).width))<=maxW)break;size-=1}
  m.textAlign='center';m.textBaseline='middle';m.fillStyle='white';const center=H*.33;lines.forEach((l,i)=>m.fillText(l,W/2,center+(i-(lines.length-1)/2)*size*1.19));
  const pix=m.getImageData(0,0,W,H).data;let gap=Math.max(1.45,Math.min(2.55,size/23));textParticles=[];
  for(let y=Math.floor(center-size*2.2);y<center+size*2.2;y+=gap)for(let x=0;x<W;x+=gap){let ix=Math.floor(x),iy=Math.floor(y);if(iy<0||iy>=H||pix[(iy*W+ix)*4+3]<150)continue;
    let a=r()*TAU,dist=S*(.15+r()*.53);textParticles.push({x:x+(r()-.5)*gap*.7,y:y+(r()-.5)*gap*.7,ox:W/2+Math.cos(a)*dist,oy:center+Math.sin(a)*dist*.8,phase:r()*TAU,size:.75+r()*1.05,delay:r()*.66});
  }
}
function setup(){W=Math.max(1,Math.floor(innerWidth));H=Math.max(1,Math.floor(innerHeight));D=Math.min(devicePixelRatio||1,1.75);S=Math.min(W,H);shore=H*(W/H<.85?.76:.77);water=H-shore;canvas.width=Math.round(W*D);canvas.height=Math.round(H*D);ctx.setTransform(D,0,0,D,0,0);fire=layer(W,H);fc=fire.getContext('2d');glow=layer(W*.5,H*.5);gc=glow.getContext('2d');makeSky();makeCity();makeShells();makeText();}
function point(sh,p,a){let tr=(1-Math.exp(-sh.drag*Math.max(a,0)))/sh.drag;return [sh.x+p.vx*tr,sh.y+p.vy*tr+.5*sh.gravity*a*a]}
function drawShell(sh,t){
  let a=t-sh.burst;if(a< -sh.flight||a>4.2)return;
  const c=fc, color=sh.color;
  if(a<0){let f=clamp((t-sh.launch)/sh.flight);const loc=p=>[sh.x+Math.sin(p*3)*S*.018,shore-(shore-sh.y)*(1-Math.pow(1-p,1.47))];let [x,y]=loc(f);for(let j=18;j>=0;j--){let p=Math.max(0,f-j*.014),[xx,yy]=loc(p),fade=(1-j/19)**2;c.fillStyle=rgb(color,fade*.88);c.beginPath();c.arc(xx,yy,Math.max(.3,1.9*fade),0,TAU);c.fill()}light(c,x,y,9,color,.7);return}
  if(a<.22)light(c,sh.x,sh.y,Math.max(8,S*.15*(1-a/.22)),color,.41*(1-a/.22));
  const bins=Array.from({length:7},()=>[]);
  for(let p of sh.parts){if(a>=p.life)continue;const fade=Math.pow(1-a/p.life,.57)*p.brightness*(.62+.38*Math.pow(Math.sin(t*22+p.phase),2));if(fade<.035)continue;let [x,y]=point(sh,p,a),[bx,by]=point(sh,p,Math.max(0,a-sh.trail));if(y>=shore+10)continue;bins[Math.min(6,Math.floor(fade*7))].push([x,y,bx,by,p]);}
  for(let i=0;i<7;i++){
    let v=(i+1)/7;let bucket=bins[i];if(!bucket.length)continue;c.lineWidth=Math.max(.53,S/1000)*(.7+v*.55);c.strokeStyle=rgb(color,v*.52);c.beginPath();for(let p of bucket){c.moveTo(p[2],p[3]);c.lineTo(p[0],p[1])}c.stroke();
    c.fillStyle=rgb(color,v);c.beginPath();for(let [x,y,bx,by,p] of bucket){let s=p.size*(.56+v*.66);c.rect(x-s*.5,y-s*.5,s,s);if(p.phase>3){c.rect(lerp(bx,x,.34),lerp(by,y,.34),.65,.65)}}c.fill();
    if(i>2){c.fillStyle=rgb([255,246,217],v*.9);c.beginPath();for(let [x,y,,,p] of bucket){if(p.phase<5.5)c.rect(x-.43,y-.43,.86,.86)}c.fill()}
  }
}
function drawTitle(t){
  if(t<15.1)return;let elapsed=t-15.1;
  fc.save();fc.globalCompositeOperation='lighter';
  for(let p of textParticles){let f=smooth((elapsed-p.delay)/1.75);if(f<=0)continue;let wobble=(1-f)*Math.sin(t*5+p.phase)*12;let x=lerp(p.ox,p.x,f)+wobble,y=lerp(p.oy,p.y,f)+wobble*.5;let tw=.70+.30*Math.sin(t*5+p.phase)**2;let opacity=clamp(elapsed*1.1)*(.65+f*.35)*tw;fc.fillStyle=rgb([255,191+Math.floor(42*tw),114+Math.floor(100*tw)],opacity);let s=p.size*(.85+f*.65);fc.fillRect(x-s/2,y-s/2,s,s);if(f<.98){fc.strokeStyle=rgb(C.gold,opacity*.22);fc.lineWidth=.65;fc.beginPath();fc.moveTo(x,y);fc.lineTo(x+(p.ox-p.x)*.045,y+(p.oy-p.y)*.045);fc.stroke()}}
  fc.restore();
}
function draw(t){
  ctx.setTransform(D,0,0,D,0,0);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.drawImage(sky,0,0,W,H);
  fc.clearRect(0,0,W,H);fc.globalCompositeOperation='lighter';for(let sh of shells)drawShell(sh,t);drawTitle(t);
  gc.clearRect(0,0,glow.width,glow.height);gc.drawImage(fire,0,0,glow.width,glow.height);
  ctx.save();ctx.globalCompositeOperation='screen';ctx.filter='blur('+Math.max(5,S*.012)+'px)';ctx.globalAlpha=.85;ctx.drawImage(glow,0,0,W,H);ctx.filter='blur(1.7px)';ctx.globalAlpha=.70;ctx.drawImage(fire,0,0,W,H);ctx.filter='none';ctx.globalAlpha=1;ctx.drawImage(fire,0,0,W,H);ctx.restore();
  ctx.drawImage(city,0,0,W,H);
  // Firework light on the waterfront: vertical compression, moving wave slices.
  ctx.save();ctx.beginPath();ctx.rect(0,shore,W,water);ctx.clip();ctx.globalCompositeOperation='screen';
  for(let j=0;j<water;j+=2){let sourceY=shore-(j/water)*shore;let shift=Math.sin(j*.22+t*4.4)*7+Math.sin(j*.103-t*2.9)*4;let a=(.16+.64*Math.pow(Math.sin(j*.81+t*4),8))*(1-j/water*.67);ctx.globalAlpha=a*.84;ctx.drawImage(fire,0,clamp(sourceY,0,H-3),W,3,shift,shore+j,W,2.2)}
  for(let p of ripple){let [x,y,l,v,phase]=p,osc=.42+.58*Math.sin(t*1.9+phase*TAU+y*.08)**2;ctx.fillStyle=rgb(v>.74?[235,165,95]:[105,145,195],(.02+v*.12)*osc);ctx.fillRect(x+Math.sin(t*.8+phase*TAU)*5,y,l*(.25+(y-shore)/water),.7)}
  ctx.restore();
}
function run(now){if(start===undefined)start=now;let t=Math.min((now-start)/1000,20);draw(t);if(t<20){raf=requestAnimationFrame(run)}else{ended=true;replay.classList.add('show')}}
function play(){cancelAnimationFrame(raf);ended=false;start=undefined;replay.classList.remove('show');raf=requestAnimationFrame(run)}
replay.addEventListener('click',play);let resizeTimer;window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{setup();if(ended)draw(20)},90)});setup();play();
