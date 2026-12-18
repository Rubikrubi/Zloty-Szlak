import { trailsA } from './trails-a.js';
import { trailsB } from './trails-b.js';
import { trailsC } from './trails-c.js';
import { addCaves, addVaults } from './caves.js';

// Fixed stage directions, read left to right. Each stretch of
// ground (or ravine) has a length, elevation above the valley and a list of
// props. Coordinates inside the stretch are measured from its left edge and
// walking surface. Short helpers only lay individual props, coin arcs and sets.
const DATUM=620, HEIGHT=800;
const item=(type,x,z=0,args={})=>({type,x,y:-z,...args});
const plank=(x,w,z=125)=>item('platform',x,z,{w,h:30});
const bridge=(x,w,z=0,delay=.85)=>item('crumble',x,z,{w,h:28,delay});
const lift=(x,w,z,range=65,speed=85,axis='y')=>item('moving',x,z,{w,h:30,range,speed,axis});
const ladder=(x,h,z=0)=>item('ladder',x-28,z+h,{w:56,h});
const spikes=(x,w=88,z=0)=>item('spikes',x,z+34,{w,h:34});
const coin=(x,z=0)=>item('coin',x,z+28);
const line=(x,n=4,z=0)=>Array.from({length:n},(_,i)=>coin(x+i*61,z));
const arc=(x,w=230,z=0)=>[0,.25,.5,.75,1].map(t=>item('coin',x+w*t,z+38+132*Math.sin(t*Math.PI)));
const checkpoint=x=>item('checkpoint',x);
const shop=x=>item('shop',x);
const sign=(x,text)=>item('sign',x,0,{text});
const cactus=(x,z)=>item('cactus',x,z), rock=(x,z)=>item('rock',x,z), fence=(x,z)=>item('fence',x,z);
const barrel=(x,z)=>item('barrel',x,z), lamp=(x,z)=>item('lantern',x,z), wagon=x=>item('wagon',x);
const house=(x,z)=>item('house',x,z);
const gem=(x,z=0)=>item('gem',x,z+26), heart=(x,z=0)=>item('heart',x,z+25);
const secret=(x,z)=>item('secret',x,z), chest=(x,z)=>item('chest',x,z);
const ammo=(x,z=0)=>item('ammo',x,z+18), sticks=(x,z=0)=>item('dynamite',x,z+15);
const tnt=(x,delay=1.1)=>item('tnt',x,0,{delay,range:155});
const patrol=(x,range=130,z=0)=>item('patrol',x,z,{range});
const gun=(x,range=85,z=0)=>item('shooter',x,z,{range});
const bug=(x,range=120,z=0)=>item('scorpion',x,z,{range});
const bird=(x,z=246,range=140)=>item('vulture',x,z,{range});
const brute=(x,range=158,z=0)=>item('brute',x,z,{range});
const scout=(x,range=90,z=0)=>item('scout',x,z,{range});
const roof=(x,z=0)=>[house(x,z),plank(x-155,310,z+244)];
const loft=(x,prize=chest)=>[plank(x,212,120),line(x+43,3,120),plank(x+300,240,240),prize(x+418,240)];
const tower=(x,z=245)=>[ladder(x,z),plank(x-65,265,z),lamp(x+163,z)];
const camp=(x)=>[fence(x),barrel(x+110),lamp(x+151)];
const origin=item('start',174), exit=x=>item('finish',x);
const levels=[];
function stage(name,theme,background=theme,music=theme) {
  const level={name,width:0,height:HEIGHT,theme,background,music,objects:[]};
  levels.push(level);
  const section=(ground,w,z=0,...pieces)=>{
    const y=DATUM-z;
    if (ground) level.objects.push({type:'ground',x:level.width,y,w,h:HEIGHT-y});
    for (const o of pieces.flat(Infinity)) {
      const placed={...o,x:o.x+level.width,y:y+o.y};
      level.objects.push(placed);
      // A separate marker keeps the original object indices in checkpoint saves.
      if (o.type==='finish') level.vaultGate={x:placed.x-220,y:placed.y};
    }
    level.width+=w;
  };
  return [(...args)=>section(true,...args),(...args)=>section(false,...args)];
}

