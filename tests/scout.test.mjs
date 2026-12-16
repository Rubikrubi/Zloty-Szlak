import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DIFFICULTIES,Simulation} from '../src/sim.js';

const dt=1/120;
const difficulties=['easy','normal','hard'];
const surface={type:'ground',x:0,y:560,w:1500,h:160};
function arena(difficulty='normal', extra=[], {playerX=100,scoutX=500}={}) {
  const events=[];
  const level={name:'Poligon testowy',width:1500,height:720,objects:[
    surface,{type:'start',x:playerX,y:560},{type:'scout',x:scoutX,y:560,range:0},...extra
  ]};
  const sim=new Simulation(level,(name,data)=>events.push({name,...data}),difficulty);
  sim.events=events;
  return sim;
}
function advance(sim,frames,input={}) {
  for(let i=0;i<frames;i++)sim.step(dt,input);
}
function until(sim,fn,note,max=480) {
  for(let i=0;i<max&&!fn();i++)sim.step(dt,{});
  assert.ok(fn(),note);
}
function firstThrow(sim) {
  until(sim,()=>sim.projectiles.some(b=>b.type==='hatchet'),'Nie nastąpił pierwszy rzut');
  return sim.projectiles.find(b=>b.type==='hatchet');
}

test('Trzy tryby zmieniają zdrowie i ekwipunek, a błędna nazwa wybiera tryb normalny',()=>{
  assert.deepEqual(Object.keys(DIFFICULTIES).sort(),[...difficulties].sort());
  const loadout=s=>[s.player.hp,s.player.maxHp,s.player.ammo,s.player.dynamite];
  assert.deepEqual(difficulties.map(d=>loadout(arena(d))),[[6,6,42,5],[5,5,30,3],[4,4,24,2]]);
  assert.equal(arena('unknown').difficulty,'normal');
  assert.deepEqual(loadout(arena('unknown')),loadout(arena('normal')));
});

test('Stopień trudności nie zmienia zasięgu skoku ani przyspieszenia biegu',()=>{
  const results=difficulties.map(d=>{
    const sim=arena(d,[],{scoutX:1310});
    const samples=[];
    for(let n=0;n<150;n++){
      sim.step(dt,{right:true,run:true,jump:n>=27});
      const p=sim.player;
      samples.push([p.x,p.y,p.vx,p.vy,p.grounded]);
    }
    assert.ok(samples.some(a=>a[1]<420));
    assert.ok(sim.player.grounded);
    return samples;
  });
  assert.deepEqual(results[0],results[1]);
  assert.deepEqual(results[2],results[1]);
});

test('Wzrost trudności skraca ostrzeżenia, odstępy między rzutami i nietykalność oraz przyspiesza lot',()=>{
  const samples=difficulties.map(d=>{
    const sim=arena(d),enemy=sim.enemies[0];
    until(sim,()=>enemy.windup>0,'Brak sygnału ataku');
    const prep=sim.time;
    const projectile=firstThrow(sim),start=sim.time;
    const speed=Math.abs(projectile.vx);
    until(sim,()=>sim.player.hp<sim.player.maxHp,'Brak trafienia');
    const immunity=sim.player.invuln;
    until(sim,()=>sim.events.filter(e=>e.name==='hatchet').length===2,'Brak kolejnego rzutu',600);
    return {warning:start-prep,recovery:sim.time-start,immunity,speed};
  });
  for (const k of ['warning','recovery','immunity']) {
    assert.ok(samples[0][k]>samples[1][k]&&samples[1][k]>samples[2][k],k+' '+JSON.stringify(samples));
  }
  assert.ok(samples[0].speed<samples[1].speed&&samples[1].speed<samples[2].speed);
});

