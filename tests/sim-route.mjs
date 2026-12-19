// Headless player. Reads geometry and enemy state but moves solely through
// the normal inputs. All treasure collection, falls, combat and respawns count.
import { Simulation } from '../src/sim.js';
import { levels } from '../src/levels.js';

export function traverse(level,{debug=false,limit=260,offset=0,onStep,difficulty='normal',skills,hero=null}={}) {
  const log=(...args)=>{if(debug) console.log(...args)};
  const events={}, phases=[], failures=[];
  let maxX=0, stalled=0, landing=null;
  const s=new Simulation(level,(name,d)=>{
    events[name]=(events[name]||0)+1;
    if (name==='phase') phases.push(d.phase);
    if (name==='death') failures.push(Math.round(d.x));
    if (['jump','land','hit','death','respawn','boss','phase','checkpoint'].includes(name))
      log(name, Math.round(d.x),Math.round(d.y),s.time.toFixed(2));
  },difficulty,skills,hero);
  const p=s.player;
  // Follow the upper continuous route across sealed shafts. Underground floors
  // and internal walls are optional detours, not the next landing surface.
  const path=s.floors.filter(o=>{
    const solid=o.type==='ground'||o.type==='stone';
    const x=o.homeX+o.w/2;
    return !s.solids.some(g=>g!==o && g.x<=x && g.x+g.w>=x && (!solid || g.y<o.y));
  })
    .sort((a,b)=>a.homeX-b.homeX);
  const spikes=s.interactables.filter(o=>o.type==='spikes');
  for (let frame=0; frame<limit*120 && !s.finished; frame++) {
    let input={right:true,run:true,jump:!p.grounded&&!p.climbing&&p.vy<0};
    if (frame<offset || p.dead) { s.step(1/120,{}); continue; }
    if (p.x>maxX+1) { maxX=p.x; stalled=frame; }
    if (frame>stalled+120*29) break;
    const floor=p.floor;
    const danger=s.enemies.find(e=>e.hp>0 && e.x>p.x-15 && e.x<p.x+530 &&
      Math.abs(e.y-p.y)<300 && s.clearPath(p.x,p.y-43,e.x,e.y-e.h/2));
    if (danger) {
      input.shoot=true; input.aimX=danger.x; input.aimY=danger.y-danger.h/2;
      if (danger.type==='boss' && danger.x-p.x<395 && p.grounded) {
        input.right=false; input.throw=frame%90===0;
      }
    }
    if (p.climbing) {
      input.right=false; input.up=true;
    } else if (floor) {
      landing=null;
      const end=floor.x+floor.w;
      const next=path.find(a=>a.homeX>=end-(floor.type==='moving'?100:4) && a!==floor);
      if (next && next.y<floor.y-171 && next.type==='ground') {
        const l=s.ladders.find(a=>a.x>floor.x && a.x<end && a.y===next.y);
        if (l && p.x>=l.x && p.x<=l.x+l.w) { input.right=false; input.up=true; }
      }
      if (next && next.x-end<330 && (next.x>end+1 || next.y<floor.y-1) && p.x>end-38 && !input.up) {
        input.jump=true; landing=next;
      }
      if (spikes.some(o=>o.x-p.x<125 && o.x-p.x>10 && o.y<p.y && o.y+o.h>=p.y)) input.jump=true;
      if (danger && !p.ammo && danger.x-p.x<140 && danger.x>p.x && end-p.x>430) input.jump=true;
    } else if (landing && p.vy>-650) {
      const fall=landing.y-p.y;
      const t=(Math.sqrt(Math.max(0,p.vy*p.vy+3680*fall))-p.vy)/1840;
      const goal=landing.x+landing.w-74;
      const rate=(goal-p.x)/Math.max(t,.01);
      if (rate<339) input.run=false;
      if (rate<210) input.right=false;
    }
    onStep?.(s,input,landing);
    s.step(1/120,input);
  }
  log('end',p.x,p.y,p.floor?.type,p.vx,p.ammo,p.hp,s.deaths,failures);
  return { name:level.name, finished:s.finished, seconds:+s.time.toFixed(2), deaths:s.deaths,
    maxX:Math.round(maxX), hits:events.hit||0, treasure:p.treasures, coins:p.coins,
    checkpoints:events.checkpoint||0, boss:events.boss||0, phases, failures };
}
if (process.argv[1]?.endsWith('sim-route.mjs')) {
  const id=Number(process.argv[2]);
  for (const stage of (id?[levels[id-1]]:levels)) console.log(traverse(stage,{debug:!!id}));
}
