// The post road and the first two stretches of the prospectors' trail.
// Every ground or gap call is a hand-placed section of this particular ride.
// Z measures the height above its local surface. Section offsets are in pixels.
export function trailsA(kit) {
  const {stage,item,origin,exit,plank,bridge,lift,ladder,spikes,line,arc,checkpoint,shop,
    sign,cactus,rock,fence,barrel,lamp,wagon,house,coin,gem,heart,secret,chest,ammo,sticks,
    tnt,patrol,gun,bug,bird,brute,roof,loft,tower,camp,scout}=kit;

  // 7. A broken ranch fence follows the dry river. The loft over the second
  // ford leads to an old cache. Two stranded wagons frame the last crossing.
  {
    const [ground,gap]=stage('Pierwszy list',0,6,0);
    ground(1960,0,origin,fence(80),line(295,3),sign(507,'Uważaj na toporek! Gdy rywal unosi rękę, przygotuj się do uniku.'),
      cactus(683),scout(990,114),wagon(1240),plank(1375,280,133),chest(1517,133),line(1620,4),rock(1890));
    gap(155);
    ground(1240,50,barrel(112),bug(340,95),arc(561,250),spikes(653),fence(915),ammo(1115));
    gap(718,0,plank(110,223,86),coin(229,86),bridge(441,180,52),line(470,2,52));
    ground(1810,0,cactus(123),checkpoint(298),wagon(503),ladder(772,244),roof(882),
      line(861,3,244),plank(1177,286,288),secret(1319,288),patrol(1127),shop(1565),heart(1736));
    ground(1510,0,rock(105),fence(257),bug(512),loft(710,gem),cactus(1224),sticks(1400));
    gap(217);
    ground(916,72,rock(113),scout(459,149),fence(703),ammo(828));
    gap(880,0,lift(170,254,64,61,97,'x'),plank(552,227,135),coin(668,135));
    ground(1260,114,barrel(124),line(236,4),patrol(633),wagon(893),heart(1135));
    gap(190);
    ground(1540,0,fence(87),checkpoint(233),shop(460),lamp(624),tower(836,227),
      chest(967,227),bug(1240),arc(1420,345));
    gap(188);
    ground(1870,0,cactus(216),plank(388,234,116),gem(488,116),plank(742,310,242),secret(969,242),
      barrel(678),patrol(842,139),arc(1124,241),spikes(1205),wagon(1510),ammo(1720));
    gap(1060,0,bridge(132,234,68),line(182,3,68),plank(497,209,111),chest(591,111),bridge(826,146,78));
    ground(1420,24,rock(122),bug(387),fence(560),camp(812),checkpoint(1156),heart(1304));
    ground(1120,0,house(228),shop(537),fence(774),ammo(957),lamp(1021));
    gap(152);
    ground(1520,82,rock(121),brute(441,106),plank(645,296,137),coin(775,137),
      spikes(742),cactus(1057),line(1172,4),barrel(1450));
    ground(1680,0,sign(175,'Spójrz ponad dach stajni. Ktoś tam zostawił sakwę.'),
      ladder(485,244),roof(593),chest(652,244),roof(1045),secret(1148,244),
      patrol(843,116),fence(1382),sticks(1560));
    gap(840,0,plank(130,236,63),coin(260,63),lift(542,211,85,58,98,'x'));
    ground(1330,0,barrel(130),heart(241),checkpoint(428),wagon(641),shop(895),ammo(1068),fence(1220));
    gap(177);
    ground(1760,58,fence(150),bird(491,248),rock(677),arc(777),spikes(859),
      tower(1185,222),chest(1292,222),cactus(1585));
    gap(1130,0,plank(118,222,141),line(154,3,141),bridge(490,200,94),line(517,3,94),
      plank(827,180,66),gem(917,66));
    ground(1140,0,rock(100),bug(378),line(590,3),patrol(912,112));
    ground(1530,0,wagon(161),checkpoint(386),shop(618),lamp(781),ammo(909),line(1042,4),wagon(1399));
    gap(1340,0,plank(125,215,56),coin(216,56),lift(498,262,92,55,90),
      bridge(903,185,159),line(935,3,159));
    ground(1620,98,rock(102),fence(275),scout(564,122),barrel(817),loft(925,secret),heart(1518));
    gap(168);
    ground(1690,0,cactus(110),patrol(362),line(452,4),roof(865),ladder(749,244),
      chest(917,244),wagon(1148),fence(595),exit(1548));
  }

  // 8. Cross the canyon on a short ferry, then climb up to the broken span.
  // The second half alternates low decks and high sandstone platforms.
  {
    const [ground,gap]=stage('Mosty kurierów',1,7,1);
    ground(1350,0,origin,rock(77),fence(299),line(333,3),plank(586,254,131),gem(722,131),
      bug(725,157),cactus(991),sign(1164,'Turkusowe pomosty kursują między filarami.'));
    gap(848,0,lift(219,414,63,68,97,'x'),line(261,5,109));
    ground(1480,26,rock(121),bug(478,134),ammo(650),tower(877,227),chest(987,227),cactus(1240),heart(1360));
    gap(1170,0,plank(125,232,89),coin(231,89),plank(513,214,178),line(546,3,178),bridge(882,178,204,.91));
    ground(1390,154,barrel(150),checkpoint(298),camp(480),scout(875,140),line(1091,4));
    gap(970,0,bridge(166,221,127),line(208,3,127),lift(602,247,83,74,114,'x'));
    ground(1540,12,rock(137),shop(368),lamp(506),ammo(628),spikes(835),plank(724,285,126),
      secret(901,126),patrol(1197,144),cactus(1448));
    ground(1650,0,fence(98),checkpoint(302),wagon(536),heart(719),rock(894),bug(1151,130),
      tower(1440,289));
    ground(1210,289,line(113,4),barrel(401),gun(632),rock(887),chest(1089));
    gap(1710,0,plank(127,247,218),line(167,3,218),lift(525,215,164,50,88),
      bridge(876,212,105,.72),gem(987,105),lift(1280,270,66,79,114,'x'));
    ground(1220,0,checkpoint(134),cactus(241),shop(438),ammo(594),heart(712),wagon(934),fence(1100));
    gap(172);
    ground(1660,75,rock(140),tower(367,219),line(405,2,219),plank(718,253,291),secret(861,291),
      spikes(755),barrel(1022),scout(1269,158),sticks(1512));
    gap(1660,0,lift(155,266,126,69,106,'x'),bridge(587,228,198,.7),chest(683,198),
      plank(957,190,126),coin(1050,126),plank(1295,223,56),line(1354,3,56));
    ground(1140,0,cactus(122),bug(358,131),line(502,4),checkpoint(865),rock(1054));
    ground(1670,0,house(176),shop(486),ammo(646),heart(743),fence(929),patrol(1126),tower(1456,246));
    ground(1390,246,coin(284),lamp(161),arc(371,240),spikes(467),cactus(706),bird(977,196,108),ammo(1221));
    gap(1570,0,bridge(124,253,145,.79),lift(529,275,116,69,84),bridge(947,172,140,.73),chest(1036,140),
      plank(1267,185,69),line(1290,3,69));
    ground(1770,0,fence(147),bug(368,120),plank(608,256,118),line(658,3,118),
      plank(997,251,249),secret(1174,249),rock(917),scout(1413,92),heart(1640));
    gap(180);
    ground(1030,28,cactus(104),checkpoint(262),shop(498),barrel(642),ammo(794),lamp(911));
    gap(1460,0,lift(165,303,79,58,98,'x'),plank(650,255,158),coin(797,158),lift(1072,242,104,71,99,'x'));
    ground(1560,106,line(138,5),rock(521),brute(820,120),cactus(1056),plank(1180,293,142),chest(1337,142));
    gap(951,0,bridge(148,279,171),line(223,3,171),plank(611,220,221),coin(708,221));
    ground(1240,188,fence(137),checkpoint(319),lamp(436),ammo(592),gun(809,134),barrel(1055));
    gap(1840,0,plank(134,233,141),chest(254,141),bridge(542,231,96,.82),lift(934,277,50,62,107,'x'),
      bridge(1384,258,109),line(1423,3,109));
    ground(1480,0,rock(115),bug(331),fence(595),wagon(813),cactus(674),coin(967),exit(1311));
  }

  // 9. Two routes run together along the high street. Each entrance to the
  // roof walk has a ladder. The station bell and the yard divide the street.
  {
    const [ground,gap]=stage('Dachy poczty',3,12);
    ground(2320,0,origin,barrel(58),roof(438),ladder(331,244),coin(469,244),line(424,3),
      roof(912),ladder(792,244),chest(948,244),patrol(691,88),camp(1220),roof(1597),scout(1618,84,244),
      arc(1796),spikes(1883),ammo(2168));
    gap(184);
    ground(1680,0,wagon(161),shop(441),lamp(568),checkpoint(711),roof(1037),ladder(926,244),
      roof(1459),secret(1526,244),barrel(1248));
    gap(896,0,plank(131,263,104),line(170,3,104),bridge(550,218,180),gem(650,180));
    ground(1460,184,lamp(128),barrel(248),gun(491,122),line(711,5),wagon(1131),heart(1310));
    ground(1530,0,fence(184),brute(407,136),ammo(644),barrel(811),roof(1104),ladder(990,244),chest(1172,244),
      lamp(1362));
    gap(191);
    ground(2420,0,house(191),checkpoint(471),shop(712),lamp(871),
      sign(1009,'Nad podwórzem jest drugi trakt. Wypatruj drabin.'),
      roof(1323),ladder(1201,244),line(1310,3,244),roof(1770),chest(1786,244),patrol(1649),
      roof(2203),secret(2281,244),ladder(2104,244),ammo(1960));
    ground(1270,0,tnt(222),fence(453),gun(726),sticks(888),tower(1069,218));
    ground(1260,218,coin(318),barrel(463),gun(684),line(824,5),lamp(1143));
    gap(1250,0,bridge(132,232,146,.73),coin(232,146),lift(516,245,94,58,87),
      plank(911,225,38),chest(1024,38));
    ground(1450,0,wagon(184),checkpoint(399),ammo(542),shop(757),heart(934),camp(1098));
    gap(156);
    ground(2090,64,roof(236),ladder(142,244),gem(286,244),fence(474),scout(739,134),barrel(912),
      roof(1170),ladder(1085,244),roof(1610),secret(1667,244),line(1584,3),lamp(1891));
    gap(890,0,lift(183,312,118,66,119,'x'),plank(639,158,174),coin(710,174));
    ground(1260,120,barrel(151),bug(417),line(556,4),wagon(927),lamp(1142));
    ground(1920,0,checkpoint(225),heart(363),ammo(503),shop(726),roof(1085),gun(1106,97,244),
      roof(1500),ladder(1398,244),chest(1537,244),patrol(1613),fence(1808));
    ground(1430,0,fence(99),wagon(342),arc(526),spikes(602),barrel(873),line(990,5));
    gap(1360,0,lift(166,284,53,64,96,'x'),plank(627,202,163),chest(727,163),
      bridge(1022,178,205,.7),line(1058,2,205));
    ground(1180,207,lamp(119),gun(349),barrel(538),fence(745),heart(922),ammo(1051));
    gap(215);
    ground(1960,0,wagon(211),shop(507),checkpoint(748),barrel(890),tower(1125,263),
      plank(1413,281,332),secret(1608,332),brute(1527,109),lamp(1804));
    ground(2420,0,line(111,4),scout(499,115),ammo(692),roof(1037),ladder(927,244),
      line(1026,3,244),roof(1497),gem(1451,244),tnt(1292),ladder(1601,244),wagon(1869),
      checkpoint(2137),heart(2283));
    gap(1020,0,bridge(117,256,57),line(166,3,57),plank(585,273,153),coin(723,153));
    ground(1470,107,barrel(125),patrol(352),fence(629),shop(838),lamp(1002),line(1121,4));
    ground(2110,0,house(215),gun(594),wagon(872),roof(1228),ladder(1115,244),secret(1288,244),
      line(1378,5),barrel(1010),exit(1944));
  }

  // 10. The buzzards announce every bend. The upper branch above the first
  // powder depot is optional. Reach the roost by the stair of wooden ledges.
  {
    const [ground,gap]=stage('Poczta lotnicza',4,13,4);
    ground(1670,0,origin,rock(74),cactus(326),line(410,4),bird(779,313,126),fence(863),ammo(1022),
      plank(1120,283,117),chest(1243,117),tnt(1260,1.35),barrel(1512));
    gap(202);
    ground(1280,38,bug(274,71),rock(486),ladder(684,238),plank(597,333,238),secret(865,238),line(953,4));
    gap(1470,0,plank(135,197,135),coin(224,135),bridge(522,177,223,.66),line(565,2,223),
      lift(857,221,158,61,97),bridge(1219,151,82,.6));
    ground(1490,0,rock(147),checkpoint(311),shop(503),ammo(671),cactus(849),scout(1126,151),heart(1404));
    gap(182);
    ground(1860,70,rock(90),sign(241,'Kawałek dalej znajdziesz ślad wysoko nad składem.'),
      plank(401,214,129),line(448,3,129),plank(776,251,242),gem(861,242),
      plank(1150,265,341),secret(1328,341),barrel(679),tnt(929),patrol(1210,133),fence(1514),sticks(1693));
    gap(1390,0,bridge(145,232,118),line(201,3,118),plank(584,225,183),coin(710,183),
      lift(988,232,118,64,101,'x'));
    ground(1530,0,cactus(143),checkpoint(341),wagon(592),ammo(810),bird(1086,279),rock(1068),
      arc(1166),spikes(1258));
    ground(1290,0,house(224),shop(509),heart(681),line(821,3),tower(1078,241));
    ground(960,241,chest(328),lamp(477),gun(687),cactus(878));
    gap(1790,0,plank(154,212,172),coin(265,172),bridge(536,245,130,.65),
      lift(911,247,205,51,101),plank(1356,221,112),line(1385,3,112));
    ground(1490,79,barrel(129),ammo(279),checkpoint(466),rock(643),bug(861),plank(1073,271,132),secret(1212,132));
    gap(186);
    ground(1850,0,fence(152),scout(491,141),shop(858),heart(1022),wagon(1199),cactus(1413),line(1512,4));
    gap(1220,0,bridge(146,229,59,.62),chest(240,59),bridge(544,181,147,.67),
      bridge(883,188,196,.73),coin(969,196));
    ground(1190,162,cactus(101),bird(346,254,90),tnt(492,1.17),barrel(748),ammo(916),heart(1064));
    ground(1750,0,wagon(206),checkpoint(418),camp(612),loft(957,gem),patrol(1366),rock(1632));
    gap(234);
    ground(1450,52,line(151,4),spikes(662),plank(602,252,117),chest(740,117),
      bird(1068,241,132),sticks(1277));
    gap(1650,0,plank(117,227,132),coin(217,132),lift(537,268,170,66,98,'x'),
      bridge(1006,182,214,.73),line(1042,2,214),plank(1341,178,139),coin(1428,139));
    ground(1090,78,barrel(103),rock(277),checkpoint(442),shop(652),ammo(849),lamp(976));
    ground(1530,0,rock(132),bug(401),tower(764,216),chest(859,216),plank(1130,270,321),secret(1285,321),
      tnt(1208,1.34));
    gap(208);
    ground(1670,0,fence(143),ammo(284),scout(649,115),cactus(871),arc(969),spikes(1052),wagon(1381),heart(1568));
    ground(1470,0,line(149,4),rock(472),bird(645,282,123),camp(835),checkpoint(1180),ammo(1336));
    gap(1460,0,lift(170,304,49,53,103,'x'),bridge(636,245,147,.67),gem(740,147),
      plank(1080,225,88),line(1128,3,88));
    ground(1440,0,cactus(161),patrol(498),fence(690),wagon(876),lamp(598),exit(1286));
  }

  // 11. The lanterns mark the coach stops. There are two ways over the first
  // depot and a mandatory double ascent along the back of the last stockade.
  {
    const [ground,gap]=stage('Nocny dyliżans',5,14,4);
    ground(1810,0,origin,lamp(64),wagon(407),line(536,4),lamp(772),tower(955,235),
      gem(1026,235),scout(1219,133),barrel(1456),lamp(1662));
    gap(928,0,plank(109,269,74),lamp(151,74),line(217,3,74),lift(567,251,119,51,95));
    ground(1720,80,fence(161),brute(435,133),ammo(633),ladder(841,214),plank(778,282,214),
      chest(964,214),plank(1210,313,302),secret(1448,302),tnt(1260,1.4),lamp(1646));
    gap(175);
    ground(2040,0,wagon(194),lamp(353),checkpoint(496),shop(731),heart(922),
      sign(1089,'Latarnie wyznaczają kolejne postoje dyliżansu.'),arc(1203),spikes(1281),patrol(1673),ammo(1895));
    gap(1170,0,bridge(129,242,107),coin(237,107),plank(492,249,196),lamp(533,196),chest(677,196),
      bridge(879,188,135,.67));
    ground(1220,119,barrel(109),gun(410),line(611,4),fence(981),lamp(1116));
    ground(1790,0,roof(265),ladder(149,244),secret(316,244),roof(751),gun(757,78,244),
      ammo(522),wagon(1009),checkpoint(1244),lamp(1379),shop(1616));
    ground(1170,0,barrel(105),heart(215),bug(459),fence(721),tower(972,229));
    ground(1330,229,coin(315),lamp(483),scout(735,129),ammo(931),line(1091,3));
    gap(1620,0,bridge(144,210,171,.68),plank(493,289,104),chest(633,104),
      lift(929,251,68,58,102,'x'),plank(1316,215,112),lamp(1483,112));
    ground(1670,0,wagon(199),lamp(367),checkpoint(534),shop(802),heart(961),plank(1084,301,117),gem(1231,117),
      spikes(1184),rock(1521));
    gap(200);
    ground(2140,52,fence(131),brute(493),ammo(748),line(896,3),patrol(1305,193),barrel(1493),
      roof(1793),ladder(1692,244),chest(1874,244),lamp(2037));
    gap(1030,0,lift(194,310,116,69,117,'x'),plank(698,207,182),coin(782,182));
    ground(1190,131,barrel(144),gun(396),line(579,3),wagon(902),lamp(1076));
    ground(1560,0,checkpoint(267),shop(522),ammo(725),heart(887),lamp(1010),tower(1352,202));
    ground(1380,202,line(221,3),gun(552),barrel(732),sticks(928),tower(1181,192));
    ground(870,394,lamp(157),chest(324),line(460,4),lamp(764));
    gap(1880,0,plank(160,237,301),coin(277,301),bridge(594,247,213,.74),
      plank(1001,270,120),lamp(1051,120),coin(1188,120),lift(1459,266,48,62,81,'x'));
    ground(1550,0,wagon(170),shop(461),lamp(612),checkpoint(764),heart(894),ammo(1079),line(1196,4));
    gap(173);
    ground(1680,52,barrel(132),scout(491,149),fence(690),arc(815),spikes(900),loft(1091,secret));
    ground(1750,0,patrol(285),tower(583,201),chest(649,201),plank(905,248,300),secret(1084,300),
      tnt(1013,1.28),wagon(1342),checkpoint(1588));
    gap(1220,0,bridge(149,195,59,.71),plank(511,213,147),gem(613,147),bridge(899,184,68,.71));
    ground(1690,0,lamp(140),brute(474),fence(753),line(887,3),wagon(1113),lamp(858),exit(1530));
  }

  // 12. The town has closed off the road with timber barricades. Climb through
  // the customs sheds, descend to the loading bay and clear the last yard.
  {
    const [ground,gap]=stage('Blokada na trakcie',1,15,5);
    ground(1970,0,origin,cactus(62),wagon(384),line(508,4),scout(883,103),barrel(1037),
      roof(1328),ladder(1226,244),chest(1371,244),tnt(1555,1.3),fence(1813));
    gap(169);
    ground(1480,51,barrel(132),brute(447,131),ammo(694),arc(843),spikes(926),tower(1276,211));
    ground(1140,262,line(211,3),heart(432),gun(673),lamp(836),coin(1015));
    gap(1450,0,bridge(140,224,208,.72),line(181,3,208),plank(562,277,113),coin(688,113),
      lift(1030,276,66,73,125,'x'));
    ground(1730,0,fence(151),checkpoint(302),ammo(482),shop(771),wagon(1097),lamp(1266),line(1391,4));
    gap(197);
    ground(2100,0,rock(113),patrol(374,120),roof(729),ladder(631,244),coin(782,244),roof(1132),
      chest(1177,244),ladder(1033,244),fence(1398),gun(1593),barrel(1823),heart(1978));
    gap(1360,0,lift(192,318,80,54,93,'x'),bridge(652,214,177,.68),coin(764,177),
      plank(1024,209,225),line(1066,3,225));
    ground(1440,208,lamp(139),bug(394,144),ammo(634),barrel(788),brute(1051,144),rock(1317));
    ground(1870,0,wagon(177),checkpoint(434),shop(693),lamp(852),heart(1022),
      plank(1203,243,133),secret(1351,133),spikes(1297),cactus(1646));
    gap(220);
    ground(1650,65,house(218),scout(630,118),ammo(847),loft(960,gem),barrel(1531));
    gap(1050,0,plank(163,247,141),chest(266,141),lift(599,298,77,64,92,'x'));
    ground(1840,0,rock(135),checkpoint(327),fence(451),heart(618),gun(964),plank(1215,317,147),
      coin(1397,147),tnt(1389,1.28),barrel(1669));
    ground(1640,0,wagon(125),shop(436),ammo(663),sticks(829),patrol(1080),tower(1432,226));
    ground(1130,226,coin(323),lamp(475),gun(761),fence(961));
    gap(1755,0,bridge(125,245,149,.71),line(169,3,149),lift(506,245,112,71,91),
      plank(902,305,174),chest(1043,174),bridge(1406,186,101,.66),coin(1498,101));
    ground(2160,0,wagon(182),checkpoint(429),shop(684),ammo(881),roof(1197),ladder(1103,244),
      secret(1266,244),roof(1627),scout(1647,102,244),barrel(1435),heart(1925));
    gap(154);
    ground(1430,60,rock(166),bug(419),spikes(761),arc(671),gun(1153),fence(1319));
    ground(1910,0,checkpoint(215),barrel(333),shop(557),lamp(721),ammo(861),heart(990),
      roof(1298),ladder(1192,244),chest(1352,244),barrel(1520),line(1650,4));
    gap(1830,0,lift(169,304,62,68,107,'x'),bridge(671,234,147,.68),gem(777,147),
      plank(1047,243,223),line(1107,3,223),bridge(1475,175,124,.74));
    ground(1460,0,fence(146),patrol(419),ammo(632),wagon(889),heart(1106),line(1216,3));
    ground(1580,0,shop(190),barrel(347),ammo(469),sticks(589),checkpoint(769),
      sign(954,'Za bramą czeka herszt. Skorzystaj z podestów, gdy ruszy do szarży!'),
      ammo(1123),heart(1278),lamp(1437));
    ground(1850,0,fence(105),plank(213,268,129),ammo(282,129),heart(357),barrel(542),
      item('boss',902,0,{range:420,delay:1.9}),fence(1060),
      plank(1060,306,146),sticks(1142,146),ammo(1275,146),lamp(1176),exit(1688));
  }

  // 13. A prospecting party left a string of mineral samples on the ledges
  // above the river. Each double row of coins leads to a different overlook.
  {
    const [ground,gap]=stage('Ślad pirytu',4,16,0);
    ground(1800,0,origin,rock(74),wagon(421),sign(619,'Poszukiwacze złota oznaczyli drogę parami monet.'),
      plank(831,208,110),line(891,2,110),plank(1177,308,232),gem(1369,232),
      cactus(1106),bug(1341,138),ammo(1667));
    gap(208);
    ground(1520,54,rock(111),scout(485,140),barrel(711),tower(944,234),coin(1023,234),
      line(1220,2),line(1385,2));
    gap(1390,0,bridge(132,228,97,.79),coin(232,97),plank(547,216,185),
      line(627,2,185),lift(924,267,134,73,118,'x'));
    ground(1210,63,rock(130),checkpoint(277),shop(501),lamp(652),wagon(840),heart(1048));
    ground(2130,0,fence(167),brute(501,157),ammo(741),ladder(958,256),plank(897,219,256),
      line(982,2,256),plank(1258,243,302),secret(1383,302),rock(1169),tnt(1407),line(1628,2),
      plank(1752,253,120),chest(1877,120));
    gap(165);
    ground(1140,68,cactus(119),bird(417,283,117),barrel(537),arc(738),spikes(824),rock(1052));
    gap(1120,0,lift(148,264,120,56,112),plank(562,233,193),coin(662,193),bridge(920,124,111,.65));
    ground(1330,15,barrel(134),ammo(276),checkpoint(453),camp(647),shop(955),heart(1167));
    gap(171);
    ground(1690,0,rock(120),bug(323,94),line(545,2),ladder(812,213),plank(726,263,213),chest(918,213),
      plank(1159,230,317),secret(1285,317),patrol(1238),tower(1489,212));
    ground(1430,212,lamp(172),coin(344),fence(501),scout(747,94),ammo(911),line(1012,2),line(1218,2));
    gap(1920,0,bridge(156,239,142),line(239,2,142),plank(537,194,228),gem(631,228),
      lift(885,253,179,73,96),bridge(1306,171,89,.63),plank(1617,178,38),coin(1716,38));
    ground(1580,0,fence(117),checkpoint(278),shop(515),heart(687),ammo(794),wagon(989),
      lamp(1147),bug(1372,94));
    gap(232);
    ground(1670,0,rock(118),line(233,2),plank(395,282,136),coin(506,136),spikes(487),barrel(811),
      bird(944,312,96),tnt(1060,1.37),cactus(1325),line(1451,2));
    gap(1330,0,lift(166,311,67,66,100,'x'),bridge(657,241,165,.68),coin(777,165),plank(1052,173,227));
    ground(1180,200,lamp(109),gun(401),rock(637),ammo(777),chest(998));
    ground(1700,28,cactus(144),shop(418),heart(603),checkpoint(763),plank(977,232,122),
      line(1047,2,122),plank(1360,243,252),secret(1495,252),barrel(1303));
    gap(213);
    ground(1410,71,line(153,2),scout(541,172),wagon(857),ammo(1061),rock(1238));
    gap(1590,0,plank(112,205,139),coin(220,139),bridge(480,224,219,.64),line(545,2,219),
      lift(901,246,141,55,96,'x'),bridge(1322,163,58,.68));
    ground(1530,0,barrel(117),bug(409),fence(632),checkpoint(818),shop(1056),heart(1221),ammo(1353));
    ground(1670,0,rock(174),arc(278),spikes(354),plank(679,279,122),line(752,2,122),
      plank(1102,310,238),gem(1292,238),brute(1122,131),lamp(1508));
    gap(968,0,bridge(142,232,80,.72),chest(261,80),plank(593,254,144),line(701,2,144));
    ground(1600,79,rock(152),patrol(427,122),fence(671),wagon(907),lamp(1051),coin(1126),exit(1441));
  }

  // 14. Three underground galleries connected by double lifts and ladders.
  // Descending timber spans make a long staircase after the foreman's cabin.
  {
    const [ground,gap]=stage('Szyb pod zegarem',2,17,2);
    ground(1890,0,origin,lamp(74),barrel(320),line(411,4),lift(717,247,146,109,91),
      plank(1054,332,269),chest(1161,269),lamp(1340,269),brute(1132,139),rock(1445),
      ammo(1613),lamp(1782));
    gap(1480,0,bridge(132,231,69,.65),line(177,3,69),lift(503,256,136,68,106),
      bridge(895,199,177,.73),coin(985,177),plank(1226,166,139));
    ground(1440,106,barrel(133),bug(385,151),rock(633),checkpoint(852),lamp(991),shop(1232));
    ground(1810,0,ammo(154),heart(277),plank(430,221,124),coin(523,124),spikes(473),
      plank(830,267,230),secret(996,230),rock(741),scout(1290,149),tower(1601,211));
    ground(1320,211,coin(309),lamp(444),barrel(593),brute(791,110),tower(1113,195));
    ground(970,406,line(177,4),chest(569),rock(704),lamp(844));
    gap(1860,0,bridge(113,233,325,.74),coin(224,325),bridge(545,189,256,.71),
      line(581,3,256),lift(904,275,177,73,83,'x'),plank(1391,254,95),lamp(1450,95),coin(1587,95));
    ground(1580,0,rock(150),checkpoint(302),ammo(441),shop(679),lamp(832),
      heart(972),wagon(1217),barrel(1428));
    gap(176);
    ground(1610,72,lamp(114),patrol(438,112),lift(632,239,160,119,107),plank(983,329,292),
      secret(1174,292),spikes(1110),barrel(1398),sticks(1511));
    gap(1290,0,plank(127,247,172),chest(237,172),lift(524,216,122,56,112),
      bridge(937,192,87,.66),coin(1028,87));
    ground(1370,0,rock(110),checkpoint(289),shop(575),ammo(754),barrel(909),bug(1102,93),lamp(1275));
    ground(1980,0,line(122,3),tnt(385,1.33),tower(639,223),gem(721,223),
      plank(983,298,323),secret(1154,323),rock(962),scout(1369,128),heart(1595),ammo(1731),lamp(1867));
    gap(1470,0,bridge(124,233,109,.72),lift(486,266,141,62,93),plank(883,185,192),coin(969,192),
      lift(1200,169,114,49,108));
    ground(1230,45,barrel(111),brute(386,108),rock(582),checkpoint(729),heart(864),tower(1033,264));
    ground(1450,309,coin(339),lamp(494),shop(717),ammo(906),gun(1185,116),lamp(1355));
    gap(1740,0,bridge(148,189,251,.67),line(191,2,251),bridge(544,205,171,.68),
      coin(651,171),bridge(943,171,105,.72),bridge(1328,245,46,.65),gem(1438,46));
    ground(2010,0,rock(127),lamp(307),roof(628),ladder(541,244),secret(701,244),
      barrel(869),patrol(1086),arc(1223),spikes(1322),checkpoint(1590),ammo(1733),lamp(1897));
    gap(181);
    ground(1610,74,rock(124),scout(499,153),lamp(696),wagon(915),shop(1191),heart(1381),barrel(1507));
    gap(1090,0,lift(179,288,82,71,111,'x'),plank(663,247,139),coin(794,139));
    ground(1700,69,rock(142),checkpoint(295),ammo(425),barrel(539),loft(739,chest),
      bug(1129),tnt(1365,1.29),lamp(1547));
    ground(1380,0,barrel(119),brute(448,170),rock(693),line(881,4),lamp(1229));
    gap(1350,0,bridge(134,191,62,.64),coin(228,62),lift(499,225,129,51,106),
      plank(923,272,192),line(985,3,192));
    ground(1460,123,lamp(108),patrol(347),rock(555),chest(745),barrel(871),lamp(968),exit(1297));
  }
}