// 1. Pasture, dry river, trail camp. The first jumps have safe landing space.
{
  const [ground,gap]=stage('Preria o świcie',0);
  ground(1830,0,origin,cactus(62),fence(312),line(325,4),rock(570),
    plank(625,266,126),line(673,2,126),coin(829,126),cactus(998),wagon(1190),
    sign(755,'Przytrzymaj spację, żeby skoczyć wyżej.'),line(1320,4),patrol(1575,118),arc(1730,300));
  gap(132);
  ground(1520,0,fence(110),sign(270,'Strzelaj klawiszem X lub skocz na bandytę.'),
    loft(355),rock(660),patrol(955),heart(1150),cactus(1270),line(1320,3));
  gap(150);
  ground(900,40,rock(110),bug(384),line(500,4),fence(755));
  ground(1080,0,checkpoint(145),wagon(322),camp(570),line(460,3),arc(805,272),spikes(903,74));
  ground(1600,0,sign(90,'Przytrzymaj Shift podczas biegu, by skakać dalej.'),
    plank(244,230,110),line(284,3,110),plank(560,320,220),gem(660,220),chest(812,220),
    patrol(695,205),rock(1040),cactus(1200),ammo(1370),line(1420,3));
  gap(175);
  ground(800,65,fence(120),bug(427,130),line(535,4));
  gap(154);
  ground(1400,0,heart(95),fence(230),shop(432),ladder(743,230),plank(682,292,230),secret(901,230),
    sign(880,'Na drabinie użyj ↑ lub ↓. Szukaj błysku w kryjówkach!'),cactus(1155),checkpoint(1290));
  ground(940,0,camp(125),patrol(477),line(575,4),rock(855));
  gap(685,0,plank(110,193,35),line(140,3,35),plank(420,164,92),coin(503,92));
  ground(1460,30,fence(160),heart(262),patrol(548),arc(685),spikes(762,82),wagon(1025),cactus(1210),ammo(1340));
  gap(155);
  ground(1040,0,rock(135),plank(280,300,120),coin(385,120),plank(673,285,240),chest(809,240),bug(678,187));
  ground(1040,0,checkpoint(120),house(394),fence(638),shop(900));
  ground(1490,0,sign(135,'Zejdź z pomostu skrótem ↓ i spacja.'),tower(330,215),coin(383,215),
    plank(645,225,129),line(682,3,129),patrol(690),rock(990),cactus(1190),arc(1380,354));
  gap(185);
  ground(620,0,barrel(91),bug(305,98),line(423,3));
  gap(160);
  ground(1310,55,cactus(151),line(245,4),plank(511,310,119),chest(674,119),patrol(878),fence(1140));
  ground(1010,0,wagon(170),checkpoint(333),heart(495),ammo(624),rock(764),cactus(907));
  gap(780,0,plank(120,215,48),line(155,3,48),plank(458,205,130),coin(560,130));
  ground(1430,60,camp(98),patrol(480),loft(649,secret),cactus(942),line(1100,4));
  gap(156);
  ground(1210,0,line(120,3),bug(404),arc(621),spikes(693),rock(978),fence(1102));
  ground(1340,0,checkpoint(105),camp(333),shop(712),wagon(980),heart(1180));
  ground(1580,0,cactus(162),patrol(357),plank(612,309,134),gem(795,134),spikes(714,96),rock(1030),bug(1310),line(1390,3));
  gap(195);
  ground(820,10,line(92,4),wagon(470),sticks(659));
  gap(145);
  ground(1500,0,cactus(98),fence(286),loft(408),patrol(773,177),arc(991,260),spikes(1082,80),camp(1310));
  ground(1200,0,checkpoint(106),shop(345),heart(531),barrel(674),cactus(825),line(936,4));
  gap(765,0,plank(118,210,65),line(156,3,65),plank(460,198,112),coin(553,112));
  ground(1440,0,fence(133),patrol(451),wagon(620),line(742,4),cactus(506),exit(1245));
}

