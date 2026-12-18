// Fork an ordinary end-to-end playthrough at the entrance to each optional
// route. A fork has the original inventory, enemies, health, time and physics.
// The only way it changes the world is by supplying controls to step().
import { Simulation } from '../src/sim.js';
import { levels } from '../src/levels.js';
import { traverse } from './sim-route.mjs';
import { vault } from '../src/treasury.js';

const isTreasure=o=>['secret','chest','gem'].includes(o.type);
const covers=(o,x)=>o.homeX<=x && x<=o.homeX+o.w;
const trace=(...args)=>{if(process.env.TRACE_ROUTES) console.log(...args)};

function fork(s) {
  const {emit,...state}=s;
  return Object.assign(Object.create(Simulation.prototype),structuredClone(state),{emit(){}});
}

const underground=(s,t)=>s.caves.some(c=>covers(c,t.x)&&c.y<t.y&&t.y<=c.y+c.h);

// Branch from the real approach, with the supplies and momentum earned on the
// way. No coordinates or inventory are edited to enter or leave a chamber.
export function exploreCave(source) {
  return visitCave(fork(source));
}

// The hatch is normally the stone under the player. A stray blast (for
// example during a boss fight) may have opened it already.
export function visitCave(s,hatch=s.player.floor) {
  const p=s.player,deaths=s.deaths;
  const centre=o=>o.x+o.w/2;
  const shaft=s.ladders.find(l=>l.y===hatch.y&&covers(hatch,centre(l)));
  const loot=s.objects.filter(t=>isTreasure(t)&&underground(s,t)).sort((a,b)=>a.x-b.x);
  const bottom=shaft.y+shaft.h;
  const before=p.treasures;
  function until(done,input) {
    for(let n=0;n<800&&!p.dead&&!done();n++) s.step(1/120,input());
    if(!done()) throw Error(s.level.name+' – zatrzymano przy '+Math.round(p.x)+', '+Math.round(p.y));
  }
  function walk(x) {
    until(()=>Math.abs(p.x-x)<4 && !p.vx,()=>{
      const stop=p.x+p.vx*Math.abs(p.vx)/6200;
      return {right:x>stop+3,left:x<stop-3};
    });
  }
  function open(stone) {
    if(stone.gone) return;
    s.step(1/120,{down:true,throw:true});
    until(()=>stone.gone,()=>({}));
  }
  function climb(l,up) {
    walk(centre(l));
    const y=up?l.y:l.y+l.h;
    until(()=>p.grounded && p.y===y,()=>up?{up:true}:{down:true});
  }
  function tunnel(x) {
    const walls=s.stones.filter(o=>!o.gone && o.x<Math.max(p.x,x) && o.x+o.w>Math.min(p.x,x))
      .sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x));
    for(const wall of walls) {
      walk(p.x<wall.x ? wall.x-51 : wall.x+wall.w+51);
      open(wall);
    }
    walk(x);
  }
  walk(centre(shaft));
  open(hatch);
  climb(shaft,false);
  // The hidden diamond vault: with three gems, go through the door, open the
  // chest and come back out into the cellar next to the ladder.
  const gate=s.level.vaultGate;
  let claimed=false;
  if(hatch.vault && gate && p.gems===3 && !s.vaultOpened) {
    walk(gate.x);
    s.step(1/120,{interact:true});
    for(let frame=0;frame<380&&s.inVault;frame++) {
      const x=s.vaultOpened?vault.exit.x:vault.chest.x;
      s.step(1/120,{left:p.x>x,right:p.x<x,interact:Math.abs(p.x-x)<32});
    }
    claimed=s.vaultOpened&&!s.inVault;
  }
  for(const prize of loot) {
    if(prize.taken) continue;
    const shelf=s.floors.find(o=>o.type==='platform'&&covers(o,prize.x)&&o.y===prize.y&&o.y<bottom);
    if(shelf) {
      const side=s.ladders.find(l=>covers(shelf,centre(l))&&l.y===shelf.y);
      tunnel(centre(side));
      climb(side,true);
      walk(prize.x);
      climb(side,false);
    } else tunnel(prize.x);
  }
  const gained=p.treasures-before;
  climb(shaft,true);
  walk(hatch.x+hatch.w+38);
  return {
    collected:loot.filter(t=>t.taken).map(t=>t.x),
    gained,
    opened:s.stones.filter(o=>o.gone).length,
    revealed:s.caves.filter(o=>o.revealed).length,
    exited:p.grounded&&p.floor?.type==='ground'&&p.y===hatch.y&&s.deaths===deaths,
    claimed,
  };
}

export function routeTo(s,t) {
  if(underground(s,t)) return null;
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

export function detour(s,x) {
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
  let last,optional,cave;
  const main=traverse(level,{onStep(s){
    last=s;
    if(!cave&&s.player.floor?.type==='stone') cave=exploreCave(s);
    if (!optional) optional=s.objects.filter(isTreasure).map(t=>({t,info:routeTo(s,t)})).filter(a=>a.info);
    for (const {t,info} of optional) {
      if (!forks.has(t.x) && s.player.floor===info.ground && s.player.x<=t.x) forks.set(t.x,fork(s));
    }
  }});
  const unclaimed=last.objects.filter(o=>isTreasure(o)&&!o.taken);
  const missing=[];
  for (const t of unclaimed) {
    trace('Target',t.x,t.y,t.type);
    if(underground(last,t) && cave?.exited && cave.collected.includes(t.x)) continue;
    if (!forks.has(t.x) || !detour(forks.get(t.x),t.x)) missing.push(t.x);
  }
  return { name:level.name,total:last.totalTreasures,main:main.treasure,
    detours:unclaimed.length-missing.length,missing };
}
if (process.argv[1]?.endsWith('sim-treasures.mjs')) {
  const id=Number(process.argv[2]);
  for (const stage of (id?[levels[id-1]]:levels)) console.log(checkTreasures(stage));
}
