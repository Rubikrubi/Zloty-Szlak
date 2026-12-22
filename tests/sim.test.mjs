import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Simulation, SHOP, DIFFICULTIES } from '../src/sim.js';
import { levels, chapters, chapterSize } from '../src/levels.js';
import { traverse } from './sim-route.mjs';
import { checkTreasures } from './sim-treasures.mjs';

const dt=1/120;
function run(sim,frames,input={}) { for(let n=0;n<frames;n++) sim.step(dt,input); }
function object(type,x,y=560,props={}) { return {type,x,y,...props}; }
const floor=(x=0,w=1510,y=560)=>object('ground',x,y,{w,h:720-y});
function create(objects,startY=560) {
  const events=[];
  const sim=new Simulation({width:1510,height:720,objects:[object('start',100,startY),...objects]},
    (name,data)=>events.push({name,...data}));
  sim.events=events;
  return sim;
}

const finalStage = i => (i+1)%chapterSize===0;

test('Kampania ma pięć rozdziałów po sześć tras i po jednym herszcie na końcu każdego rozdziału',()=>{
  assert.equal(chapters.length,5);
  assert.equal(chapterSize,6);
  assert.equal(levels.length,30);
  assert.equal(levels.length,chapters.length*chapterSize);
  assert.equal(new Set(levels.map(l=>l.name.trim().toLocaleLowerCase('pl'))).size,30);
  assert.deepEqual(levels.map(l=>l.background).sort((a,b)=>a-b),Array.from({length:30},(_,i)=>i));
  for (const [i,level] of levels.entries()) {
    assert.ok(Number.isInteger(level.theme)&&level.theme>=0&&level.theme<6,level.name);
    assert.ok(Number.isInteger(level.music)&&level.music>=0&&level.music<6,level.name);
    if (i<6) assert.equal(level.theme,i);
    else assert.ok(level.objects.some(o=>o.type==='scout'),level.name);
    for (const kind of ['start','finish']) assert.equal(level.objects.filter(o=>o.type===kind).length,1);
    assert.equal(level.objects.filter(o=>o.type==='boss').length,finalStage(i)?1:0,level.name);
    for (const o of level.objects) {
      const rx=o.type==='moving'&&o.axis==='x'?o.range:0;
      const ry=o.type==='moving'&&o.axis==='y'?o.range:0;
      assert.ok(o.x-rx>=0 && o.y-ry>=0 && o.x+(o.w||0)+rx<=level.width && o.y+(o.h||0)+ry<=level.height,
        level.name+' '+JSON.stringify(o));
    }
  }
});

test('Każda trasa ma własny układ terenu, także po pominięciu ozdób i odwróceniu kierunku',()=>{
  const surfaces=new Set(['ground','moving','platform','crumble','ladder']);
  const known=new Map();
  for (const level of levels) {
    const terrain=level.objects.filter(o=>surfaces.has(o.type));
    const key=flip=>JSON.stringify(terrain.map(o=>[o.type,flip?level.width-o.x-o.w:o.x,o.y,o.w,o.h]).sort());
    const fingerprint=[key(false),key(true)].sort()[0];
    assert.ok(!known.has(fingerprint),level.name+' powtarza teren z '+known.get(fingerprint));
    known.set(fingerprint,level.name);
  }
});

for (const difficulty of ['easy','normal','hard']) for (const [i,level] of levels.entries())
test('Przejście – '+(i+1)+'. '+level.name+' / '+DIFFICULTIES[difficulty].name,()=>{
  const original=JSON.stringify(level);
  const result=traverse(level,{difficulty});
  assert.ok(result.finished,JSON.stringify(result));
  // The hard route permits a single checkpoint retry, including in a boss arena.
  assert.ok(result.deaths <= (difficulty==='hard'?1:0),JSON.stringify(result));
  assert.equal(result.checkpoints,level.objects.filter(o=>o.type==='checkpoint').length);
  assert.ok(result.treasure>0 && result.coins>0);
  assert.deepEqual(result.phases,finalStage(i)?[2,3]:[]);
  assert.equal(JSON.stringify(level),original);
});