// 2. Narrow ledges, hanging ferries and a second path up the canyon walls.
{
  const [ground,gap]=stage('Kanion Skorpionów',1);
  ground(1320,0,origin,rock(72),cactus(310),line(367,3),bug(736,128),
    ladder(550,221),plank(490,295,221),coin(705,221),rock(957),sign(1120,'Poczekaj na ruchomy pomost i wskocz na niego.'));
  gap(761,0,lift(194,340,36,95,108,'x'),line(285,4,125));
  ground(1260,0,barrel(104),bug(358),tower(634,262),chest(722,262),cactus(907),ammo(1119));
  gap(180);
  ground(644,80,rock(115),bug(370,88),line(475,3));
  gap(192);
  ground(1050,0,checkpoint(131),wagon(312),shop(565),heart(774),rock(934));
  gap(1120,0,plank(107,186,66),line(147,2,66),lift(418,255,124,62,85),plank(815,198,179),coin(902,179));
  ground(1080,105,fence(144),bug(417),line(558,3),patrol(826,100));
  gap(155);
  ground(1680,0,rock(111),tower(296,229),line(338,2,229),plank(618,315,320),secret(854,320),
    cactus(578),spikes(734),bug(1128),heart(1347),camp(1454));
  ground(990,0,checkpoint(132),ammo(277),loft(370,gem),rock(662));
  gap(930,0,lift(164,245,30,62,94,'x'),plank(562,238,104),chest(685,104));
  ground(1140,60,cactus(128),arc(213),spikes(290),bug(627,135),line(826,4));
  gap(193);
  ground(970,128,ladder(138,205),plank(71,275,205),secret(290,205),rock(450),patrol(715));
  ground(1470,0,fence(172),shop(432),checkpoint(663),wagon(863),heart(1092),ammo(1240),cactus(1387));
  gap(1220,0,plank(115,221,24),coin(221,24),lift(506,236,63,76,105,'x'),plank(923,200,128),line(960,3,128));
  ground(760,127,rock(133),bug(381,121),line(518,3));
  gap(167);
  ground(1100,30,cactus(83),plank(248,270,120),chest(399,120),spikes(341),patrol(764),fence(964));
  gap(180);
  ground(1560,0,checkpoint(137),tower(352,241),gem(419,241),rock(647),bug(901,178),arc(1057),spikes(1130),ammo(1425));
  gap(1540,0,plank(140,231,103),line(191,3,103),plank(490,240,214),chest(615,214),
    lift(871,226,180,60,78),plank(1223,198,91),coin(1316,91));
  ground(1120,0,wagon(166),shop(423),heart(605),bug(855),cactus(1039));
  gap(158);
  ground(895,72,rock(116),patrol(380),line(597,4));
  gap(210);
  ground(1640,0,checkpoint(109),cactus(244),loft(418,secret),bug(753),camp(1010),ammo(1326),arc(1530,381));
  gap(194);
  ground(830,0,rock(109),bug(423,171),line(561,4));
  gap(885,0,lift(188,260,55,72,125,'x'),plank(601,189,118),coin(697,118));
  ground(1460,0,rock(88),tower(287,236),chest(381,236),cactus(587),bug(840,132),line(1033,3),checkpoint(1302));
  ground(1490,0,wagon(155),heart(337),arc(458),spikes(541),bug(885),fence(1127),shop(1330));
  gap(1280,0,lift(156,244,77,52,66),line(176,4,172),plank(534,229,148),gem(650,148),lift(913,227,71,64,76,'x'));
  ground(1520,0,cactus(138),rock(277),bug(569),plank(744,264,117),chest(868,117),fence(906),exit(1338));
}