test('Chorągiew zapisuje wybrany tryb i pozwala odtworzyć odpowiednie zapasy',()=>{
  const flags=[{type:'checkpoint',x:112,y:560}];
  for (const d of difficulties) {
    const s=arena(d,flags);
    advance(s,1);
    const record=JSON.parse(JSON.stringify(s.checkpoint()));
    assert.equal(record.difficulty,d);
    const resumed=arena(record.difficulty,flags);
    assert.ok(resumed.restoreFlag(record));
    for (const key of ['hp','maxHp','ammo','dynamite']) assert.equal(resumed.player[key],s.player[key]);
  }
});

test('Rywal sygnalizuje rzut przed wypuszczeniem toporka i wykonuje gest ataku',()=>{
  const sim=arena(),rival=sim.enemies[0];
  until(sim,()=>rival.windup>0,'Brak zapowiedzi');
  assert.equal(rival.action,'toss');
  assert.equal(sim.projectiles.length,0);
  advance(sim,38);
  assert.ok(rival.windup>0);
  assert.equal(sim.projectiles.length,0);
  const blade=firstThrow(sim);
  assert.equal(rival.windup,0);
  assert.ok(rival.attack>0);
  assert.equal(blade.dir,-1);
  assert.equal(sim.events.filter(e=>e.name==='hatchet').length,1);
  assert.equal(sim.events.filter(e=>e.name==='enemyShoot').length,0);
});

test('Lot po łuku działa w obu kierunkach, pojedyncze trafienie odbiera jedno serce',()=>{
  for (const direction of [-1,1]) {
    const sim=arena('normal',[],direction<0?{}:{playerX:500,scoutX:100});
    const blade=firstThrow(sim);
    const y0=blade.y,x0=blade.x;
    assert.equal(Math.sign(blade.vx),direction);
    assert.ok(blade.vy<0);
    until(sim,()=>blade.vy>0,'Tor powinien osiągnąć wierzchołek');
    const apex=blade.y;
    assert.ok(apex<y0-25);
    assert.ok((blade.x-x0)*direction>90);
    until(sim,()=>sim.projectiles.length===0,'Toporek pozostał na planszy po trafieniu');
    assert.ok(blade.y>apex+25);
    assert.equal(sim.player.hp,sim.player.maxHp-1);
    assert.equal(sim.events.filter(e=>e.name==='hit').length,1);
    assert.ok(sim.player.invuln>0);
  }
});

test('Skok po rzucie pozwala uniknąć trafienia i toporek znika po zetknięciu z ziemią',()=>{
  const sim=arena();
  const blade=firstThrow(sim);
  advance(sim,36);
  advance(sim,54,{jump:true});
  assert.ok(sim.player.y<420);
  assert.ok(Math.abs(blade.x-sim.player.x)<20);
  assert.ok(blade.y>sim.player.y+60);
  advance(sim,65,{jump:true});
  assert.equal(sim.player.hp,sim.player.maxHp);
  assert.ok(sim.player.grounded);
  assert.equal(sim.projectiles.length,0);
  assert.ok(blade.y>=surface.y);
});

test('Sufit zatrzymuje toporek w locie mimo widoczności gracza pod nim',()=>{
  const beam={type:'ground',x:245,y:394,w:92,h:75};
  const sim=arena('normal',[beam]);
  const blade=firstThrow(sim);
  until(sim,()=>sim.projectiles.length===0,'Rzut przeniknął przez belkę');
  assert.ok(blade.x>=beam.x&&blade.x<=beam.x+beam.w);
  assert.ok(blade.y>=beam.y&&blade.y<=beam.y+beam.h);
  advance(sim,95);
  assert.equal(sim.player.hp,sim.player.maxHp);
});

test('Pełna ściana blokuje rozpoczęcie ataku, a odległy rywal nie rzuca poza zasięgiem',()=>{
  const wall={type:'ground',x:302,y:221,w:58,h:339};
  for (const sim of [arena('normal',[wall]),arena('normal',[],{scoutX:1150})]) {
    advance(sim,650);
    assert.equal(sim.events.filter(e=>e.name==='hatchet').length,0);
    assert.equal(sim.enemies[0].windup,0);
    assert.equal(sim.player.hp,sim.player.maxHp);
  }
});