for (const level of levels) test('Dostęp do wszystkich skarbów i sekretów – '+level.name,()=>{
  const result=checkTreasures(level);
  assert.deepEqual(result.missing,[]);
  assert.equal(result.main+result.detours,result.total);
  assert.equal(result.total,level.objects.filter(o=>['gem','chest','secret'].includes(o.type)).length);
  const enemies=level.objects.filter(o=>['patrol','brute','shooter','scorpion','vulture','boss','scout'].includes(o.type));
  for (const t of level.objects.filter(o=>['chest','gem','secret'].includes(o.type))) {
    const collision=enemies.find(o=>Math.abs(t.x-o.x)<85+(o.range??100) && Math.abs(o.y-t.y)<81);
    assert.ok(!collision,'Szlak patrolu pokrywa się ze skarbem przy x='+t.x);
  }
});

test('Czas przytrzymania skoku zmienia jego wysokość, a bieg jest szybszy niż chód',()=>{
  const short=create([floor()]),high=create([floor()]);
  run(short,1,{jump:true}); run(short,23); run(high,24,{jump:true});
  assert.ok(high.player.y<short.player.y-70);
  const walk=create([floor()]),sprint=create([floor()]);
  run(walk,120,{right:true}); run(sprint,120,{right:true,run:true});
  assert.ok(sprint.player.x>walk.player.x+100);
});

test('Spóźniony skok z krawędzi i bufor przed lądowaniem',()=>{
  const s=create([floor(0,200)]);
  run(s,64,{right:true}); assert.ok(!s.player.grounded);
  run(s,1,{right:true,jump:true}); assert.ok(s.player.vy<-700);
  const b=create([floor()],457);
  run(b,36); assert.ok(!b.player.grounded);
  run(b,8,{jump:true}); assert.ok(b.player.vy<-650);
});

test('Drabina, przebicie pomostu od dołu i zejście w dół przez deski',()=>{
  const plank=object('platform',30,410,{w:200,h:24});
  const s=create([floor(),plank,object('ladder',70,410,{w:60,h:150})]);
  run(s,100,{up:true}); assert.equal(s.player.y,410);
  run(s,100,{down:true}); assert.equal(s.player.y,560);
  const a=create([floor(),plank]);
  run(a,90,{jump:true}); assert.equal(a.player.y,410);
  run(a,1); run(a,60,{jump:true,down:true}); assert.equal(a.player.y,560);
});

test('Skok w bok z drabiny działa także po puszczeniu kierunku wspinania',()=>{
  for (const dir of ['left','right']) {
    const s=create([floor(),object('platform',30,330,{w:200,h:24}),object('ladder',70,330,{w:60,h:230})]);
    run(s,42,{up:true});
    assert.ok(s.player.climbing);
    const {x,y}=s.player;
    run(s,30,{[dir]:true,jump:true});
    assert.ok(!s.player.climbing && s.player.y<y-100);
    assert.ok(dir==='right'?s.player.x>x:s.player.x<x);
    assert.equal(s.events.filter(e=>e.name==='jump').length,1);
  }
});

test('Ruchomy pomost przewozi pasażera i przeciwnika, kruchy pomost wraca po upadku',()=>{
  const s=create([object('moving',15,460,{w:560,h:30,axis:'x',range:135,speed:90}),
    object('patrol',484,460,{range:0})],460);
  run(s,112);
  const delta=s.floors[0].x-15;
  assert.ok(delta>50); assert.ok(Math.abs(s.player.x-100-delta)<.01);
  assert.ok(Math.abs(s.enemies[0].x-484-delta)<1);
  const b=create([floor(),object('crumble',10,420,{w:234,h:34,delay:.25})],420);
  run(b,115); assert.equal(b.player.y,560); assert.equal(b.floors[1].gone,true);
  run(b,320); assert.equal(b.floors[1].gone,false);
});