// 3. Lift shafts, rotten trestles and service ladders under the mountain.
{
  const [ground,gap]=stage('Opuszczona kopalnia',2);
  ground(1490,0,origin,barrel(63),lamp(295),rock(379),line(443,3),lift(588,218,122,103,92),
    plank(920,302,235),lamp(1171,235),chest(1033,235),brute(982,170),barrel(1269),sticks(1385));
  gap(806,0,bridge(112,215,34),line(159,3,34),bridge(462,228,86),coin(565,86));
  ground(1420,55,camp(119),sign(483,'Pękające belki wkrótce runą. Skacz dalej!'),bug(770),
    rock(941),tower(1220,205));
  ground(765,260,lamp(115),line(193,4),brute(509,105),barrel(677));
  gap(152);
  ground(1080,110,rock(155),heart(268),ammo(382),checkpoint(530),shop(756),lamp(961));
  ground(1580,0,barrel(116),loft(223,secret),spikes(380),patrol(776),rock(991),line(1100,4),lamp(1436));
  gap(1180,0,bridge(130,236,64),coin(247,64),lift(501,215,118,63,89),bridge(851,211,167),line(892,3,167));
  ground(1110,129,barrel(108),brute(428,180),lamp(699),sticks(851),rock(992));
  gap(166);
  ground(1260,0,checkpoint(137),sign(311,'Drabina prowadzi do górnego chodnika.'),barrel(493),
    bug(734,102),tower(1065,244));
  ground(1130,244,line(100,5),rock(459),patrol(685),lamp(936),coin(1038));
  gap(975,0,bridge(123,195,173),line(162,3,173),bridge(490,300,75),chest(631,75));
  ground(1190,0,wagon(137),shop(373),heart(541),ammo(668),brute(918,122),lamp(1110));
  ground(1360,0,checkpoint(118),rock(278),lift(411,244,154,137,112),plank(782,364,303),
    lamp(825,303),secret(1062,303),spikes(872,108),line(1091,4));
  gap(1280,0,plank(124,222,31),line(155,3,31),bridge(520,265,90),gem(647,90),lift(920,231,123,58,98));
  ground(980,135,barrel(125),patrol(393),line(575,4),lamp(891));
  gap(195);
  ground(1600,0,rock(113),bug(328),plank(608,280,132),chest(776,132),brute(949),heart(1178),lamp(1360),ammo(1477));
  gap(175);
  ground(1240,50,barrel(114),checkpoint(236),shop(486),rock(701),tower(1041,211));
  ground(960,261,line(91,4),lamp(386),patrol(659),barrel(835));
  gap(1540,0,bridge(110,237,182),coin(227,182),bridge(514,250,114),line(579,3,114),
    bridge(911,176,60),bridge(1231,176,20),coin(1316,20));
  ground(1380,0,lamp(122),rock(258),brute(550,154),loft(720,secret),barrel(1073),sticks(1295));
  gap(151);
  ground(990,0,checkpoint(143),heart(296),lamp(508),shop(705),ammo(888));
  gap(1310,0,lift(148,264,75,64,86),line(190,4,162),bridge(576,200,143),lift(934,240,83,56,94),coin(1062,181));
  ground(1310,0,rock(149),patrol(422),arc(561),spikes(637),barrel(872),bug(1060),lamp(1221));
  gap(159);
  ground(1040,54,rock(118),line(257,3),brute(560),lamp(785),checkpoint(913));
  ground(1270,0,barrel(105),lift(261,255,140,113,116),plank(631,358,267),gem(822,267),
    lamp(941,267),bug(870,151),heart(1131));
  gap(770,0,bridge(110,195,91),chest(218,91),bridge(459,199,27),line(500,3,27));
  ground(1440,0,lamp(123),brute(459),rock(650),line(780,4),barrel(726),exit(1281));
}

