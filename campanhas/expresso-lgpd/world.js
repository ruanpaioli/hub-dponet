import {fnv1a,mulberry32} from './engine.js';

// Track geometry: a fork every SPACING logical units, branches 109 units off centre
const SPACING=1400,BRANCH=109,CH=600,TAU=Math.PI*2,BUDGET=3,SHADOW=.21;
const smooth=t=>t*t*(3-2*t);
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const rgb=v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16));
const mix=(a,b,t)=>{const x=rgb(a),y=rgb(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('');};
function rounded(c,x,y,w,h,r,color){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();}
function ellipse(c,x,y,rx,ry,rot){c.moveTo(x+rx*Math.cos(rot),y+rx*Math.sin(rot));c.ellipse(x,y,rx,ry,rot,0,TAU);}
function circle(c,x,y,r){c.moveTo(x+r,y);c.arc(x,y,r,0,TAU);}
function stream(key){let s=fnv1a(key);return ()=>{const v=mulberry32(s);s=v.state;return v.value;};}
const pick=(r,list)=>list[Math.floor(r()*list.length)];
function weighted(r,table){
  const entries=Object.entries(table);let n=r()*entries.reduce((sum,[,w])=>sum+w,0);
  for(const [key,w] of entries)if((n-=w)<0)return key;
  return entries[0][0];
}
// Share of the full branch spread at z, the same curve as World.xAt
function spread(z){
  const t=z-Math.floor((z+1e-5)/SPACING)*SPACING;
  if(t<=0||t>=640)return 0;
  return t<145?smooth(t/145):t>485?smooth((640-t)/155):1;
}
// Clear distance from the centre line that scenery keeps at z
function corridor(z,r=0){return BRANCH*Math.max(spread(z-50),spread(z),spread(z+50))+44+r;}
function straight(z,margin){const t=((z%SPACING)+SPACING)%SPACING;return t-margin>=640&&t+margin<=SPACING;}

// Ground, fields, trees and props of each biome; a run cycles them every 1.5 km
const BASE={
  ground:'#ead79f',blot:'#e2cb8c',tuft:'#cdb87c',shadow:'#7a6630',
  fields:[['#8cbf83','plain'],['#b7d5a5','rows'],['#dcc684','stripes'],['#a9c98a','rows'],['#cfdba0','plain'],['#9fc47c','dots']],
  trees:[['#4f8a5e','#6ea66f','#8cbf83'],['#3d7151','#5c9163','#86b57d'],['#5c9163','#78a873','#a3cc8e']],
  pine:['#2f5d4a','#3f7559','#5c9163'],pineMix:0,snowy:false,night:false,frozen:false,lamps:false,
  rock:['#a39e93','#c7c1b4'],water:['#cfe0b0','#86c3c8','#b5dfe0'],road:'#d6c295',
  roof:['#b86b4f','#c98a52','#8e6a58'],wall:'#fff0d0',window:'#79b8bc',
  flowers:['#fffaf0','#f0d36a','#e9a3a0','#c3a6dd'],
  cells:{field:6,grove:4,forest:2,meadow:2,pond:1,orchard:.3},
  edge:{bush:4,tree:3,rock:1,flower:2},river:.4,village:.12
};
export const BIOMES=[
  {name:'meadow'},
  {name:'wheat',ground:'#ecd8a0',fields:[['#dcc684','stripes'],['#e6d08d','rows'],['#d2b663','stripes'],['#c8ad5c','rows'],['#b7cf8f','plain'],['#e8d7a3','plain']],
    cells:{field:10,hay:3,grove:1,meadow:1,windmill:.6},edge:{bush:3,hay:2,tree:1,flower:1},river:.25,village:.15},
  {name:'forest',ground:'#cfd49c',blot:'#c3ca8e',tuft:'#a9b47a',fields:[['#a6be87','plain'],['#b9cc93','rows']],
    trees:[['#3d7151','#4f8a5e','#78a873'],['#2f5f45','#447a55','#6b9c6a'],['#4a7d4f','#62965c','#8cbf83']],pineMix:.25,
    cells:{forest:8,pines:3,meadow:1,pond:1,field:1},edge:{tree:5,pine:2,bush:3,rock:1},river:.3,village:.05},
  {name:'lakes',ground:'#d7dfb1',blot:'#cad6a2',tuft:'#b3c48e',fields:[['#b7d5a5','plain'],['#9fc47c','rows'],['#c9dba6','plain']],
    water:['#c4d9a6','#7dbcc4','#a9d7da'],cells:{lake:5,grove:3,meadow:2,field:2,forest:1},edge:{bush:3,tree:2,reed:2,flower:1},river:.85,village:.1},
  {name:'village',ground:'#e5d1a4',fields:[['#cbd49d','rows'],['#9fb879','plain'],['#dcc684','stripes'],['#c4a978','rows']],road:'#bdb4a2',
    roof:['#0763a0','#c97b4f','#243155','#5f7f86','#ba2980','#b86b4f'],cells:{garden:3,field:3,grove:3,orchard:1,meadow:1,hamlet:3},
    edge:{bush:3,tree:2,lamp:1,flower:1},river:.3,village:1,lamps:true},
  {name:'autumn',ground:'#e8c997',blot:'#dfbc85',tuft:'#c9a46a',fields:[['#d9bb77','stripes'],['#b98d58','rows'],['#c9a46a','plain'],['#d6a85e','rows'],['#a8925a','plain']],
    trees:[['#ae5a3a','#d9734a','#f0a76a'],['#b8742e','#d99a3e','#f2c46a'],['#9c4a33','#c25f3f','#e58a5c'],['#7f8a45','#a2a957','#cfcf7a']],
    flowers:['#d9734a','#f0a76a','#c25f3f','#e2bd52'],cells:{field:5,grove:3,forest:2,hay:2,meadow:1,pumpkin:1},edge:{tree:3,bush:2,hay:1,leaf:2},river:.3,village:.15},
  {name:'desert',ground:'#edd8ac',blot:'#e6cc98',tuft:'#d4b98a',shadow:'#8a5e2a',fields:[],trees:[['#5c9163','#76a86a','#9cc47e']],
    rock:['#c98e62','#e0ae84'],water:['#9fc47c','#6fb5bd','#a3d6d8'],roof:['#c98e62','#b8754f'],wall:'#f3e0bd',
    cells:{dunes:5,scrub:3,rocks:2,oasis:1},edge:{cactus:3,rock:2,scrub:3},river:0,village:.04},
  {name:'snow',ground:'#e9f0ec',blot:'#dde8e3',tuft:'#c9d8d1',shadow:'#4a6a76',fields:[['#f6f8f5','rows'],['#dde9e3','plain']],
    trees:[['#5d7f70','#7d9c8c','#eef4f1']],pine:['#41705c','#5a8a73','#7aa58e'],pineMix:1,snowy:true,rock:['#9aa3a3','#c2c9c8'],
    water:['#f4f8f6','#bcd9e2','#e1eff3'],frozen:true,roof:['#7d5a4a','#5f6f7a','#8e5f4a'],road:'#cfd6d3',flowers:['#ffffff'],
    cells:{pines:5,frozen:2,meadow:2,field:2},edge:{pine:4,rock:2,bush:1},river:.3,village:.12},
  {name:'night',ground:'#343e4a',blot:'#3a4552',tuft:'#46525f',shadow:'#05080c',
    fields:[['#3d4b4b','rows'],['#44544f','plain'],['#3a4740','stripes'],['#4a4f45','rows']],
    trees:[['#1f332d','#2b463c','#3f5a4c'],['#24372f','#30493e','#46604f']],pine:['#1c2f29','#28423a','#38544a'],
    rock:['#4f565c','#646c72'],water:['#3d4d50','#24404f','#3a6070'],road:'#4c535a',roof:['#5a3a35','#4a4040','#3d4a55'],
    wall:'#8a8270',window:'#ffd978',flowers:['#6f7a86'],cells:{field:3,grove:2,forest:2,meadow:1,hamlet:2,pond:1},
    edge:{bush:3,tree:2,lamp:2},river:.3,village:.8,lamps:true,night:true}
].map(b=>({...BASE,...b}));

const SIZE={tree:[10,17],bush:[5,8],pine:[8,13],rock:[4,9],cactus:[8,12],hay:[6,8],scrub:[4,7],flower:[12,24],reed:[5,7],
  leaf:[12,22],lamp:[3,3],palm:[12,16],sheep:[5,5],pumpkin:[3,4.5],house:[16,22],windmill:[10,10]};
const sizeOf=(kind,r)=>{const [a,b]=SIZE[kind];return a+r()*(b-a);};
const GROUND_PROPS=new Set(['flower','leaf','reed','rock','hay','pumpkin','sheep','scrub','bush']);
const TALL=new Set(['tree','pine','palm','cactus']);

// Point props, drawn into the cached ground tiles around their base point
const PAINT={
  tree(c,X,Y,p){
    const r=p.r,[a,b,d]=p.pal;
    c.fillStyle=a;c.beginPath();c.arc(X,Y,r,0,TAU);c.fill();
    c.fillStyle=b;c.beginPath();c.arc(X-r*.16,Y-r*.18,r*.78,0,TAU);c.fill();
    c.fillStyle=d;c.beginPath();c.arc(X-r*.36,Y-r*.4,r*.3,0,TAU);c.fill();
  },
  bush(c,X,Y,p){
    const r=p.r,[a,b]=p.pal;
    c.fillStyle=a;c.beginPath();circle(c,X,Y,r);circle(c,X+r*.8,Y+r*.25,r*.75);circle(c,X-r*.7,Y+r*.3,r*.7);c.fill();
    c.fillStyle=b;c.beginPath();circle(c,X-r*.2,Y-r*.25,r*.6);circle(c,X+r*.65,Y,r*.42);c.fill();
  },
  pine(c,X,Y,p){
    star(c,X,Y,p.r,p.r*.6,9,p.rot,p.pal[0]);
    star(c,X-p.r*.1,Y-p.r*.14,p.r*.68,p.r*.4,9,p.rot+.3,p.pal[1]);
    if(p.snow){c.fillStyle='#e8f1ed';c.beginPath();c.ellipse(X-p.r*.22,Y-p.r*.26,p.r*.42,p.r*.32,-.6,0,TAU);c.fill();c.fillStyle='#ffffff';c.beginPath();c.arc(X-p.r*.3,Y-p.r*.34,p.r*.16,0,TAU);c.fill();}
    else{c.fillStyle=p.pal[2];c.beginPath();c.arc(X-p.r*.18,Y-p.r*.22,p.r*.18,0,TAU);c.fill();}
  },
  palm(c,X,Y,p){
    const r=p.r;c.save();c.translate(X,Y);c.rotate(p.rot);
    c.fillStyle='#4f8a5e';c.beginPath();for(let i=0;i<7;i++){const a=i*TAU/7;ellipse(c,Math.cos(a)*r*.52,Math.sin(a)*r*.52,r*.56,r*.2,a);}c.fill();
    c.fillStyle='#78b06a';c.beginPath();for(let i=0;i<7;i++){const a=i*TAU/7+.2;ellipse(c,Math.cos(a)*r*.4,Math.sin(a)*r*.4,r*.36,r*.09,a);}c.fill();
    c.fillStyle='#8a6a45';c.beginPath();c.arc(0,0,r*.16,0,TAU);c.fill();c.restore();
  },
  cactus(c,X,Y,p){
    const s=p.r/10,g='#5f9a5c',d='#4a8049';
    if(p.left){rounded(c,X-10*s,Y-p.left*s-9*s,4.2*s,10*s,2.1*s,g);rounded(c,X-10*s,Y-p.left*s-2*s,9*s,4.2*s,2.1*s,g);}
    if(p.right){rounded(c,X+5.8*s,Y-p.right*s-9*s,4.2*s,10*s,2.1*s,g);rounded(c,X+1*s,Y-p.right*s-2*s,9*s,4.2*s,2.1*s,g);}
    rounded(c,X-3.3*s,Y-27*s,6.6*s,27*s,3.3*s,g);
    c.fillStyle=d;c.fillRect(X-.6*s,Y-24*s,1.2*s,22*s);
    c.fillStyle='#8cc07e';c.fillRect(X-2.4*s,Y-24*s,1*s,16*s);
  },
  rock(c,X,Y,p){
    const r=p.r,m=p.m;
    poly(c,X,Y,r,m,p.rot,p.pal[0]);poly(c,X-r*.18,Y-r*.2,r*.62,m,p.rot,p.pal[1]);
    if(p.snow)poly(c,X-r*.22,Y-r*.26,r*.42,m,p.rot,'#f4f8f6');
  },
  hay(c,X,Y,p){
    const r=p.r;c.fillStyle='#e2c26a';c.beginPath();c.arc(X,Y,r,0,TAU);c.fill();
    c.strokeStyle='#c4a04c';c.lineWidth=1.1;c.beginPath();c.arc(X,Y,r*.62,0,TAU);c.moveTo(X+r*.28,Y);c.arc(X,Y,r*.28,0,TAU);c.stroke();
  },
  pumpkin(c,X,Y,p){
    c.fillStyle='#e07b39';c.beginPath();c.arc(X,Y,p.r,0,TAU);c.fill();
    c.fillStyle='#f2a25e';c.beginPath();c.arc(X-p.r*.3,Y-p.r*.3,p.r*.4,0,TAU);c.fill();
    c.fillStyle='#4f7a3a';c.fillRect(X-.6,Y-p.r-1.4,1.4,2.2);
  },
  sheep(c,X,Y,p){
    c.save();c.translate(X,Y);c.rotate(p.rot);
    c.fillStyle='#fbf7ee';c.beginPath();c.ellipse(0,0,5.6,4,0,0,TAU);c.fill();
    c.fillStyle='#3a3530';c.beginPath();c.arc(5.4,0,1.9,0,TAU);c.fill();c.restore();
  },
  scrub(c,X,Y,p){
    const r=p.r;c.fillStyle='#b9a46a';c.beginPath();circle(c,X,Y,r);circle(c,X+r*.7,Y+r*.3,r*.6);c.fill();
    c.fillStyle='#d2bf86';c.beginPath();circle(c,X-r*.2,Y-r*.25,r*.45);c.fill();
  },
  reed(c,X,Y,p){
    const r=p.r,lean=(p.rot/TAU-.5)*.6;
    c.strokeStyle=p.night?'#2c4038':'#5c8a4f';c.lineWidth=1.4;c.lineCap='round';c.beginPath();
    for(const f of [-.9,-.45,0,.45,.9]){c.moveTo(X+f*1.5,Y);c.quadraticCurveTo(X+f*r*.35,Y-r*.6,X+(f+lean)*r*.75,Y-r*(1.1-Math.abs(f)*.3));}c.stroke();
    c.fillStyle=p.night?'#4a3a2c':'#8a6a45';c.beginPath();c.ellipse(X+lean*r*.75,Y-r*1.1,1.4,2.6,lean,0,TAU);c.fill();
  },
  house(c,X,Y,p){
    const w=p.w,hr=w*.52,hw=w*.42;
    rounded(c,X-w/2,Y-3,w,hw,3,p.wall);
    rounded(c,X-w/2-3,Y-hr,w+6,hr,4,p.roof);
    c.fillStyle=p.ridge;c.fillRect(X-w/2-3,Y-hr*.52,w+6,2);
    c.fillStyle=p.cap;c.fillRect(X-w/2-3,Y-hr,w+6,hr*.48);
    if(p.chimney)rounded(c,X+w*.18,Y-hr+3,6,6,1,p.ridge);
    const win=p.window;
    rounded(c,X-w*.36,Y+hw*.22,w*.2,hw*.4,1.5,win);rounded(c,X+w*.16,Y+hw*.22,w*.2,hw*.4,1.5,win);
    rounded(c,X-w*.07,Y+hw*.18,w*.14,hw*.6,1.5,p.night?'#5a4a3c':'#9b7650');
  },
  windmill(c,X,Y,p){
    c.fillStyle='#efe3cc';c.beginPath();c.arc(X,Y,9,0,TAU);c.fill();c.strokeStyle='#c9b993';c.lineWidth=1.5;c.stroke();
    c.save();c.translate(X,Y);c.rotate(p.rot);
    for(let i=0;i<4;i++){c.rotate(TAU/4);rounded(c,2,-3,27,6,1.5,'#fffaf0');c.strokeStyle='#a2845f';c.lineWidth=1;c.strokeRect(6,-2,20,4);}
    c.restore();c.fillStyle='#6e563c';c.beginPath();c.arc(X,Y,2.6,0,TAU);c.fill();
  },
  lamp(c,X,Y,p){
    c.fillStyle='#3c3a36';c.beginPath();c.arc(X+3,Y+2,1.6,0,TAU);c.fill();
    c.strokeStyle='#3c3a36';c.lineWidth=1.4;c.beginPath();c.moveTo(X+3,Y+2);c.lineTo(X,Y);c.stroke();
    c.fillStyle=p.night?'#ffe9a6':'#f2e6c2';c.beginPath();c.arc(X,Y,2.6,0,TAU);c.fill();
  },
  flower(c,X,Y,p){
    for(const [color,dots] of p.groups){c.fillStyle=color;c.beginPath();for(const [dx,dy,r] of dots)circle(c,X+dx,Y+dy,r);c.fill();}
  }
};
PAINT.leaf=PAINT.flower;
function star(c,X,Y,r1,r2,n,rot,color){
  c.fillStyle=color;c.beginPath();
  for(let i=0;i<n*2;i++){const a=rot+i*Math.PI/n,r=i%2?r2:r1;i?c.lineTo(X+Math.cos(a)*r,Y+Math.sin(a)*r):c.moveTo(X+Math.cos(a)*r,Y+Math.sin(a)*r);}
  c.closePath();c.fill();
}
function poly(c,X,Y,r,m,rot,color){
  c.fillStyle=color;c.beginPath();
  m.forEach((v,i)=>{const a=rot+i*TAU/m.length;i?c.lineTo(X+Math.cos(a)*r*v,Y+Math.sin(a)*r*v*.82):c.moveTo(X+Math.cos(a)*r*v,Y+Math.sin(a)*r*v*.82);});
  c.closePath();c.fill();
}
// Smooth closed outline through radial points, used for lakes and ponds
function blob(c,X,Y,rx,ry,m,grow=0,scale=1){
  const n=m.length,pts=m.map((v,i)=>{const a=i/n*TAU;return [X+Math.cos(a)*(rx*v*scale+grow),Y+Math.sin(a)*(ry*v*scale+grow)];});
  const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
  c.beginPath();const s=mid(pts[n-1],pts[0]);c.moveTo(s[0],s[1]);
  for(let i=0;i<n;i++){const p=pts[i],q=mid(p,pts[(i+1)%n]);c.quadraticCurveTo(p[0],p[1],q[0],q[1]);}
  c.closePath();
}
function shadowShape(c,p,X,Y){
  const r=p.r;
  switch(p.kind){
    case 'house':c.roundRect(X-p.w/2+5,Y-p.w*.52+7,p.w+7,p.w*.94,4);return;
    case 'cactus':ellipse(c,X+r*1.1,Y+r*.3,r*1.5,r*.34,.32);return;
    case 'lamp':ellipse(c,X+9,Y+6,9,1.5,.6);return;
    case 'sheep':ellipse(c,X+2.5,Y+2.5,6,4.2,.5);return;
    case 'windmill':ellipse(c,X+8,Y+7,13,10,.68);ellipse(c,X+14,Y+12,24,4,.68+p.rot);return;
    case 'flower':case 'leaf':case 'reed':case 'pumpkin':return;
    default:{
      const f=GROUND_PROPS.has(p.kind)?.6:1;
      ellipse(c,X+r*.8*f,Y+r*.64*f,r*(1+.45*f),r*.95,.675);
    }
  }
}

export class World {
  constructor(canvas) {
    this.canvas=canvas;this.c=canvas.getContext('2d',{alpha:false});this.sceneSeed=fnv1a('local:scenery');
    this.train=-100;this.camera=-100;this.switch=0;this.stage='start';this.time=0;this.speed=.35;
    this.choices=new Map();this.particles=[];this.smoke=[];this.lost=[];this.lives=3;this.reduced=false;
    this.effect=null;this.travel=null;this.distance=0;this.targetDistance=0;this.shake=0;this.flash=0;
    this.plans=new Map();this.tiles=new Map();this.biomes=new Map();this.pool=[];this.masks=[];this.biomeOverride=null;this.size='';
    this.resize();this.observer=new ResizeObserver(()=>this.resize());this.observer.observe(canvas);
  }
  resize() {
    const w=this.canvas.clientWidth,h=this.canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,2),size=`${w}x${h}x${dpr}`;
    if(!w||!h||size===this.size)return;
    this.size=size;this.dpr=dpr;this.canvas.width=Math.round(w*dpr);this.canvas.height=Math.round(h*dpr);
    this.scale=w<600?w/390:h<500?.72:1.05;this.w=w/this.scale;this.h=h/this.scale;
    this.anchor=this.h*.565;this.splitY=this.h*.448;this.cx=this.w/2;
    if(h<500){this.anchor=this.h*.62;this.splitY=this.h*.48;this.cx=this.w*.68;}
    this.defaultAnchor=this.anchor;this.defaultSplit=this.splitY;
    // Ground tiles keep full resolution, a little softer only on very large high density screens
    const device=dpr*this.scale;this.raster=w*dpr>2200?Math.min(device,1.5*this.scale):device;
    this.camera=this.train;this.railPaths=null;this.clearScenery();
  }
  clearScenery() {
    for(const tile of this.tiles.values())this.release(tile);
    this.tiles.clear();this.plans.clear();
  }
  release(tile) {
    tile.image?.close?.();
    if(tile.canvas&&tile.canvas!==tile.image)this.pool.push(tile.canvas);
    if(tile.mask)this.masks.push(tile.mask);
  }
  setRing(y) {this.splitY=y/this.scale;this.anchor=this.defaultAnchor+this.splitY-this.defaultSplit;}
  reset(seed) {
    this.sceneSeed=fnv1a(`${seed}:scenery`);this.switch=0;this.train=-100;this.camera=-100;this.biomes.clear();this.clearScenery();
    this.choices.clear();this.particles=[];this.smoke=[];this.lost=[];this.travel=null;this.effect=null;this.distance=0;this.targetDistance=0;this.flash=0;
  }
  // QA and attract helpers: paint every chunk in one biome, or null to follow the distance again
  showBiome(biome) {this.biomeOverride=biome;this.biomes.clear();this.clearScenery();}
  setStage(stage,s) {this.stage=stage;if(s){this.lives=s.lives;this.targetDistance=s.distance;}this.effect=null;}
  choose(branch,result=null) {
    this.choices.set(this.switch,branch);this.effect={...result,age:0,branch,at:this.switch};
    this.speed=Math.min(2.5,1+(result?.gain||100)/350);
    this.travel={from:this.train,to:this.switch+SPACING-100,age:0,duration:this.reduced?.7:2.65/Math.min(1.3,this.speed/(1+100/350))};
    this.stage='travel';
    if(result?.correct) {
      for(let i=0;i<(this.reduced?4:24);i++)this.burst(this.cx,125,i,'confetti');
    } else if(result?.saved) {
      for(let i=0;i<(this.reduced?5:20);i++)this.burst(this.cx,this.anchor,i,'spark');
    }
  }
  nextSwitch() {this.switch+=SPACING;this.train=this.switch-100;this.camera=this.train;this.travel=null;this.effect=null;}
  crash(branch,result) {
    this.choose(branch,result);this.travel={from:this.train,to:this.switch+210,age:0,duration:2.3};
    this.stage='crash';this.shake=this.reduced?0:.5;
    for(let i=0;i<(this.reduced?8:48);i++)this.burst(this.cx+branch*85,this.anchor-30,i,i%3?'dust':'spark');
  }
  perkFlight(button,target,color) {
    if(this.reduced)return;
    const start=button.getBoundingClientRect(),end=target.getBoundingClientRect();
    for(let i=0;i<15;i++)this.particles.push({kind:'flight',x:start.x+start.width/2,y:start.y+start.height/2,
      tx:end.x+end.width/2,ty:end.y+end.height/2,age:-i*.018,life:.65,color});
  }
  burst(x,y,i,kind) {
    const r=mulberry32(fnv1a(`${this.sceneSeed}:${kind}:${i}:${this.switch}`)).value,a=r*Math.PI*2;
    this.particles.push({x,y,vx:Math.cos(a)*(40+r*160),vy:Math.sin(a)*(50+r*140),age:0,life:kind==='dust'?1.8:1.2,
      spin:r*12,kind,color:['#0763a0','#ffffff','#80b92b','#ba2980','#243155'][i%5]});
  }
  xAt(z,branch) {
    // Every fork returns to the central rail after 640 logical pixels
    const base=Math.floor((z+1e-5)/SPACING)*SPACING;
    return (branch ?? this.choices.get(base) ?? -1)*BRANCH*spread(z);
  }
  point(z,branch) {
    const x=this.xAt(z,branch),dx=this.xAt(z+1,branch)-this.xAt(z-1,branch);
    return {x:this.cx+x,y:this.anchor-(z-this.camera),a:Math.atan2(dx,2)};
  }
  frame(dt,remaining=30,deadline=30,paused=false) {
    const c=this.c;this.time+=paused?0:dt;dt=paused?0:Math.min(dt,.05);
    if(this.stage==='crash'&&!this.reduced&&this.effect?.age<.6)dt*=.4;
    if(this.stage==='start'){this.train+=dt*22;this.camera+=(this.train-this.camera)*Math.min(1,dt*5);}
    else if(this.travel) {
      const t=this.travel;t.age+=dt;const p=Math.min(1,t.age/t.duration);
      this.train=t.from+(t.to-t.from)*smooth(p);
      this.camera+=(this.train-this.camera)*Math.min(1,dt*12);
    } else if(this.stage==='fact') {
      const p=1-remaining/deadline;
      // The front of the engine reaches the points exactly as the clock expires
      this.train=this.switch-100+Math.max(0,p)*70;
      this.camera+=(this.switch-100-this.camera)*Math.min(1,dt*4);
    }
    if(this.effect)this.effect.age+=dt;
    this.distance+=(this.targetDistance-this.distance)*Math.min(1,dt*3);
    if(this.effect&&!this.effect.impacted&&this.train>=this.effect.at+200) {
      const e=this.effect;e.impacted=true;
      if(e.lost){this.lost.push({z:this.train-(this.lives+1)*57,side:e.branch,age:0});if(!this.reduced)this.shake=.3;this.flash=.3;}
      if(!e.correct&&!e.skip&&!e.saved) {
        const p=this.point(e.at+235,e.branch);
        for(let i=0;i<(this.reduced?5:24);i++)this.burst(p.x,p.y,i,'barrier');
      }
    }
    this.shake=Math.max(0,this.shake-dt);
    c.setTransform(this.dpr*this.scale,0,0,this.dpr*this.scale,0,0);
    c.save();
    if(this.shake>0&&!this.reduced)c.translate(Math.sin(this.time*95)*this.shake*8,Math.cos(this.time*72)*this.shake*5);
    this.stationMarker=null;
    const [first,last]=this.ground();
    this.bridges(first,last);
    this.track();
    this.crossings(first,last);
    if(this.effect)this.signals();
    this.drawTrain(dt);
    this.drawParticles(dt);
    if(this.flash>0){this.flash=Math.max(0,this.flash-dt);c.fillStyle=`rgba(186,41,128,${this.flash*.28})`;c.fillRect(0,0,this.w,this.h);}
    // Broad, translucent cloud shadows without costly filters
    const day=1-this.nightAt(this.camera+this.anchor-this.h/2);
    if(!this.reduced&&day>0){c.fillStyle=`rgba(70,64,38,${.04*day})`;for(let i=0;i<4;i++){c.beginPath();c.ellipse((i*430+this.time*6)%(this.w+500)-150,110+i*240,170+i*20,56,.5,0,TAU);c.fill();}}
    c.restore();
    this.prebuild(last+1,last+2);this.evict(first,last);
  }

  // Scenery: deterministic chunk plans, painted once into ground tiles
  biomeOf(k) {
    if(this.biomeOverride!=null)return this.biomeOverride;
    let biome=this.biomes.get(k);
    if(biome===undefined){biome=this.stage==='start'?0:Math.floor(this.targetDistance/1500)%BIOMES.length;this.biomes.set(k,biome);}
    return biome;
  }
  nightAt(z) {
    const plan=this.plans.get(Math.floor(z/CH));if(!plan)return 0;
    const now=BIOMES[plan.biome].night?1:0,before=BIOMES[plan.prev].night?1:0;
    return now===before?now:before+(now-before)*smooth(clamp((z-plan.z0)/(CH*.55)));
  }
  plan(k) {
    let plan=this.plans.get(k);if(plan)return plan;
    const biome=this.biomeOf(k),prev=this.biomeOf(k-1),z0=k*CH,z1=z0+CH;
    plan={k,biome,prev,z0,z1,areas:[],points:[],crossings:[],station:null,keep:[],blots:[],tufts:new Map()};
    this.plans.set(k,plan);
    const main=stream(`${this.sceneSeed}:${k}:main`),B=BIOMES[biome],bands=[];
    // In a biome change the lower part of the chunk still mixes in the previous biome
    const at=(z,roll)=>prev!==biome&&roll<1-(z-z0)/(CH*.55)?prev:biome;
    const straightIn=(from,to,margin,avoid=[],latest=SPACING)=>{
      const options=[];for(let z=from;z<=to;z+=10)if(straight(z,margin)&&((z%SPACING)+SPACING)%SPACING<=latest&&!avoid.some(([a,b])=>z+margin>a&&z-margin<b))options.push(z);
      return options.length?options[Math.floor(main()*options.length)]:null;
    };
    if(k%3===0){
      const z=straightIn(z0+130,z1-130,105);
      if(z!=null){plan.station={z};plan.keep.push({x0:70,x1:265,z0:z-105,z1:z+100});}
    }
    if(main()<B.river){
      const z=z0+125+main()*350;
      plan.areas.push({kind:'river',z,b:biome,wiggle:[main(),main(),main(),main()]});plan.crossings.push({kind:'river',z});bands.push([z-62,z+62]);
    }
    if(main()<B.village){
      const avoid=[...bands,...(plan.station?[[plan.station.z-120,plan.station.z+120]]:[])];
      const z=straightIn(z0+95,z1-95,45,avoid,1010);
      if(z!=null){plan.areas.push({kind:'road',z,b:biome});plan.crossings.push({kind:'road',z,b:biome});bands.push([z-86,z+86]);this.village(plan,z,main,biome);}
    }
    // Ground texture: soft blots and grass tufts
    // Soft blots only on settled ground: in a biome change they would show as discs against the cross-fade
    for(let i=0,n=prev===biome?4+Math.floor(main()*4):0;i<n;i++){
      const z=z0+main()*CH;plan.blots.push({x:(main()-.5)*this.w,z,rx:60+main()*120,ry:26+main()*50,rot:main()*Math.PI,b:at(z,main())});
    }
    for(let i=0,n=Math.round(this.w*CH/2600);i<n;i++){
      const z=z0+4+main()*(CH-8),color=BIOMES[at(z,main())].tuft;
      if(!plan.tufts.has(color))plan.tufts.set(color,[]);
      plan.tufts.get(color).push([(main()-.5)*this.w,z,main()]);
    }
    for(const side of [-1,1])this.side(plan,side,bands,at);
    return plan;
  }
  village(plan,z,r,biome) {
    const B=BIOMES[biome];
    for(const side of [-1,1]) {
      const extent=(side<0?this.cx:this.w-this.cx)+20;let lamp=0;
      for(let d=74+r()*10;d<extent;d+=50+r()*34) {
        if(r()<.82)this.add(plan,'house',side*(d+r()*6),z+33+r()*6,sizeOf('house',r),biome,r);
        else this.add(plan,'tree',side*d,z+40,sizeOf('tree',r),biome,r);
        if(r()<.72)this.add(plan,'house',side*(d+14+r()*8),z-44-r()*6,sizeOf('house',r),biome,r);
        else if(r()<.6)this.add(plan,'bush',side*(d+18),z-38,sizeOf('bush',r),biome,r);
        if(B.lamps&&lamp++%2===0)this.add(plan,'lamp',side*(d-12),z+15,3,biome,r);
      }
    }
  }
  side(plan,side,bands,at) {
    const {z0,z1}=plan,r=stream(`${this.sceneSeed}:${plan.k}:${side}`),extent=(side<0?this.cx:this.w-this.cx)+30;
    let z=z0+3+r()*6;
    while(z<z1-45) {
      let top=Math.min(z+95+r()*85,z1-3);
      const band=bands.find(([a,b])=>b>z&&a<top);
      if(band){if(band[0]-6-z>=45)top=band[0]-6;else{z=band[1]+6;continue;}}
      if(top-z<45)break;
      for(let d=150+r()*12;d<extent;) {
        const width=95+r()*115,roll=r();
        this.cell(plan,{side,d0:d,d1:d+width,z0:z,z1:top},at((z+top)/2,roll),r);
        d+=width+7+r()*8;
      }
      z=top+7+r()*7;
    }
    // Scatter close to the railway wherever the branches leave room
    for(let z=z0+r()*16;z<z1;z+=12+r()*26) {
      const b=at(z,r()),B=BIOMES[b],kind=weighted(r,B.edge),size=sizeOf(kind,r);
      if(bands.some(([a,bb])=>z>a-8&&z<bb+8))continue;
      const inner=corridor(z,size);if(inner>150-size*.4)continue;
      this.add(plan,kind,side*(inner+r()*(152-inner)),z,size,b,r);
    }
  }
  cell(plan,cell,b,r) {
    const B=BIOMES[b],use=weighted(r,B.cells),{side,d0,d1,z0,z1}=cell,w=d1-d0,h=z1-z0,cd=(d0+d1)/2,cz=(z0+z1)/2;
    const gauss=()=>(r()+r()+r()-1.5)/1.5;
    const field=(a,bz,c,dz,color,pattern)=>plan.areas.push({kind:'field',x0:Math.min(side*a,side*c),x1:Math.max(side*a,side*c),z0:bz,z1:dz,color,pattern,slant:r()<.5?1:-1,b,
      line:mix(color,B.night?'#101820':'#5a4a20',B.night?.25:.22)});
    const some=(kind,n,spreadD,spreadZ,cx=cd,czz=cz)=>{for(let i=0;i<n;i++)this.add(plan,kind,side*(cx+gauss()*spreadD),czz+gauss()*spreadZ,sizeOf(kind,r),b,r);};
    if(plan.keep.some(k=>side>0&&d1>k.x0&&d0<k.x1&&z1>k.z0&&z0<k.z1)){some('flower',1,w*.2,h*.2);return;}
    switch(use) {
      case 'field': {
        if(!B.fields.length)break;
        const [color,pattern]=pick(r,B.fields);
        if(w>160&&r()<.4){const m=d0+w*(.35+r()*.3),[c2,p2]=pick(r,B.fields);field(d0,z0,m-4,z1,color,pattern);field(m+4,z0,d1,z1,c2,p2);}
        else if(h>125&&r()<.3){const m=z0+h*(.4+r()*.2),[c2,p2]=pick(r,B.fields);field(d0,z0,d1,m-4,color,pattern);field(d0,m+4,d1,z1,c2,p2);}
        else field(d0,z0,d1,z1,color,pattern);
        if(r()<.14)for(let d=d0+8;d<d1-4;d+=10+r()*9)if(r()<.85)this.add(plan,'bush',side*d,z1+3,3.8+r()*3,b,r);
        break;
      }
      case 'forest':case 'pines': {
        const s=(use==='pines'?18+r()*4:20+r()*5)*(B.snowy?1.22:1);
        for(let z=z0+s*.45,row=0;z<z1-s*.25;z+=s*.86,row++)
          for(let d=d0+s*.45+(row%2)*s*.5;d<d1-s*.25;d+=s) {
            if(r()<.1)continue;
            const kind=use==='pines'||r()<B.pineMix?'pine':'tree';
            this.add(plan,kind,side*(d+(r()-.5)*s*.45),z+(r()-.5)*s*.45,s*(.58+r()*.26),b,r);
          }
        if(r()<.4)some('rock',1,w*.25,h*.25);
        break;
      }
      case 'grove': some(B.pineMix>=1?'pine':'tree',3+Math.floor(r()*7),Math.min(w,h)*.28,Math.min(w,h)*.28);if(r()<.5)some('bush',2,w*.3,h*.3);break;
      case 'meadow':
        if(B.flowers.length>1)some('flower',1+Math.floor(r()*3),w*.3,h*.3);
        if(r()<.6)some(B.pineMix>=1?'pine':'tree',1+Math.floor(r()*2),w*.3,h*.3);
        if(B.name==='meadow'&&r()<.5)some('sheep',3+Math.floor(r()*4),18,14,cd+gauss()*w*.2,cz+gauss()*h*.2);
        if(r()<.35)some('rock',1,w*.3,h*.3);
        break;
      case 'pond':case 'lake':case 'frozen':case 'oasis': {
        const big=use==='lake'||use==='frozen',rx=w*(big?.4:.28)*(.85+r()*.2),ry=h*(big?.4:.3)*(.85+r()*.2);
        if(rx<26||ry<22)break;
        const m=Array.from({length:9},()=>.78+r()*.32),x=side*cd;
        plan.areas.push({kind:'lake',x,z:cz,rx,ry,m,b,frozen:use==='frozen'||B.frozen,oasis:use==='oasis',pads:use!=='frozen'&&!B.frozen?Array.from({length:Math.floor(r()*5)},()=>[gauss()*rx*.5,gauss()*ry*.5,2+r()*2]):[],cracks:Array.from({length:3},()=>[r(),r(),r()])});
        const ring=(kind,n,grow)=>{for(let i=0;i<n;i++){const a=r()*TAU;this.add(plan,kind,x+Math.cos(a)*(rx+grow),cz-Math.sin(a)*(ry+grow),sizeOf(kind,r),b,r);}};
        if(use==='oasis'){ring('palm',4+Math.floor(r()*3),10);ring('scrub',2,24);}
        else if(use==='frozen')ring('pine',3+Math.floor(r()*3),16);
        else{ring('reed',5+Math.floor(r()*5),2);ring(B.pineMix>=1?'pine':'tree',1+Math.floor(r()*3),18);}
        break;
      }
      case 'orchard': {
        field(d0+4,z0+4,d1-4,z1-4,mix(B.fields[0]?.[0]||B.ground,'#ffffff',.18),'plain');
        const pal=pick(r,B.trees);for(let z=z0+16;z<z1-10;z+=22)for(let d=d0+16;d<d1-10;d+=22){this.add(plan,'tree',side*(d+(r()-.5)*3),z+(r()-.5)*3,6+r()*2,b,r);if(plan.points.at(-1)?.kind==='tree')plan.points.at(-1).pal=pal;}
        break;
      }
      case 'garden': {
        const veg=[['#9fc47c','rows'],['#c4a978','rows'],['#b7cf8f','rows'],['#a8b86e','dots']];
        const m=d0+w*.55;field(d0,z0,m-3,cz-3,...pick(r,veg));field(d0,cz+3,m-3,z1,...pick(r,veg));
        this.add(plan,'house',side*(m+w*.22),cz+8,sizeOf('house',r),b,r);some('bush',2,w*.12,h*.25,m+w*.2,cz-h*.25);
        break;
      }
      case 'hamlet':
        for(let i=0,n=2+Math.floor(r()*3);i<n;i++)this.add(plan,'house',side*(d0+20+r()*(w-40)),z0+22+r()*(h-44),sizeOf('house',r),b,r);
        some('tree',2+Math.floor(r()*3),w*.3,h*.3);if(B.lamps)some('lamp',1,w*.2,h*.2);
        break;
      case 'hay':
        field(d0,z0,d1,z1,pick(r,[['#e2cd86'],['#d9c07a'],['#e6d394']])[0],'stripes');
        for(let i=0,n=4+Math.floor(r()*6);i<n;i++)this.add(plan,'hay',side*(d0+12+r()*(w-24)),z0+12+r()*(h-24),sizeOf('hay',r),b,r);
        break;
      case 'pumpkin':
        field(d0,z0,d1,z1,'#b98d58','rows');
        for(let i=0,n=8+Math.floor(r()*8);i<n;i++)this.add(plan,'pumpkin',side*(d0+8+r()*(w-16)),z0+8+r()*(h-16),sizeOf('pumpkin',r),b,r);
        break;
      case 'windmill':
        field(d0,z0,d1,z1,'#b7cf8f','plain');this.add(plan,'windmill',side*cd,cz,10,b,r);some('flower',1,w*.25,h*.25);
        break;
      case 'dunes':
        for(let i=0,n=2+Math.floor(r()*3);i<n;i++){
          const rx=Math.min(w*.4,30+r()*45),ry=Math.min(h*.3,14+r()*14);
          plan.areas.push({kind:'dune',x:side*(d0+rx+r()*Math.max(1,w-rx*2)),z:z0+ry+8+r()*Math.max(1,h-ry*2-16),rx,ry,rot:(r()-.5)*.5,b});
        }
        if(r()<.6)some('scrub',1+Math.floor(r()*2),w*.3,h*.3);
        break;
      case 'scrub': some('scrub',4+Math.floor(r()*5),w*.32,h*.32);some('cactus',1+Math.floor(r()*2),w*.3,h*.3);if(r()<.6)some('rock',1,w*.3,h*.3);break;
      case 'rocks': some('rock',3+Math.floor(r()*4),w*.18,h*.18);this.add(plan,'rock',side*cd,cz,14+r()*10,b,r);if(r()<.5)some('cactus',1,w*.3,h*.3);break;
    }
  }
  add(plan,kind,x,z,size,b,r) {
    if(plan.keep.some(k=>x>=k.x0&&x<=k.x1&&z>=k.z0&&z<=k.z1))return;
    const B=BIOMES[b],p={kind,x,z,r:size,shadow:B.shadow};
    switch(kind) {
      case 'tree':case 'bush':p.pal=pick(r,B.trees);if(B.snowy&&kind==='bush')p.pal=['#c9d8d1','#eef4f1'];break;
      case 'pine':p.pal=B.pine;p.rot=r()*TAU;p.snow=B.snowy;break;
      case 'rock':p.pal=B.rock;p.rot=r()*TAU;p.m=Array.from({length:6},()=>.75+r()*.35);p.snow=B.snowy;break;
      case 'palm':case 'sheep':case 'hay':case 'windmill':p.rot=r()*TAU;break;
      case 'reed':p.rot=r()*TAU;p.night=B.night;break;
      case 'cactus':p.left=r()<.75?8+r()*8:0;p.right=r()<.6?6+r()*10:0;break;
      case 'lamp':p.night=B.night;break;
      case 'flower':case 'leaf': {
        const colors=kind==='leaf'?['#d9734a','#f0a76a','#c25f3f','#e2bd52']:B.flowers,groups=new Map();
        for(let i=0,n=Math.round(size*(kind==='leaf'?1.3:1.1));i<n;i++){
          const a=r()*TAU,d=Math.sqrt(r())*size,color=pick(r,colors);
          if(!groups.has(color))groups.set(color,[]);
          groups.get(color).push([Math.cos(a)*d,Math.sin(a)*d*.8,kind==='leaf'?1.4+r():1.2+r()*.9]);
        }
        p.groups=[...groups];break;
      }
      case 'house': {
        const roof=pick(r,B.roof);
        p.w=size*2.3;p.wall=B.wall;p.night=B.night;p.window=B.window;p.chimney=r()<.5;
        p.roof=B.snowy?'#f1f5f3':roof;p.cap=B.snowy?'#ffffff':mix(roof,'#ffffff',.14);p.ridge=B.snowy?roof:mix(roof,'#2a1a10',.25);
        break;
      }
    }
    plan.points.push(p);
  }
  surface(mask=false) {
    const width=Math.ceil(this.w*this.raster),height=Math.ceil(CH*this.raster)+1;
    let canvas=(mask?this.masks:this.pool).pop();
    if(!canvas)canvas=typeof OffscreenCanvas==='function'?new OffscreenCanvas(width,height):Object.assign(document.createElement('canvas'),{width,height});
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
    return canvas;
  }
  // A tile paints its own chunk plus props of both neighbours that reach over the edges
  tile(k,sync) {
    let tile=this.tiles.get(k);
    if(!tile){tile={k,canvas:null,mask:null,steps:null,i:0,image:null};tile.steps=[()=>this.plan(k+1),()=>this.prepare(tile)];this.tiles.set(k,tile);}
    if(sync)while(!tile.image)this.step(tile);
    return tile;
  }
  // Each step is small, so ground tiles ahead of the camera build across frames without hitches
  prepare(tile) {
    const k=tile.k,plan=this.plan(k),z1=plan.z1,cx=this.cx,w=this.w,R=this.raster,steps=tile.steps;
    const points=[this.plan(k-1),plan,this.plan(k+1)].flatMap(n=>n.points).filter(p=>{const y=z1-p.z;return y>-60&&y<CH+60;}).sort((a,b)=>b.z-a.z||a.x-b.x);
    tile.canvas=this.surface();const c=tile.canvas.getContext('2d',{alpha:false});
    steps.push(()=>{c.setTransform(R,0,0,R,0,0);this.paintGround(c,plan);});
    for(let i=0;i<plan.areas.length;i+=6)steps.push(()=>{for(const a of plan.areas.slice(i,i+6))this.paintArea(c,a,z1,cx,w);});
    // Shadows go opaque into a mask, then onto the tile at one alpha, so overlaps never darken
    const shaded=points.filter(p=>!['flower','leaf','reed','pumpkin'].includes(p.kind));
    if(shaded.length) {
      steps.push(()=>{tile.mask=this.surface(true);const m=tile.mask.getContext('2d');m.setTransform(1,0,0,1,0,0);m.clearRect(0,0,tile.mask.width,tile.mask.height);m.setTransform(R,0,0,R,0,0);});
      for(let i=0;i<shaded.length;i+=120)steps.push(()=>{
        const m=tile.mask.getContext('2d'),groups=new Map();
        for(const p of shaded.slice(i,i+120)){if(!groups.has(p.shadow))groups.set(p.shadow,[]);groups.get(p.shadow).push(p);}
        for(const [color,list] of groups){m.fillStyle=color;m.beginPath();for(const p of list)shadowShape(m,p,cx+p.x,z1-p.z);m.fill();}
      });
      steps.push(()=>{c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=SHADOW;c.drawImage(tile.mask,0,0);c.restore();this.masks.push(tile.mask);tile.mask=null;});
    }
    const low=points.filter(p=>GROUND_PROPS.has(p.kind)),mid=points.filter(p=>!GROUND_PROPS.has(p.kind)&&!TALL.has(p.kind)),tall=points.filter(p=>TALL.has(p.kind));
    for(const list of [low,mid,tall])for(let i=0;i<list.length;i+=60)steps.push(()=>{for(const p of list.slice(i,i+60))PAINT[p.kind](c,cx+p.x,z1-p.z,p);});
    const glows=points.filter(p=>p.night&&(p.kind==='house'||p.kind==='lamp'));
    if(glows.length)steps.push(()=>{for(const p of glows)this.paintGlow(c,p,cx+p.x,z1-p.z);});
  }
  step(tile) {
    tile.steps[tile.i++]();
    if(tile.i<tile.steps.length)return;
    if(typeof tile.canvas.transferToImageBitmap==='function'){tile.image=tile.canvas.transferToImageBitmap();this.pool.push(tile.canvas);tile.canvas=null;}
    else tile.image=tile.canvas;
    tile.steps=null;
  }
  prebuild(from,to) {
    const start=performance.now();
    for(let k=from;k<=to;k++) {
      const tile=this.tile(k,false);
      while(!tile.image&&performance.now()-start<BUDGET)this.step(tile);
      if(performance.now()-start>=BUDGET)return;
    }
  }
  evict(first,last) {
    for(const [k,tile] of this.tiles)if(k<first-1||k>last+3){this.release(tile);this.tiles.delete(k);}
    for(const k of this.plans.keys())if(k<first-2||k>last+4)this.plans.delete(k);
    for(const k of this.biomes.keys())if(k<first-3)this.biomes.delete(k);
  }
  paintGround(c,plan) {
    const B=BIOMES[plan.biome],P=BIOMES[plan.prev],cx=this.cx,z1=plan.z1;
    if(plan.prev!==plan.biome){const g=c.createLinearGradient(0,CH,0,CH*.45);g.addColorStop(0,P.ground);g.addColorStop(1,B.ground);c.fillStyle=g;}
    else c.fillStyle=B.ground;
    c.fillRect(0,0,this.w+2,CH+2);
    c.globalAlpha=.55;
    for(const b of plan.blots){c.fillStyle=BIOMES[b.b].blot;c.beginPath();c.ellipse(cx+b.x,z1-b.z,b.rx,b.ry,b.rot,0,TAU);c.fill();}
    c.globalAlpha=1;c.lineWidth=1.3;c.lineCap='round';
    for(const [color,list] of plan.tufts){
      c.strokeStyle=color;c.beginPath();
      for(const [x,z,v] of list){const X=cx+x,Y=z1-z;c.moveTo(X-2,Y);c.lineTo(X-.5,Y-3-v*2);c.moveTo(X+1.5,Y);c.lineTo(X+2.5,Y-2-v*2);}
      c.stroke();
    }
  }
  paintArea(c,a,z1,cx,w) {
    const B=BIOMES[a.b];
    if(a.kind==='field') {
      const X=cx+a.x0,Y=z1-a.z1,W=a.x1-a.x0,H=a.z1-a.z0;if(W<8||H<8)return;
      rounded(c,X,Y,W,H,5,a.color);
      if(a.pattern==='plain'){c.strokeStyle=mix(a.color,'#ffffff',B.night?.06:.18);c.lineWidth=2;c.beginPath();c.roundRect(X+3,Y+3,W-6,H-6,4);c.stroke();return;}
      c.save();c.beginPath();c.roundRect(X,Y,W,H,5);c.clip();c.strokeStyle=a.line;c.fillStyle=a.line;c.beginPath();
      if(a.pattern==='stripes'){c.lineWidth=3;c.globalAlpha=.55;for(let n=-H;n<W;n+=12){if(a.slant>0){c.moveTo(X+n,Y+H);c.lineTo(X+n+H,Y);}else{c.moveTo(X+n,Y);c.lineTo(X+n+H,Y+H);}}c.stroke();}
      else if(a.pattern==='rows'){c.lineWidth=2;c.globalAlpha=.4;if(W>H)for(let y=Y+5;y<Y+H;y+=8){c.moveTo(X,y);c.lineTo(X+W,y);}else for(let x=X+5;x<X+W;x+=8){c.moveTo(x,Y);c.lineTo(x,Y+H);}c.stroke();}
      else{c.globalAlpha=.45;for(let y=Y+7;y<Y+H;y+=10)for(let x=X+7+(Math.round(y)%20<10?0:5);x<X+W;x+=10)circle(c,x,y,2.2);c.fill();}
      c.restore();return;
    }
    if(a.kind==='lake') {
      const X=cx+a.x,Y=z1-a.z,[bank,water,light]=B.water;
      blob(c,X,Y,a.rx,a.ry,a.m,7);c.fillStyle=a.oasis?'#9fc47c':a.frozen?'#ffffff':bank;c.fill();
      blob(c,X,Y,a.rx,a.ry,a.m);c.fillStyle=a.frozen?'#cfe4ec':water;c.fill();
      blob(c,X-a.rx*.08,Y-a.ry*.1,a.rx,a.ry,a.m,0,.66);c.fillStyle=a.frozen?'#e4f0f4':light;c.globalAlpha=.7;c.fill();c.globalAlpha=1;
      c.strokeStyle=a.frozen?'#ffffff':'#e4f4f2';c.lineWidth=2;c.lineCap='round';c.beginPath();
      if(a.frozen)for(const [p,q,s] of a.cracks){const x=X+(p-.5)*a.rx*1.1,y=Y+(q-.5)*a.ry*1.1;c.moveTo(x,y);c.lineTo(x+(s-.3)*a.rx*.5,y+(q-.5)*a.ry*.4);c.lineTo(x+(s-.1)*a.rx*.7,y-(p-.5)*a.ry*.5);}
      else{c.moveTo(X-a.rx*.35,Y-a.ry*.42);c.lineTo(X-a.rx*.05,Y-a.ry*.42);c.moveTo(X+a.rx*.1,Y+a.ry*.3);c.lineTo(X+a.rx*.3,Y+a.ry*.3);}
      c.stroke();
      if(a.pads.length){c.fillStyle=B.night?'#2f4a3c':'#6ea66f';c.beginPath();for(const [dx,dy,r] of a.pads)circle(c,X+dx,Y+dy,r);c.fill();}
      return;
    }
    if(a.kind==='dune') {
      const X=cx+a.x,Y=z1-a.z;
      c.fillStyle='#dcc08a';c.beginPath();c.ellipse(X+a.rx*.14,Y+a.ry*.34,a.rx,a.ry,a.rot,0,TAU);c.fill();
      c.fillStyle='#f2e1ba';c.beginPath();c.ellipse(X-a.rx*.04,Y-a.ry*.04,a.rx*.92,a.ry*.8,a.rot,0,TAU);c.fill();
      c.strokeStyle='#fbf0d6';c.lineWidth=2;c.lineCap='round';c.beginPath();c.moveTo(X-a.rx*.75,Y+a.ry*.2);c.quadraticCurveTo(X-a.rx*.1,Y-a.ry*.75,X+a.rx*.7,Y-a.ry*.05);c.stroke();
      return;
    }
    if(a.kind==='river') {
      const Y=z1-a.z,[p,q,s,t]=a.wiggle.map(v=>(v-.5)*70),[bank,water,light]=B.water;
      const path=()=>{c.beginPath();c.moveTo(-30,Y+p);c.bezierCurveTo(cx*.4,Y+q,cx-150,Y,cx,Y);c.bezierCurveTo(cx+150,Y,cx+(w-cx)*.6,Y+s,w+30,Y+t);};
      c.lineCap='butt';
      path();c.strokeStyle=B.frozen?'#ffffff':bank;c.lineWidth=58;c.stroke();
      path();c.strokeStyle=B.frozen?'#cfe4ec':water;c.lineWidth=40;c.stroke();
      path();c.strokeStyle=B.frozen?'#e8f2f5':light;c.lineWidth=10;c.globalAlpha=.6;c.stroke();c.globalAlpha=1;
      return;
    }
    if(a.kind==='road') {
      const Y=z1-a.z;
      c.fillStyle=mix(B.road,'#000000',.14);c.fillRect(-10,Y-11,w+20,22);
      c.fillStyle=B.road;c.fillRect(-10,Y-9,w+20,18);
      if(B.lamps){c.strokeStyle=B.night?'#8a8f8f':'#f2ece0';c.lineWidth=1.6;c.setLineDash([9,9]);c.beginPath();c.moveTo(-10,Y);c.lineTo(w+10,Y);c.stroke();c.setLineDash([]);}
    }
  }
  paintGlow(c,p,X,Y) {
    const spots=p.kind==='lamp'?[[X,Y,30,.34]]:[[X-p.w*.26,Y+p.w*.17,15,.4],[X+p.w*.26,Y+p.w*.17,15,.4]];
    for(const [x,y,r,a] of spots){const g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,`rgba(255,214,120,${a})`);g.addColorStop(1,'rgba(255,214,120,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}
  }
  ground() {
    const c=this.c,top=this.camera+this.anchor+12,bottom=this.camera+this.anchor-this.h-12;
    const first=Math.floor(bottom/CH),last=Math.floor(top/CH),device=this.dpr*this.scale,ratio=1/this.raster;
    c.fillStyle=BIOMES[this.biomeOf(first)].ground;c.fillRect(-12,-12,this.w+24,this.h+24);
    for(let k=first;k<=last;k++) {
      const tile=this.tile(k,true);let y=this.anchor-((k+1)*CH-this.camera);
      if(this.raster===device)y=Math.round(y*device)/device;
      c.drawImage(tile.image,0,y,tile.image.width*ratio,tile.image.height*ratio);
    }
    return [first,last];
  }
  // Live overlays where roads and rivers meet the railway
  visibleCrossings(first,last) {
    const list=[];
    for(let k=first;k<=last;k++){const plan=this.plans.get(k);if(plan)for(const x of plan.crossings)list.push(x);}
    return list;
  }
  bridges(first,last) {
    const c=this.c;
    for(const x of this.visibleCrossings(first,last)) {
      if(x.kind!=='river')continue;
      const Y=this.anchor-(x.z-this.camera),s=BRANCH*spread(x.z),night=this.nightAt(x.z);
      const deck=mix('#a2845f','#2c2a2a',night*.55),beam=mix('#6e563c','#1f1d1d',night*.55);
      for(const side of s>24?[-1,1]:[0]) {
        const width=side?54:54+2*s;
        c.save();c.translate(this.cx+side*s,Y);c.rotate(side?this.point(x.z,side).a:0);
        rounded(c,-width/2,-38,width,76,4,deck);rounded(c,-width/2-2,-38,5,76,2,beam);rounded(c,width/2-3,-38,5,76,2,beam);
        c.restore();
      }
    }
  }
  crossings(first,last) {
    const c=this.c;
    for(const x of this.visibleCrossings(first,last)) {
      if(x.kind!=='road')continue;
      const B=BIOMES[x.b],Y=this.anchor-(x.z-this.camera),X=this.cx;
      rounded(c,X-21,Y-9,42,18,2,B.road);
      c.strokeStyle='#4d3d31';c.lineWidth=2.4;c.beginPath();c.moveTo(X-6,Y-9);c.lineTo(X-6,Y+9);c.moveTo(X+6,Y-9);c.lineTo(X+6,Y+9);c.stroke();
      // Booms come down and the lights blink while the train approaches
      const near=this.train>x.z-430&&this.train<x.z+70,blink=Math.floor(this.time*3)%2;
      for(const side of [-1,1]) {
        const px=X+side*32,py=Y-side*14;
        c.fillStyle='#3c3a36';c.beginPath();c.arc(px,py,3,0,TAU);c.fill();
        if(near){c.save();c.translate(px,py);for(let i=0;i<4;i++){c.fillStyle=i%2?'#fffaf0':'#d95a35';c.fillRect(-1.8,side*(3+i*5)-(side<0?5:0),3.6,5);}c.restore();}
        const lit=near&&(blink===(side>0?1:0));
        c.fillStyle=lit?'#ff6a3d':'#7a2e22';c.beginPath();c.arc(px+side*6,py,2.4,0,TAU);c.fill();
        if(lit){c.fillStyle='rgba(255,106,61,.25)';c.beginPath();c.arc(px+side*6,py,8,0,TAU);c.fill();}
      }
    }
    for(let k=first;k<=last;k++) {
      const plan=this.plans.get(k);
      if(!plan?.station||this.distance<1000)continue;
      const X=this.cx,Y=this.anchor-(plan.station.z-this.camera),night=BIOMES[plan.biome].night;
      rounded(c,X+132,Y+10,7,62,2,'rgba(122,102,48,.2)');
      rounded(c,X+28,Y-48,66,96,4,night?'#5b5852':'#cdb48a');rounded(c,X+28,Y-48,66,5,2,night?'#6e6a62':'#e2cfa8');
      PAINT.house(c,X+128,Y-6,{w:52,roof:'#0763a0',cap:mix('#0763a0','#ffffff',.16),ridge:'#243155',wall:night?'#8a8270':'#fff0d0',window:night?'#ffd978':'#79b8bc',night,chimney:true});
      c.fillStyle='#243155';c.fillRect(X+59,Y-74,3,24);rounded(c,X+38,Y-86,44,18,3,'#ffffff');
      const sign=Y-77;if(sign>0&&sign<this.h)this.stationMarker={x:(X+60)*this.scale,y:sign*this.scale};
    }
  }
  track() {
    const min=this.camera-(this.h-this.anchor)-50,max=this.camera+this.anchor+70,c=this.c;
    if(!this.railPaths)this.buildRails();
    const samples=[];let dark=0;
    for(let i=0;i<=8;i++){const y=this.h*i/8,v=this.nightAt(this.camera+this.anchor-y);samples.push([y,v]);dark=Math.max(dark,v);}
    for(let base=Math.floor(min/SPACING)*SPACING;base<=max;base+=SPACING) {
      const ty=this.anchor+this.camera-base;
      c.save();c.translate(this.cx,ty);
      c.lineJoin='round';c.lineCap='round';c.strokeStyle='#c9b48a';c.lineWidth=34;c.stroke(this.railPaths.bed);
      c.strokeStyle='#8d6c4e';c.lineWidth=4;c.lineCap='butt';c.stroke(this.railPaths.ties);
      c.strokeStyle='#4d3d31';c.lineWidth=2.4;c.stroke(this.railPaths.rails);
      if(dark>0) {
        // Night dims the railway with the same gradient as the ground
        const g=c.createLinearGradient(0,-ty,0,this.h-ty);
        for(const [y,v] of samples)g.addColorStop(y/this.h,`rgba(20,26,38,${(v*.58).toFixed(3)})`);
        c.strokeStyle=g;c.lineWidth=35;c.lineCap='round';c.stroke(this.railPaths.bed);
      }
      c.restore();
      const p=this.point(base),chosen=this.choices.get(base)||-1;
      const slide=this.effect?.at===base?Math.min(1,this.effect.age/.22):1,choice=-1+(chosen+1)*smooth(slide);
      c.strokeStyle='#6e563c';c.lineWidth=3;c.beginPath();c.moveTo(p.x,p.y+14);c.lineTo(p.x+choice*7,p.y-17);c.stroke();
      rounded(c,p.x+18,p.y-5,5,13,2,'#8d6c4e');
    }
  }
  buildRails() {
    const bed=new Path2D(),ties=new Path2D(),rails=new Path2D();
    for(const [from,to,branch] of [[0,640,-1],[0,640,1],[640,SPACING,0]]) {
      const points=[];
      for(let z=from;z<=to;z+=2)points.push({x:branch?this.xAt(z,branch):0,y:-z});
      points.forEach((p,i)=>i?bed.lineTo(p.x,p.y):bed.moveTo(p.x,p.y));
      let length=0;
      for(let i=0;i<points.length;i++) {
        const p=points[i],prev=points[Math.max(0,i-1)],next=points[Math.min(points.length-1,i+1)],dx=next.x-prev.x,dy=next.y-prev.y,d=Math.hypot(dx,dy)||1;
        if(i)length+=Math.hypot(p.x-prev.x,p.y-prev.y);
        if(length>=13){length%=13;ties.moveTo(p.x-dy/d*13,p.y+dx/d*13);ties.lineTo(p.x+dy/d*13,p.y-dx/d*13);}
      }
      for(const side of [-1,1])points.forEach((p,i)=>{const prev=points[Math.max(0,i-1)],next=points[Math.min(points.length-1,i+1)],dx=next.x-prev.x,dy=next.y-prev.y,d=Math.hypot(dx,dy)||1;
        const x=p.x-dy/d*6*side,y=p.y+dx/d*6*side;i?rails.lineTo(x,y):rails.moveTo(x,y);});
    }
    this.railPaths={bed,ties,rails};
  }
  signals() {
    const c=this.c,e=this.effect,t=Math.min(1,e.age*5);
    for(const b of [-1,1]) {
      const p=this.point(e.at+235,b);
      c.fillStyle='#4d3d31';c.fillRect(p.x+23,p.y-14,4,25);
      c.fillStyle=b===e.branch?'#80b92b':'#ba2980';c.beginPath();c.arc(p.x+25,p.y-15,5,0,7);c.fill();
      const wrong=e.lost||e.timeout||(!e.correct&&!e.saved&&!e.skip);
      if((b!==e.branch&&e.correct)||(b===e.branch&&(wrong||e.saved)&&(!e.impacted||e.saved))) {
        c.save();c.translate(p.x,p.y-10);c.rotate((1-t)*-1.4+(e.saved?Math.sin(e.age*15)*.25:0));
        rounded(c,-25,-5,50,10,2,'#ba2980');c.fillStyle='#ffffff';
        for(let x=-23;x<24;x+=10)c.fillRect(x,-5,5,10);c.restore();
      }
    }
  }
  car(p,engine=false,angle=0,i=0) {
    const c=this.c;c.save();c.translate(p.x,p.y);c.rotate(p.a+angle);
    rounded(c,-10,-21,30,54,8,'rgba(36,49,85,.22)');
    if(engine) {
      // DPOnet locomotive: navy body, blue roof and the hexagon-and-shield emblem
      rounded(c,-15,-30,30,60,11,'#243155');rounded(c,-12,-26,24,8,3,'#9fd0f0');
      rounded(c,-11,-14,22,38,5,'#0763a0');
      c.save();c.translate(0,2);c.fillStyle='#ffffff';c.beginPath();
      for(let k=0;k<6;k++){const a=Math.PI/6+k*Math.PI/3;k?c.lineTo(Math.cos(a)*8,Math.sin(a)*8):c.moveTo(Math.cos(a)*8,Math.sin(a)*8);}c.closePath();c.fill();
      c.fillStyle='#0763a0';c.beginPath();c.moveTo(0,-5);c.lineTo(4.5,-3);c.lineTo(4.5,1);c.quadraticCurveTo(4,4.5,0,6);c.quadraticCurveTo(-4,4.5,-4.5,1);c.lineTo(-4.5,-3);c.closePath();c.fill();
      c.restore();
      c.fillStyle='#80b92b';c.beginPath();c.arc(0,17,2.6,0,7);c.fill();
      rounded(c,-6,-31,12,3,1,'#fff6c8');rounded(c,-15,24,30,4,2,'#1a2440');
    } else {
      const stripe=['#80b92b','#ba2980','#0763a0'][((i%3)+3)%3];
      rounded(c,-14,-25,28,50,7,'#ffffff');c.strokeStyle='#c8d2e2';c.lineWidth=1.5;c.stroke();
      rounded(c,-4,-21,8,42,3,stripe);for(const x of [-10,6])for(const y of [-14,6])rounded(c,x,y,4,8,2,'#d5deec');
    }
    c.restore();
  }
  drawTrain(dt) {
    const c=this.c,engine=this.point(this.train),e=this.effect;
    // Resample by arc length so coupling spacing stays fixed on every curve
    const count=Math.min(this.lives,Math.ceil(this.h/57)+1),positions=[];
    let z=this.train,previous=this.point(z),length=0,next=28;
    while(positions.length<count*2&&z>this.train-count*60-100) {
      z-=2;const point=this.point(z);length+=Math.hypot(point.x-previous.x,point.y-previous.y);previous=point;
      if(length>=next){positions.push(point);next+=positions.length%2?29:28;}
    }
    for(let i=count;i>=1;i--) {
      const p=positions[i*2-1]||this.point(this.train-i*57),link=positions[i*2-2]||this.point(this.train-i*57+29);
      c.save();c.translate(link.x,link.y);c.rotate(link.a);rounded(c,-3,-5,6,10,1,'#243155');c.restore();
      if(!this.reduced)p.a+=Math.sin(this.time*3+i)*.012;this.car(p,false,0,i);
    }
    for(const wagon of this.lost) {
      wagon.age+=dt;const p=this.point(wagon.z);p.x+=wagon.side*Math.min(1,wagon.age)*55;p.y+=Math.min(1,wagon.age)*12;
      this.car(p,false,wagon.side*Math.min(.55,wagon.age*.4),1);
    }
    this.lost=this.lost.filter(w=>w.age<6);
    let tip=0;
    if(this.stage==='crash'&&e){tip=Math.min(1,e.age)*e.branch*.8;engine.x+=Math.min(1,e.age)*e.branch*25;}
    this.car(engine,true,tip);
    if(e?.saved) {
      const r=40+Math.sin(e.age*10)*4;c.save();c.globalAlpha=Math.max(0,1-e.age/2.6);c.strokeStyle=e.saved==='clover'?'#80b92b':'#7fb6dc';c.lineWidth=7;
      c.beginPath();c.arc(engine.x,engine.y,r,0,7);c.stroke();c.restore();
    }
    const night=this.nightAt(this.train);
    if(night>0) {
      // Headlight cone along the track ahead
      c.save();c.translate(engine.x,engine.y);c.rotate(engine.a+tip);
      const g=c.createLinearGradient(0,-30,0,-230);g.addColorStop(0,`rgba(255,240,180,${.42*night})`);g.addColorStop(1,'rgba(255,240,180,0)');
      c.fillStyle=g;c.beginPath();c.moveTo(-7,-30);c.lineTo(-62,-230);c.lineTo(62,-230);c.lineTo(7,-30);c.closePath();c.fill();
      c.fillStyle=`rgba(255,244,190,${.9*night})`;c.beginPath();c.arc(0,-30,3.5,0,TAU);c.fill();c.restore();
    }
    if(dt>0 && !this.reduced && Math.floor(this.time*5)!==this.lastSmoke) {
      this.lastSmoke=Math.floor(this.time*5);this.smoke.push({x:engine.x,y:engine.y-12,age:0});
    }
    for(const s of this.smoke){s.age+=dt;c.globalAlpha=Math.max(0,.45-s.age*.3);c.fillStyle='#f4f8ff';c.beginPath();c.arc(s.x+s.age*15,s.y-s.age*25,4+s.age*10,0,7);c.fill();}
    c.globalAlpha=1;this.smoke=this.smoke.filter(s=>s.age<1.5);
  }
  drawParticles(dt) {
    const c=this.c;
    for(const p of this.particles) {
      p.age+=dt;if(p.age<0)continue;c.save();
      const progress=p.age/p.life;c.globalAlpha=Math.max(0,1-progress);
      if(p.kind==='flight') {
        const t=smooth(Math.min(1,progress)),x=(p.x*(1-t)+p.tx*t)/this.scale,y=(p.y*(1-t)+p.ty*t-Math.sin(Math.PI*t)*100)/this.scale;
        c.fillStyle=p.color;c.beginPath();c.arc(x,y,5,0,7);c.fill();
      } else {
        p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.pow(.35,dt);p.vy+=70*dt;
        c.translate(p.x,p.y);c.rotate(p.age*p.spin);c.fillStyle=p.color;
        if(p.kind==='dust'){c.fillStyle='#c9b48a';c.beginPath();c.arc(0,0,8+progress*18,0,7);c.fill();}
        else c.fillRect(-4,-2,p.kind==='barrier'?15:7,p.kind==='barrier'?7:4);
      }c.restore();
    }
    this.particles=this.particles.filter(p=>p.age<p.life);
  }
  hit(x,y) {
    const rect=this.canvas.getBoundingClientRect(),xx=(x-rect.left)/this.scale,yy=(y-rect.top)/this.scale;
    if(yy>this.splitY+20||yy<90)return null;return xx<this.cx?0:1;
  }
}