test('Po odrodzeniu i wczytaniu flagi ruchome pomosty ruszają bez nagłego przeskoku',()=>{
  const scene=()=>create([floor(),object('checkpoint',100),
    ...['x','y'].map((axis,n)=>object('moving',400+n*420,390,{w:200,h:30,axis,range:95,speed:108}))]);
  function checkStep(sim) {
    const before=sim.dynamic.map(({x,y})=>({x,y}));
    run(sim,1);
    sim.dynamic.forEach((f,i)=>{
      const distance=Math.hypot(f.x-before[i].x,f.y-before[i].y);
      assert.ok(distance<=f.speed*dt+1e-8,`Ruch w osi ${f.axis} o ${distance} px w jednej klatce`);
    });
  }
  const s=scene();
  run(s,30);
  const restored=scene();
  assert.ok(restored.restoreFlag(s.checkpoint()));
  checkStep(restored);
  s.hurt(s.player,true);
  for(let n=0;n<150 && s.player.dead;n++) run(s,1);
  assert.equal(s.player.dead,0);
  checkStep(s);
});

test('Kula z rewolweru leci wolniej i zachowuje zasięg także przy strzale po skosie',()=>{
  for (const aim of [{}, {aimX:940,aimY:240}]) {
    const s=create([floor()]);
    s.useGear({shoot:true,...aim});
    const shot=s.projectiles[0], {x,y}=shot;
    const distance=()=>Math.hypot(shot.x-x,shot.y-y);
    run(s,60);
    assert.ok(Math.abs(distance()-300)<0.001);
    run(s,120);
    assert.ok(s.projectiles.includes(shot));
    run(s,12);
    assert.equal(s.projectiles.length,0);
    assert.ok(Math.abs(distance()-921.5)<0.001);
  }
});

test('Ściana zatrzymuje postać i pociski, a po sześciu strzałach trwa przeładowanie',()=>{
  const s=create([floor(),floor(278,69,355),object('patrol',439,560,{range:30})]);
  run(s,180,{right:true,shoot:true});
  assert.equal(s.player.x,256); assert.equal(s.enemies[0].hp,2);
  assert.equal(s.player.ammo,24); assert.ok(s.player.reloading>0);
  run(s,1200,{shoot:true}); assert.equal(s.player.ammo,0);
  assert.equal(s.events.filter(e=>e.name==='shoot').length,30);
});

test('Mysz ustala kierunek strzału, dynamit ma zapalnik i zadaje obrażenia obszarowe',()=>{
  const s=create([floor(),object('brute',472,560,{range:0})]);
  run(s,1,{shoot:true,aimX:45,aimY:320}); assert.equal(s.player.dir,-1);
  assert.ok(s.projectiles[0].vx<0 && s.projectiles[0].vy<0);
  run(s,30,{right:true}); run(s,1,{throw:true});
  assert.equal(s.player.dynamite,2); assert.ok(s.projectiles.some(o=>o.type==='bomb'));
  run(s,175); assert.equal(s.enemies[0].hp,0); assert.ok(s.events.some(e=>e.name==='explode'));
});

test('Łupy, otwarta skrzynia, sygnał E, zakupy i odmowa przy braku monet',()=>{
  const s=create([floor(),...['coin','gem','secret','chest','shop'].map(k=>object(k,103))]);
  run(s,5,{interact:true});
  assert.equal(s.events.filter(e=>e.name==='shop').length,1);
  assert.equal(s.player.treasures,3); assert.equal(s.totalTreasures,3);
  assert.equal(s.player.coins,14); assert.equal(s.objects.find(o=>o.type==='chest').open,true);
  assert.equal(s.player.gems,1); assert.equal(s.player.blessings,1);
  assert.equal(s.buy('heart'),false); assert.equal(s.buy('ammo'),true); assert.equal(s.player.ammo,48);
  assert.equal(s.buy('dynamite'),true); assert.equal(s.player.dynamite,6);
  assert.equal(s.buy('dynamite'),false); assert.equal(s.buy('ammo'),true); assert.equal(s.buy('ammo'),false);
  assert.equal(s.player.coins,14-2*SHOP[0].price-SHOP[1].price);
});

test('Nietykalność po trafieniu i powrót do chorągwi po upadku w przepaść',()=>{
  const s=create([floor(0,604),object('spikes',90,526,{w:260,h:34}),object('checkpoint',504)]);
  run(s,110); assert.equal(s.player.hp,4);
  run(s,410,{right:true}); assert.equal(s.deaths,1);
  run(s,170); assert.equal(s.player.x,504); assert.equal(s.player.hp,5);
  assert.equal(s.events.filter(e=>e.name==='checkpoint').length,1);
});