// 4. A market street, an arcade of roofs and a freight depot across town.
{
  const [ground,gap]=stage('Miasteczko bandytów',3);
  ground(1760,0,origin,fence(107),roof(395),barrel(534),line(322,3),ladder(273,244),coin(432,244),
    shop(743),lamp(884),roof(1145),gun(1166,72,244),wagon(1520),ammo(1686));
  gap(185);
  ground(1650,0,checkpoint(113),sign(297,'Unikaj pocisków strzelców. Z dachu lepiej widać ulicę.'),
    roof(618),ladder(529,244),chest(686,244),patrol(935),roof(1250),gun(1353,78),lamp(1481));
  gap(763,0,plank(120,236,97),line(167,3,97),plank(474,184,192),gem(556,192));
  ground(1150,144,wagon(153),gun(512),fence(712),line(843,4));
  ground(1520,0,barrel(95),checkpoint(223),shop(432),lamp(584),heart(699),roof(986),ladder(868,244),
    roof(1395),secret(1490,244),line(942,3,244));
  ground(1210,0,ammo(115),fence(266),gun(529),arc(656),spikes(734),barrel(981),lamp(1120));
  gap(160);
  ground(1330,62,roof(233),ladder(138,244),gun(300,54,244),roof(684),chest(708,244),
    patrol(786),camp(984),sticks(1238));
  gap(195);
  ground(1290,0,checkpoint(137),wagon(333),shop(601),line(771,3),gun(1089));
  ground(1600,0,roof(247),ladder(141,244),line(202,3,244),roof(664),gem(662,244),
    roof(1104),gun(1120,79,244),patrol(678),barrel(879),lamp(1340),ammo(1495));
  gap(885,0,plank(122,253,80),line(167,3,80),bridge(542,211,147),coin(651,147));
  ground(1160,104,barrel(121),brute(453),heart(696),fence(837),lamp(1074));
  gap(175);
  ground(1500,0,checkpoint(111),shop(341),wagon(646),gun(971),tower(1301,235));
  ground(853,235,line(101,4),barrel(429),patrol(586,98),lamp(775));
  gap(166);
  ground(1320,0,roof(185),line(137,3,244),roof(639),secret(675,244),ladder(531,244),barrel(836),
    gun(977),fence(1170));
  ground(1620,0,ammo(124),checkpoint(301),shop(522),lamp(654),roof(886),ladder(977,244),coin(868,244),
    roof(1325),gun(1350,69,244),heart(1505));
  gap(985,0,plank(117,270,80),line(175,3,80),plank(588,244,178),chest(708,178));
  ground(1210,105,wagon(145),gun(456),fence(654),patrol(919),lamp(1121));
  gap(167);
  ground(1150,0,barrel(89),shop(289),sticks(478),checkpoint(655),arc(760),spikes(841),ammo(1081));
  ground(1630,0,roof(219),ladder(115,244),line(165,3,244),roof(670),gun(664,82,244),
    brute(756),roof(1085),chest(1144,244),lamp(1327),fence(1500));
  gap(190);
  ground(1040,50,wagon(168),heart(339),gun(615),line(791,4));
  gap(175);
  ground(1520,0,checkpoint(133),shop(365),rock(566),roof(838),ladder(727,244),gem(917,244),
    roof(1250),secret(1308,244),patrol(1145),lamp(1460));
  ground(1410,0,barrel(146),brute(399),ammo(669),fence(819),gun(1128),lamp(1283));
  gap(970,0,plank(110,273,66),line(181,3,66),lift(537,266,126,60,78,'x'),coin(666,126));
  ground(1110,94,barrel(103),patrol(421),wagon(704),line(837,4));
  ground(1300,0,checkpoint(110),shop(339),heart(528),camp(761),gun(1141));
  gap(181);
  ground(1660,0,roof(264),ladder(177,244),coin(319,244),roof(706),chest(770,244),brute(814),
    fence(890),line(991,4),exit(1490));
}

