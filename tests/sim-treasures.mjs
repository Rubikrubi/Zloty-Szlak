// Fork an ordinary end-to-end playthrough at the entrance to each optional
// route. A fork has the original inventory, enemies, health, time and physics.
// The only way it changes the world is by supplying controls to step().
import { Simulation } from '../src/sim.js';
import { levels } from '../src/levels.js';
import { traverse } from './sim-route.mjs';

const isTreasure=o=>['secret','chest','gem'].includes(o.type);
const covers=(o,x)=>o.homeX<=x && x<=o.homeX+o.w;
const trace=(...args)=>{if(process.env.TRACE_ROUTES) console.log(...args)};

function fork(s) {
  const {emit,...state}=s;
  return Object.assign(Object.create(Simulation.prototype),structuredClone(state),{emit(){}});
}

function routeTo(s,t) {
  const ground=s.solids.find(g=>covers(g,t.x));
  const goal=s.floors.find(o=>o.type==='platform'&&covers(o,t.x)&&o.y-t.y>=0&&o.y-t.y<28);
  if (!ground || !goal) return null;
  const route=[];
  let step=goal;
  while (step) {
    const ladder=s.ladders.find(l=>covers(step,l.x+28)&&l.y===step.y);
    route.unshift({step,ladder});
    if (ladder || ground.y-step.homeY<=170 || step.type==='moving') break;
    step=s.floors.filter(o=>o.type!=='ground' && o.homeX<step.homeX &&
      o.homeX+o.w>step.homeX-300 && o.homeY>=step.homeY && o.homeY-step.homeY<=174)
      .sort((a,b)=>b.homeX-a.homeX)[0];
  }
  return {ground,route};
}

function detour(s,x) {
  const p=s.player;
  const t=s.objects.find(o=>o.x===x && isTreasure(o));
  const {route}=routeTo(s,t);
  let index=0,frames=0;
  const log=(msg)=>trace(msg, Math.round(p.x),Math.round(p.y),p.floor?.type);
  let prev=p.floor;
  while (!p.dead && !t.taken && frames++<1700) {
    const i={jump:!p.grounded&&!p.climbing&&p.vy<0};
    const enemy=s.enemies.find(e=>e.hp && Math.abs(e.x-p.x)<550 && Math.abs(e.y-p.y)<300 &&
        s.clearPath(p.x,p.y-43,e.x,e.y-e.h/2));
    if (enemy) Object.assign(i,{shoot:true,aimX:enemy.x,aimY:enemy.y-enemy.h/2});
    if (p.floor && p.floor!==prev) log('land');
    prev=p.floor;
    if (p.floor && p.floor===route[index]?.step) index++;
    const {step,ladder}=route[index]||{};
    let dest=t.x;
    if (ladder) {
      dest=ladder.x+ladder.w/2;
      if (Math.abs(p.x-dest)<30) { i.up=true; dest=p.x; }
    } else if (step) {
      const elevated=p.floor && p.floor.type!=='ground';
      const edge=p.floor?.x+p.floor?.w;
      const approach=elevated?edge-13:step.x+8;
      dest=step.x+Math.min(96,step.w*.4);
      if (p.floor) {
        const lift=step.type==='moving';
        const forecast=lift?step.homeY+step.range*Math.sin((s.time+.68)*step.speed/step.range):step.y;
        const ok=p.y-forecast<(lift?133:169);
        if (p.x>=approach-6 && ok && !p.hit) { i.jump=true; log('jump'); }
        else if (!ok) dest=approach;
      }
    }
    const stop=p.x+p.vx*Math.abs(p.vx)/(p.grounded?6200:2300);
    if (!i.up) {
      i.right=dest>stop+3; i.left=dest<stop-3;
      i.run=Math.abs(dest-p.x)>64;
    }
    s.step(1/120,i);
  }
  if (!t.taken) log('FAILED '+x);
  return t.taken;
}

export function checkTreasures(level){
  const forks=new Map();
  let last,optional;
  const main=traverse(level,{onStep(s){
    last=s;
    if (!optional) optional=s.objects.filter(isTreasure).map(t=>({t,info:routeTo(s,t)})).filter(a=>a.info);
    for (const {t,info} of optional) {
      if (!forks.has(t.x) && s.player.floor===info.ground && s.player.x<=t.x) forks.set(t.x,fork(s));
    }
  }});
  const unclaimed=last.objects.filter(o=>isTreasure(o)&&!o.taken);
  const missing=[];
  for (const t of unclaimed) {
    trace('Target',t.x,t.y,t.type);
    if (!forks.has(t.x) || !detour(forks.get(t.x),t.x)) missing.push(t.x);
  }
  return { name:level.name,total:last.totalTreasures,main:main.treasure,
    detours:unclaimed.length-missing.length,missing };
}
if (process.argv[1]?.endsWith('sim-treasures.mjs')) {
  const id=Number(process.argv[2]);
  for (const stage of (id?[levels[id-1]]:levels)) console.log(checkTreasures(stage));
}