test('Stan chorągwi przeżywa zapis i odczyt, także zebrane wcześniej skarby',()=>{
  const scene=[floor(),object('coin',143),object('gem',215),object('chest',302),object('checkpoint',504)];
  const before=create(scene);
  run(before,190,{right:true});
  const save=JSON.parse(JSON.stringify(before.checkpoint()));
  const after=create(scene);
  assert.equal(after.restoreFlag({...save,x:-1}),false);
  assert.equal(after.restoreFlag(save),true);
  assert.equal(after.player.x,504);assert.equal(after.player.y,560);
  assert.equal(after.time,before.time);assert.equal(after.player.treasures,2);
  assert.equal(after.player.coins,6);assert.equal(after.player.ammo,36);
  assert.equal(after.spawn.active,true);
  run(after,190,{left:true});
  assert.equal(after.player.coins,6);
  assert.equal(after.objects.find(o=>o.type==='chest').open,true);
});

test('Skok z rozpędu nad chorągwią również aktywuje punkt kontrolny',()=>{
  const s=create([floor(),object('checkpoint',463)]);
  run(s,70,{right:true,run:true});
  run(s,50,{right:true,run:true,jump:true});
  assert.ok(s.player.y<410);
  assert.equal(s.spawn.type,'checkpoint');
});

test('Pułapka ma czas na ucieczkę, a po wybuchu nie zadaje kolejnych obrażeń',()=>{
  const s=create([floor(),object('tnt',133,560,{delay:.67,range:105})]);
  run(s,30); assert.equal(s.player.hp,5);
  run(s,95); assert.equal(s.player.hp,4); run(s,230); assert.equal(s.player.hp,4);
  assert.equal(s.events.filter(e=>e.name==='explode').length,1);
});

test('Sęp nurkuje, strzelec sygnalizuje atak i nie może strzelać przez litą ścianę',()=>{
  const bird=create([floor(),object('vulture',372,350)]);
  run(bird,100); assert.ok(bird.enemies[0].windup>0);
  run(bird,96); assert.ok(bird.enemies[0].y>485);
  const gun=create([floor(),object('shooter',462)]);
  run(gun,98); assert.ok(gun.enemies[0].windup>0);
  run(gun,90); assert.ok(gun.projectiles.some(b=>b.type==='enemyBullet'));
  const cover=create([floor(),floor(280,70,260),object('shooter',462)]);
  run(cover,480); assert.equal(cover.player.hp,5); assert.equal(cover.events.filter(e=>e.name==='enemyShoot').length,0);
});

test('Na styku pomostu i ziemi zejście w dół nie wpycha postaci w lity grunt',()=>{
  const deck=object('platform',400,560,{w:200,h:26});
  const place=x=>{
    const s=create([floor(0,400),deck,floor(600,910)]);
    Object.assign(s.player,{x,y:560}); run(s,2);
    run(s,30,{down:true,jump:true});
    return s;
  };
  for (const x of [390,410,590,610]) {
    const s=place(x); run(s,120);
    assert.equal(s.player.y,560,'x = '+x);
  }
  assert.ok(place(500).player.y>570);
});

test('Strażnik jedzie na ruchomym pomoście także wtedy, gdy gracz jest daleko',()=>{
  for (const axis of ['x','y']) for (let away=1;away<=12;away++) {
    const s=new Simulation({width:9000,height:720,objects:[object('start',100),floor(0,9000),
      object('moving',4000,300,{w:160,h:24,range:120,speed:90,axis}),object('patrol',4080,300,{range:60})]});
    const [e]=s.enemies;
    run(s,away*50);
    s.player.x=3000; run(s,60);
    assert.equal(e.floor?.type,'moving'); assert.equal(e.y,e.floor.y);
    s.player.x=100; run(s,away*50);
    s.player.x=3500; s.respawn(); s.player.x=3000; run(s,60);
    assert.equal(e.floor?.type,'moving'); assert.equal(e.hp,e.maxHp);
  }
});