// 5. The old dynamite pass. High perches shelter gems and detours behind rock.
{
  const [ground,gap]=stage('Wąwóz o zachodzie słońca',4);
  ground(1460,0,origin,rock(99),cactus(296),line(352,3),bird(779,275,138),plank(560,267,122),coin(702,122),
    sign(616,'Uważaj na sępy! Gdy znieruchomieją, ruszaj dalej.'),barrel(927),tnt(1078),rock(1290));
  gap(229);
  ground(980,17,rock(88),bug(384),line(501,4),cactus(818));
  gap(1150,0,plank(148,185,65),line(194,2,65),bridge(515,173,165,.68),gem(601,165),plank(856,157,83));
  ground(1570,0,checkpoint(125),shop(375),heart(571),sign(732,'Skrzynkę z dynamitem możesz odstrzelić z daleka.'),
    bird(1010,267),tnt(1190,.92),ammo(1356),cactus(1490));
  gap(195);
  ground(1250,66,rock(105),plank(255,235,142),line(314,3,142),plank(662,264,260),
    secret(821,260),bug(744),cactus(1038),coin(1143));
  gap(890,0,lift(199,226,79,79,121,'x'),bridge(571,179,161,.62),coin(669,161));
  ground(960,110,barrel(109),gun(401),rock(576),line(704,4));
  gap(241);
  ground(1600,0,checkpoint(117),fence(282),ammo(446),wagon(645),shop(940),cactus(1143),bird(1363,286),tnt(1444));
  gap(1240,0,plank(132,207,69),coin(228,69),bridge(535,211,149,.64),line(571,3,149),bridge(923,164,50,.6));
  ground(1140,0,rock(132),brute(422),plank(676,246,136),chest(815,136),spikes(756),cactus(1033));
  gap(209);
  ground(1420,44,heart(125),tower(327,246),secret(406,246),bird(760,275),tnt(935,.95),fence(1112),line(1210,3));
  ground(1260,0,checkpoint(129),shop(356),ammo(522),sticks(670),rock(834),bug(1035,121));
  gap(1560,0,lift(159,222,68,61,97),coin(279,163),plank(561,185,128),bridge(944,168,222,.67),gem(1029,222),plank(1280,163,105));
  ground(1090,10,cactus(119),bird(379,243),barrel(456),tnt(596),patrol(850),rock(988));
  gap(243);
  ground(1520,0,camp(119),checkpoint(404),shop(643),heart(844),loft(938,secret),tnt(1281));
  gap(215);
  ground(1000,51,rock(145),gun(510),line(657,3),cactus(859));
  gap(1080,0,bridge(135,246,49,.62),coin(256,49),lift(626,269,82,74,134,'x'),line(673,4,82));
  ground(1260,32,fence(151),bug(422),arc(568),spikes(648),bird(866,248),heart(1041),rock(1173));
  gap(200);
  ground(1660,0,checkpoint(139),shop(365),cactus(550),ammo(667),patrol(936),tnt(1190,.98),camp(1411));
  gap(1200,0,plank(155,191,76),line(187,3,76),bridge(523,178,171,.72),coin(612,171),plank(903,163,97));
  ground(990,0,wagon(139),brute(473,146),rock(659),line(735,4));
  gap(227);
  ground(1530,42,cactus(102),tower(352,206),gem(419,206),plank(718,272,312),secret(910,312),
    bird(1225,264,114),tnt(1206),ammo(1350),rock(1452));
  ground(1160,0,checkpoint(141),shop(381),fence(592),heart(786),camp(923));
  gap(1380,0,lift(182,238,29,79,114,'x'),plank(616,196,118),chest(713,118),
    bridge(1021,209,71,.72),line(1062,3,71));
  ground(1510,0,rock(96),bug(380),tnt(548,.93),bird(826,276),cactus(730),line(846,4),exit(1360));
}

// 6. The fort, its watchtowers and a final courtyard with permanent cover.
{
  const [ground,gap]=stage('Twierdza herszta',5);
  ground(1520,0,origin,lamp(80),camp(321),line(284,3),tower(641,226),gun(740,52,226),barrel(842),
    brute(1094,140),fence(1302),ammo(1415));
  gap(216);
  ground(1050,48,rock(104),gun(386),arc(534),spikes(610,102),fence(866),lamp(986));
  gap(1280,0,bridge(137,185,93,.7),line(167,3,93),lift(543,244,99,67,125,'x'),plank(991,169,186),gem(1082,186));
  ground(1240,126,checkpoint(115),shop(343),heart(552),bird(792,241),barrel(877),tnt(1043,.96),lamp(1165));
  ground(1640,0,fence(114),roof(427),ladder(329,244),secret(512,244),brute(785),roof(968),
    gun(1054,52,244),tower(1439,224));
  ground(1040,224,barrel(121),bug(354),line(528,4),gun(831));
  gap(234);
  ground(1420,0,checkpoint(155),ammo(279),wagon(464),shop(739),fence(972),patrol(1213,109),lamp(1355));
  gap(1300,0,plank(119,204,94),line(160,3,94),bridge(522,207,182,.68),coin(623,182),
    bridge(953,203,100,.66),line(988,3,100));
  ground(1050,40,camp(107),brute(526),arc(692),spikes(781,88),lamp(977));
  gap(207);
  ground(1470,0,roof(235),ladder(139,244),gem(294,244),roof(667),gun(734,64,244),bug(809),barrel(934),
    tnt(1086),line(1189,4));
  ground(1230,0,checkpoint(163),shop(409),heart(624),ammo(776),tower(1031,221));
  ground(1110,221,fence(135),gun(410),arc(505),spikes(587),brute(880,104),lamp(1018));
  gap(1500,0,bridge(136,220,141,.73),chest(241,141),lift(539,231,84,60,92),
    bridge(941,152,123,.7),plank(1260,143,51),coin(1320,51));
  ground(1510,0,lamp(106),checkpoint(236),fence(407),shop(639),ammo(793),bird(1070,253),tnt(1198,.97),barrel(1401));
  gap(228);
  ground(1130,33,rock(147),gun(462),line(652,3),bug(934,95));
  gap(1160,0,lift(203,246,61,77,129,'x'),bridge(659,301,143,.74),coin(809,143));
  ground(1450,103,barrel(104),brute(398),tower(691,216),secret(779,216),fence(992),gun(1267,82));
  gap(199);
  ground(1210,0,checkpoint(111),shop(349),heart(552),ammo(713),sticks(871),camp(986));
  ground(1810,0,roof(235),ladder(135,244),chest(289,244),roof(686),gun(778,46,244),brute(776),
    roof(1134),line(1079,3,244),tnt(1312),tower(1611,235));
  ground(907,235,lamp(90),patrol(355),line(502,4),barrel(794));
  gap(207);
  ground(1050,119,barrel(91),bird(491,241),arc(464),spikes(539),gun(829,108));
  gap(242);
  ground(1360,0,checkpoint(116),shop(355),fence(596),ammo(789),heart(963),lamp(1140),barrel(1251));
  gap(1500,0,bridge(150,198,81,.66),gem(247,81),plank(530,165,171),
    lift(842,192,129,42,69),bridge(1217,149,67,.67),coin(1296,67));
  ground(1540,0,rock(123),brute(407),arc(591),spikes(652,103),patrol(941),fence(1173),gun(1350,84));
  gap(195);
  ground(1310,0,camp(128),shop(469),ammo(649),sticks(801),checkpoint(958),
    sign(1158,'Herszt! Przeskakuj nad szarżą. Pamiętaj o dynamicie.'));
  ground(1700,0,fence(130),plank(221,230,149),heart(331,149),barrel(505),
    item('boss',837,0,{range:433,delay:1.88}),fence(942),
    plank(973,229,149),ammo(1102,149),lamp(1116),exit(1510));
}

const kit = {stage,item,origin,exit,plank,bridge,lift,ladder,spikes,line,arc,checkpoint,shop,sign,cactus,rock,fence,barrel,lamp,wagon,house,coin,gem,heart,secret,chest,ammo,sticks,tnt,patrol,gun,bug,bird,brute,roof,loft,tower,camp,scout};
trailsA(kit);
trailsB(kit);
trailsC(kit);
addCaves(levels);
addVaults(levels);

export const chapters=['Początek szlaku','Szlak pocztowy','Zaginiona żyła','Pociąg o zmierzchu','Ostatnia przeprawa'];
export const chapterSize=6;
export { levels };
