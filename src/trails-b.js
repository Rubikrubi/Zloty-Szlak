// The last four stages of Zaginiona żyła and the first four railway stages.
// These are fixed placements. X is measured from the start of each individual
// land or gap segment. Heights are relative to that segment's surface.
export function trailsB(kit) {
  const {
    stage,item,origin,exit,plank,bridge,lift,ladder,spikes,line,arc,checkpoint,shop,
    sign,cactus,rock,fence,barrel,lamp,wagon,house,coin,gem,heart,secret,chest,ammo,
    sticks,tnt,patrol,gun,bug,bird,brute,roof,loft,tower,camp,scout
  }=kit;

  // 15. Two mine levels. The high galleries open into a staggered descent
  // on the outbound leg and a ladder out of the lower tunnel on the return.
  {
    const [ground,gap]=stage('Szyb Bursztynowy',2,18,2);
    ground(1820,0,origin,lamp(64),rock(303),line(379,4),lift(627,215,132,97,77),
      plank(952,310,259),chest(1094,259),lamp(1219,259),bug(1060,112),barrel(1310),
      sign(1485,'Bursztynowy szyb ma dwa piętra. Szukaj skarbów przy lampach.'),ammo(1655));
    gap(1080,0,plank(114,251,43),coin(247,43),bridge(548,185,121,.74),plank(878,117,185));
    ground(1400,194,line(115,4),lamp(361),patrol(651,155),rock(845),spikes(1021,76),arc(932),barrel(1280));
    gap(919,0,bridge(112,279,107),chest(335,107),bridge(577,192,48,.71),line(607,3,48));
    ground(1300,0,checkpoint(119),shop(331),heart(541),barrel(655),brute(906,104),lamp(1105),ammo(1219));
    ground(1610,0,rock(87),tower(289,271),secret(408,271),plank(749,237,157),gem(886,157),
      barrel(608),scout(1122,95),lamp(1340),line(1401,3));
    gap(1260,0,lift(159,264,75,47,63,'x'),bridge(598,197,135,.79),coin(693,135),
      plank(950,190,224),lamp(1090,224));
    ground(1010,235,lamp(89),bug(344,99),line(514,4),barrel(801),checkpoint(912));
    ground(1450,85,rock(116),heart(252),gun(566,88),camp(798),arc(1038),spikes(1121),ammo(1358));
    gap(174);
    ground(1690,0,plank(152,226,125),line(193,3,125),plank(474,222,247),secret(585,247),
      lamp(663,247),bug(597),barrel(851),shop(1137),sticks(1300),checkpoint(1481),lamp(1595));
    gap(1550,0,bridge(121,225,47,.79),gem(246,47),plank(509,202,136),line(546,3,136),
      lift(881,205,158,43,78),bridge(1239,187,94,.85),chest(1335,94));
    ground(1320,27,lamp(120),patrol(320,135),arc(503),spikes(574),rock(832),line(901,3),barrel(1192));
    ground(1550,0,ammo(102),lift(246,273,115,91,92),plank(649,289,233),lamp(695,233),
      secret(863,233),brute(815,127),heart(1030),tower(1354,241));
    ground(1275,241,rock(95),coin(215),barrel(362),scout(660,119),line(883,4),lamp(1185));
    gap(1140,0,plank(140,224,184),lamp(196,184),line(239,2,184),bridge(520,161,99,.74),
      bridge(846,179,35,.75),coin(941,35));
    ground(1410,0,lamp(82),checkpoint(201),shop(468),barrel(704),bug(920,81),rock(1077),ammo(1260));
    ground(1380,0,tnt(129,1.35),plank(365,270,152),chest(485,152),barrel(729),patrol(942,137),line(1107,4));
    gap(876,0,lift(188,220,53,70,100,'x'),plank(612,161,142),coin(688,142));
    ground(1750,122,lamp(112),rock(286),gun(507),fence(767),heart(953),checkpoint(1148),shop(1418),sticks(1623));
    gap(1310,0,bridge(121,235,93,.7),line(153,3,93),bridge(548,233,38,.68),chest(667,38),
      bridge(983,203,104,.68),line(1026,3,104));
    ground(1510,0,lamp(102),bug(298,112),plank(487,182,117),line(523,2,117),plank(819,271,242),
      gem(943,242),lamp(1050,242),brute(1060,127),rock(1290),ammo(1401));
    gap(182);
    ground(1400,41,checkpoint(116),barrel(272),heart(407),shop(654),lamp(850),tower(1202,231));
    ground(1000,272,line(91,4),rock(370),patrol(593,104),lamp(777),coin(876));
    gap(1370,0,bridge(117,205,216),lamp(242,216),lift(498,215,161,45,91,'x'),
      plank(915,266,77),chest(1047,77));
    ground(1650,0,lamp(84),barrel(269),brute(589,158),rock(834),arc(909),spikes(982),lamp(753),exit(1490));
  }

  // 16. The canyon walls rise in groups of narrow stone fingers. The middle
  // route runs on an elevated ridge above three separate scouting camps.
  {
    const [ground,gap]=stage('Kamienne organy',1,19,1);
    ground(1470,0,origin,cactus(74),fence(344),sign(483,'Wśród skalnych kolumn najłatwiej wypatrzyć drogę z góry.'),
      tower(717,217),gem(820,217),line(655,4),bug(1063,125),rock(1273),ammo(1385));
    gap(209);
    ground(789,74,rock(110),coin(245),patrol(530,113),cactus(692));
    gap(188);
    ground(958,145,line(127,4),scout(528,118),barrel(714),lamp(852));
    gap(209);
    ground(1060,230,fence(109),chest(322),rock(497),bug(762,132),line(834,3));
    gap(1320,0,plank(141,205,157),line(178,3,157),bridge(543,197,95,.7),
      plank(927,230,32),coin(1050,32));
    ground(1600,0,cactus(100),checkpoint(239),heart(411),shop(625),wagon(883),ammo(1086),bird(1304,264,103),fence(1429));
    ground(1280,0,spikes(171),arc(98),rock(431),plank(547,220,122),line(586,3,122),
      plank(886,248,258),secret(1022,258),gun(970,82),cactus(1184));
    gap(1020,0,lift(190,242,80,74,98,'x'),plank(639,224,163),chest(744,163));
    ground(1260,121,barrel(89),rock(311),bird(534,263,112),bug(603,141),line(859,4),lamp(1171));
    ground(1680,0,checkpoint(137),shop(412),heart(594),ammo(742),plank(937,285,150),coin(1077,150),
      patrol(1173,108),tower(1483,267));
    ground(1270,267,rock(90),cactus(234),line(357,4),brute(844,174),barrel(1119));
    gap(980,0,bridge(159,227,217,.72),coin(271,217),plank(604,210,139),line(637,3,139));
    ground(1220,136,checkpoint(94),fence(302),ammo(440),gun(729,99),arc(865),spikes(948),rock(1142));
    gap(219);
    ground(1580,0,shop(193),barrel(370),sticks(516),tower(764,247),secret(890,247),plank(1101,259,140),
      gem(1228,140),bug(986,141),cactus(1468));
    gap(1610,0,plank(102,228,49),line(150,3,49),bridge(537,182,145,.7),chest(618,145),
      bridge(921,200,234,.74),plank(1297,183,310),coin(1390,310));
    ground(905,308,lamp(98),line(175,4),scout(543,96),barrel(709),rock(818));
    ground(1375,157,checkpoint(155),heart(317),shop(569),fence(821),bird(1033,223,135),tnt(1081),ammo(1272));
    gap(188);
    ground(1020,0,rock(91),bug(352),plank(572,266,134),chest(702,134),cactus(911));
    gap(227);
    ground(880,68,barrel(136),gun(391),line(619,3),fence(782));
    gap(209);
    ground(1540,152,checkpoint(88),cactus(237),shop(469),ammo(692),rock(839),brute(1162,176),heart(1421));
    gap(1240,0,plank(130,236,126),lamp(171,126),coin(271,126),lift(541,201,88,68,122,'x'),
      bridge(935,193,35,.67),gem(1028,35));
    ground(1580,0,wagon(161),patrol(413,114),loft(649,secret),tnt(962),rock(1231),line(1312,4));
    ground(1320,0,ammo(95),checkpoint(235),shop(488),camp(766),tower(1125,250));
    ground(1080,250,barrel(126),bug(294,118),line(473,3),bird(662,221,104),tnt(745),lamp(992));
    gap(1450,0,bridge(140,222,173),chest(249,173),bridge(557,256,89,.71),line(613,3,89),
      lift(1037,223,46,74,95,'x'));
    ground(1640,0,cactus(107),fence(324),gun(625),arc(778),spikes(866),rock(1084),coin(1176),exit(1488));
  }

  // 17. Wind scours the gorge. Follow the first descending run of coins,
  // then choose between the dangerous floor and the old cliff-side lookout.
  {
    const [ground,gap]=stage('Czerwony pył',4,20,4);
    ground(1700,126,origin,rock(79),cactus(328),line(432,4),plank(684,309,118),coin(843,118),
      bird(864,289,122),barrel(1116),tnt(1290,1.3),fence(1506),ammo(1607));
    gap(1080,0,bridge(134,233,75,.71),line(177,3,75),plank(547,306,25),chest(766,25));
    ground(1190,0,cactus(133),bug(332,91),arc(489),spikes(572),line(820,3),rock(1070));
    gap(226);
    ground(1480,67,rock(117),tower(392,200),secret(492,200),bird(870,280,132),tnt(896,1.26),
      line(1048,3),checkpoint(1334));
    ground(1730,0,wagon(143),shop(452),ammo(606),sign(775,'Wysoko wśród skał znajdziesz dawny punkt obserwacyjny.'),
      plank(982,212,117),line(1024,3,117),plank(1320,267,255),chest(1445,255),scout(1512,141));
    gap(1450,0,lift(180,237,50,73,109,'x'),bridge(586,199,112,.67),gem(696,112),
      plank(1001,254,199),line(1042,3,199));
    ground(885,197,cactus(128),heart(260),patrol(512,114),fence(737));
    gap(224);
    ground(1200,63,coin(318),rock(449),bug(693,116),barrel(880),checkpoint(1067));
    ground(1180,0,shop(190),heart(397),ammo(557),bird(772,274,116),tnt(804,1.14),cactus(1071));
    gap(1850,0,plank(141,167,84),coin(220,84),bridge(483,207,166,.7),line(528,3,166),
      bridge(878,170,237,.68),coin(957,237),plank(1223,157,148),lift(1539,165,73,46,89,'x'));
    ground(1520,0,rock(143),gun(420,109),line(583,4),tnt(972),wagon(1198),ammo(1361));
    gap(176);
    ground(1500,32,fence(159),checkpoint(327),shop(549),heart(731),tower(982,237),gem(1077,237),
      plank(1240,210,346),secret(1358,346),bug(1290,112));
    ground(1390,0,rock(113),patrol(301),arc(473),spikes(565,93),bird(899,256,140),tnt(1011),cactus(1244));
    gap(890,0,bridge(169,240,83,.68),chest(284,83),bridge(577,178,42,.61),line(606,3,42));
    ground(1580,0,ammo(167),cactus(353),brute(650),plank(850,330,131),coin(989,131),fence(1112),line(1304,4));
    gap(245);
    ground(1450,68,checkpoint(145),rock(338),shop(598),sticks(818),scout(1072,116),lamp(1312));
    gap(1480,0,plank(125,245,114),line(177,3,114),lift(567,195,114,52,84,'x'),
      bridge(998,257,39,.63),gem(1143,39));
    ground(1580,0,cactus(124),tnt(344),loft(530,secret),patrol(867,125),ammo(1230),rock(1383));
    ground(1350,0,fence(121),bug(333,113),line(510,4),bird(879,266,141),barrel(1050),checkpoint(1196));
    gap(216);
    ground(1330,76,heart(155),shop(410),rock(651),gun(864),sticks(1076),fence(1216));
    gap(1040,0,plank(140,193,118),coin(230,118),bridge(510,296,197,.7),chest(665,197));
    ground(1310,166,lamp(71),bird(297,221,111),tnt(416),barrel(572),arc(745),spikes(834),ammo(1033),rock(1187));
    ground(1270,0,camp(228),checkpoint(580),shop(803),heart(1016),sticks(1128));
    gap(1620,0,lift(171,247,74,60,114,'x'),plank(597,234,147),coin(703,147),
      bridge(1003,182,98,.62),bridge(1351,157,24,.66),coin(1428,24));
    ground(1490,0,cactus(144),line(284,4),scout(658,112),tnt(858,1.12),fence(546),exit(1319));
  }

  // 18. The bullion vault is guarded on two separate balconies. Four lamps
  // guide the player down to the last supply counter outside the great hall.
  {
    const [ground,gap]=stage('Skarbiec pod górą',5,21,5);
    ground(1890,0,origin,barrel(67),camp(348),plank(523,337,223),ladder(641,223),lamp(589,223),
      coin(777,223),plank(1044,370,224),gun(1265,102,224),line(724,4),brute(1130,162),
      sign(1495,'Tu ukryto złoto z całej kopalni. Za ostatnią bramą czeka herszt.'),ammo(1686),lamp(1792));
    gap(1050,0,bridge(113,225,59,.76),coin(239,59),lift(506,222,115,41,93,'x'),plank(861,107,166));
    ground(1310,167,fence(96),scout(366,97),line(572,4),rock(861),bug(1052,81),lamp(1197));
    gap(195);
    ground(1570,0,barrel(158),checkpoint(331),shop(568),heart(769),ammo(912),tower(1170,256),
      chest(1265,256),lamp(1414));
    ground(1460,0,arc(117),spikes(195),scout(581,138),plank(811,211,137),line(854,3,137),
      plank(1131,272,264),secret(1277,264),rock(1021),sticks(1357));
    gap(1510,0,lift(158,225,77,47,83),plank(566,185,137),gem(647,137),
      plank(934,168,230),line(964,3,230),bridge(1260,158,148,.73));
    ground(1440,82,lamp(84),bug(320),plank(488,229,125),chest(613,125),
      brute(872,169),fence(1101),checkpoint(1298));
    ground(1380,0,shop(149),barrel(310),ammo(494),rock(657),gun(874,84),tower(1175,244));
    ground(1300,244,lamp(118),line(234,4),patrol(583,148),arc(781),spikes(855),coin(1132));
    gap(1700,0,bridge(142,207,176,.69),line(185,3,176),bridge(537,200,112,.7),chest(667,112),
      bridge(941,224,45,.69),plank(1367,196,126),coin(1471,126));
    ground(1490,58,lamp(100),checkpoint(236),ammo(365),shop(654),heart(862),patrol(1110,133),barrel(1339));
    ground(1480,0,rock(101),lift(279,247,151,117,129),plank(653,339,290),lamp(700,290),
      secret(901,290),brute(844,174),tnt(1086),line(1203,4));
    gap(222);
    ground(1210,59,barrel(112),bug(341),arc(571),spikes(638),ammo(927),lamp(1120));
    gap(1200,0,lift(188,241,65,68,115,'x'),bridge(615,165,122,.67),coin(689,122),plank(946,143,212));
    ground(1230,211,fence(113),gun(363),line(568,4),scout(885,134),lamp(1144));
    ground(1740,0,checkpoint(274),shop(539),ammo(729),heart(866),plank(1020,255,124),
      gem(1131,124),plank(1394,222,245),chest(1514,245),bug(1453,123));
    gap(197);
    ground(1300,30,lamp(97),patrol(416),tnt(619),barrel(805),tower(1089,251));
    ground(990,281,line(128,3),rock(358),brute(565,138),lamp(742),coin(884));
    gap(1650,0,plank(101,192,218),lamp(225,218),bridge(497,203,150,.7),lamp(643,150),
      bridge(874,184,80,.72),lamp(950,80),plank(1251,249,26),lamp(1299,26),chest(1414,26));
    ground(1440,0,checkpoint(126),fence(263),shop(512),ammo(713),heart(852),rock(965),gun(1227));
    gap(1090,0,lift(170,245,65,61,97,'x'),bridge(626,265,87,.66),gem(751,87));
    ground(1580,0,barrel(121),brute(354,98),spikes(632),arc(534),line(887,3),loft(984,secret),lamp(1511));
    ground(1570,0,shop(180),ammo(369),sticks(526),ammo(716),camp(894),checkpoint(1180),
      sign(1390,'Gdy herszt ruszy do szarży, przeskocz nad nim na drugi balkon.'));
    ground(1850,0,lamp(82),plank(184,282,133),heart(306,133),heart(501),barrel(587),
      item('boss',953,0,{range:420,delay:1.9}),fence(990),
      plank(1151,242,133),ammo(1234,133),lamp(1352,133),exit(1706));
  }

  // 19. The departure hall and freight yards have a continuous optional roof
  // route. Outside town the same platforms become a hillside funicular.
  {
    const [ground,gap]=stage('Dworzec na wzgórzu',3,9,3);
    ground(2080,0,origin,barrel(57),wagon(383),roof(726),ladder(624,244),line(675,3,244),
      roof(1189),gem(1222,244),line(827,4),sign(1252,'Z dachów dworca łatwiej dotrzesz do przechowalni bagażu.'),
      patrol(1483,136),roof(1671),secret(1753,244),lamp(1804),ammo(1949));
    ground(1580,0,shop(179),fence(394),gun(654),arc(812),spikes(891),barrel(1104),tower(1380,226));
    ground(1350,226,line(123,4),lamp(411),scout(663,128),wagon(914),chest(1127),fence(1230));
    gap(1080,0,plank(134,274,128),coin(324,128),lift(630,243,79,63,101,'x'));
    ground(1240,0,checkpoint(131),shop(362),heart(541),ammo(668),wagon(867),sticks(1042),lamp(1155));
    gap(1130,0,plank(105,244,77),line(157,3,77),bridge(531,230,145,.76),coin(643,145),
      plank(931,116,209));
    ground(1490,207,lamp(108),gun(391),wagon(707),line(805,4),brute(1150,144),fence(1371));
    gap(190);
    ground(1680,0,rock(98),checkpoint(283),ammo(447),plank(635,202,123),line(681,3,123),
      roof(1134),chest(1194,244),patrol(1085,156),lamp(1351),shop(1525));
    ground(1760,0,fence(118),wagon(349),barrel(527),scout(781,126),roof(1162),ladder(1074,244),
      lamp(1261,244),roof(1569),secret(1612,244),line(1437,4));
    gap(976,0,lift(201,254,64,78,109,'x'),bridge(636,184,148,.73),coin(723,148));
    ground(1260,136,checkpoint(125),heart(310),shop(538),lamp(723),bug(894,97),ammo(1092));
    gap(227);
    ground(1610,0,barrel(145),lift(320,246,154,110,85),plank(664,278,289),gem(751,289),
      lamp(881,289),gun(804,114),wagon(1061),arc(1262),spikes(1346));
    ground(1340,0,sticks(95),fence(281),patrol(530,153),line(739,4),tower(1139,248));
    ground(1270,248,lamp(118),line(256,4),chest(592),gun(882),barrel(1034),checkpoint(1162));
    gap(1640,0,plank(145,311,215),line(181,4,215),bridge(641,201,133,.77),coin(784,133),
      bridge(1011,171,61,.66),lift(1375,146,69,55,93,'x'));
    ground(1540,12,shop(219),heart(451),ammo(614),camp(829),brute(1229,163),lamp(1440));
    ground(2080,0,roof(232),ladder(131,244),secret(289,244),roof(703),line(629,4,244),roof(1161),
      gun(1199,83,244),tower(1513,244),coin(1607,244),wagon(593),tnt(930),barrel(1425),patrol(1774),lamp(1922));
    gap(187);
    ground(1250,83,checkpoint(103),rock(236),shop(442),ammo(624),scout(948,94),lamp(1144));
    gap(1320,0,bridge(148,221,49,.68),chest(263,49),plank(582,200,129),line(613,3,129),
      bridge(969,201,207,.7),gem(1084,207));
    ground(1240,199,barrel(149),line(244,4),gun(633),wagon(901),heart(1094));
    ground(1710,0,rock(157),ammo(326),fence(502),bug(688),plank(903,267,143),chest(1033,143),
      plank(1324,250,265),secret(1438,265),barrel(1490));
    gap(220);
    ground(1410,41,checkpoint(124),lamp(284),shop(513),sticks(722),tower(989,220),line(1012,3,220),fence(1256));
    ground(1590,261,lamp(92),wagon(273),patrol(516),arc(684,210),spikes(795),line(937,4),barrel(407),exit(1435));
  }

  // 20. The broken railway viaduct. Each of the seven surviving piers has
  // its own footing, a lamp and a different ascent or escape to the next span.
  {
    const [ground,gap]=stage('Most Siedmiu Filarów',3,10,1);
    ground(1600,0,origin,fence(80),wagon(379),line(501,4),barrel(776),tower(922,239),coin(985,239),
      bird(1275,269,138),sign(1390,'Siedem latarni, siedem filarów. Wytrzymaj do drugiego brzegu!'),ammo(1510));
    gap(1340,0,plank(120,215,41),line(162,3,41),bridge(525,238,115,.76),chest(662,115),
      lift(977,217,129,53,92,'x'));
    ground(1210,133,lamp(119),rock(269),scout(505,136),line(691,4),barrel(1021),checkpoint(1131));
    gap(1710,0,bridge(183,167,197,.72),coin(274,197),bridge(548,185,267,.7),line(591,2,267),
      plank(909,216,195),coin(1045,195),plank(1304,227,96),fence(1410,96));
    ground(1490,85,lamp(106),shop(283),ammo(484),heart(609),gun(848,132),line(1033,5),rock(1398));
    gap(1470,0,lift(171,209,59,58,112,'x'),plank(573,270,152),chest(693,152),
      bridge(1043,258,212,.73),gem(1164,212));
    ground(1390,225,lamp(101),barrel(255),bug(443,93),arc(648),spikes(734),heart(914),checkpoint(1138),lamp(1268));
    gap(1970,0,bridge(133,215,163,.67),coin(279,163),plank(549,200,76),line(579,3,76),
      lift(947,203,65,58,115,'x'),bridge(1334,165,148,.66),plank(1659,191,65),chest(1771,65));
    ground(1600,0,lamp(151),wagon(365),shop(694),ammo(933),tower(1197,217),secret(1308,217),sticks(1491));
    gap(228);
    ground(1770,36,rock(107),plank(263,270,120),gem(419,120),plank(662,258,224),secret(826,224),
      brute(816,161),cactus(1112),line(1238,4),checkpoint(1576));
    gap(235);
    ground(1510,0,fence(153),gun(463,97),barrel(699),bird(870,241,125),tnt(986),heart(1220),ammo(1361));
    ground(1790,0,shop(203),wagon(429),camp(712),tower(1013,247),plank(1353,260,307),chest(1469,307),
      scout(1448,95),lamp(1686));
    gap(1630,0,plank(117,238,74),line(152,3,74),bridge(541,170,151,.62),coin(629,151),
      bridge(881,199,207,.62),lift(1280,199,214,56,111,'x'));
    ground(1210,222,lamp(98),checkpoint(251),ammo(429),barrel(603),patrol(804,162),coin(1083));
    gap(1950,0,lift(156,223,195,46,99,'x'),plank(582,219,144),line(609,3,144),
      bridge(976,163,74,.68),coin(1093,74),bridge(1312,169,149,.64),plank(1644,169,101));
    ground(1570,105,lamp(111),shop(359),heart(552),wagon(777),ammo(931),brute(1181,145),fence(1444));
    gap(1840,0,bridge(116,213,154,.69),chest(232,154),lift(510,201,151,53,123,'x'),
      plank(911,192,218),coin(1007,218),bridge(1274,148,133,.65),plank(1577,135,56));
    ground(1490,0,lamp(112),rock(305),checkpoint(502),barrel(677),scout(902,107),cactus(1227),line(1290,3));
    gap(1530,0,lift(172,287,53,56,132,'x'),plank(631,229,146),gem(749,146),
      bridge(1069,260,97,.71),chest(1202,97));
    ground(1440,60,wagon(171),shop(393),heart(560),ammo(694),rock(870),gun(1075),lamp(1257));
    ground(1570,0,fence(167),bug(407,138),loft(643,secret),tnt(1043),cactus(1283),checkpoint(1443));
    gap(245);
    ground(1650,0,rock(124),bird(408,236),wagon(692),camp(919),coin(1148),exit(1470));
  }

  // 21. The night shift has left lit lamps on loading docks and canopies.
  // Descend from the warehouse roof, then ascend a long pair of ladders.
  {
    const [ground,gap]=stage('Nocny rozładunek',5,22,3);
    ground(1520,243,origin,barrel(58),lamp(312),line(413,4),wagon(785),scout(1054,111),
      lamp(1261),chest(1386));
    gap(1080,0,plank(134,240,172),coin(308,172),bridge(581,299,84,.72),line(616,4,84));
    ground(1830,0,lamp(110),roof(413),ladder(292,244),secret(476,244),roof(877),gun(914,72,244),
      barrel(642),patrol(1086),plank(1254,292,130),coin(1388,130),fence(1610),ammo(1717));
    ground(1290,0,checkpoint(137),wagon(365),shop(653),heart(842),ammo(995),lamp(1171));
    gap(1480,0,lift(194,266,72,69,101,'x'),bridge(634,192,132,.72),coin(729,132),
      lift(1018,269,68,61,97,'x'));
    ground(1670,0,barrel(101),plank(192,257,141),line(223,4,141),roof(783),chest(768,244),
      brute(713,157),wagon(1036),arc(1211),spikes(1296),lamp(1566));
    gap(207);
    ground(1400,80,fence(98),scout(396,84),tnt(622),ammo(752),checkpoint(956),shop(1214));
    ground(1840,0,heart(155),roof(491),ladder(371,244),lamp(586,244),plank(815,243,290),
      secret(908,290),roof(1361),ladder(1275,244),gem(1410,244),patrol(1053,168),barrel(1609),lamp(1727));
    gap(980,0,bridge(149,248,53,.69),chest(293,53),bridge(585,208,129,.72),coin(703,129));
    ground(1450,113,barrel(96),brute(314,129),wagon(611),line(792,5),gun(1257,95),lamp(1390));
    gap(187);
    ground(1540,0,lamp(129),checkpoint(281),shop(497),ammo(701),sign(838,'Zajrzyj pod daszki magazynów. Ktoś zostawił tam kosztowności.'),
      fence(1081),tower(1342,194));
    ground(1190,194,barrel(142),line(209,4),patrol(572,144),tower(981,192));
    ground(1020,386,lamp(130),chest(343),barrel(521),gun(777,91),fence(908));
    gap(1770,0,plank(127,235,307),line(162,3,307),plank(554,199,225),coin(675,225),
      bridge(938,240,135,.68),chest(1094,135),lift(1382,211,79,51,121,'x'));
    ground(1440,0,heart(157),wagon(390),shop(684),ammo(879),checkpoint(1067),lamp(1242),barrel(1350));
    gap(241);
    ground(1670,38,bug(262),tnt(448),roof(792),ladder(704,244),coin(847,244),
      roof(1260),secret(1314,244),brute(1112,153),lamp(1475),sticks(1592));
    ground(1330,0,camp(128),arc(390),spikes(477),scout(803,101),line(970,4),ammo(1236));
    gap(1180,0,lift(192,244,77,73,125,'x'),bridge(625,196,162,.7),coin(724,162),plank(991,115,223));
    ground(1290,223,checkpoint(105),shop(361),lamp(595),heart(723),gun(1013,111),fence(1204));
    gap(176);
    ground(1720,0,wagon(218),patrol(517),plank(736,189,129),gem(832,129),
      plank(1062,272,236),secret(1188,236),lamp(1283,236),barrel(1412),checkpoint(1590));
    ground(1370,0,shop(167),ammo(360),fence(577),tnt(851,1.27),bug(1068,102),lamp(1242));
    gap(1260,0,bridge(111,215,75,.72),line(155,3,75),plank(538,229,140),chest(643,140),
      bridge(927,184,80,.71),coin(1017,80));
    ground(1700,0,barrel(126),brute(432,117),arc(605),spikes(702),wagon(927),camp(1072),exit(1548));
  }

  // 22. At the old junction the orange track drops into short cuts while
  // a string of signal towers and cargo platforms crosses over it.
  {
    const [ground,gap]=stage('Złota zwrotnica',3,23,4);
    ground(1910,0,origin,barrel(71),fence(328),plank(420,298,128),line(469,4,128),
      plank(884,249,242),secret(1009,242),lamp(1095,242),wagon(636),scout(1124,137),
      sign(1331,'Na rozjeździe wybierz górną drogę po skarb albo dolną po zapasy.'),ammo(1498),sticks(1644),rock(1805));
    gap(1360,0,lift(167,212,59,45,95,'x'),plank(584,225,129),coin(684,129),bridge(1008,205,223,.68));
    ground(1250,220,lamp(91),bug(376,125),line(556,4),barrel(858),bird(967,225,121),fence(1163));
    gap(222);
    ground(1650,0,wagon(303),checkpoint(529),shop(805),heart(984),plank(1112,397,133),
      chest(1298,133),barrel(1340),ammo(1534));
    gap(197);
    ground(1780,47,tower(204,214),gem(316,214),plank(556,223,314),secret(668,314),
      gun(664),barrel(849),tnt(1037),rock(1165),bird(1405,231,141),line(1432,4));
    gap(1700,0,bridge(129,185,80,.75),coin(225,80),plank(494,195,174),line(538,3,174),
      bridge(849,206,273,.65),chest(952,273),plank(1242,274,207),lamp(1390,207));
    ground(1200,152,checkpoint(136),shop(411),ammo(608),patrol(873,147),barrel(1101));
    ground(1480,0,rock(139),arc(317),spikes(388),brute(755,122),fence(962),line(1069,4),heart(1354));
    gap(880,0,plank(133,190,69),chest(227,69),lift(505,211,77,56,94,'x'));
    ground(1810,0,cactus(108),gun(353,83),wagon(613),line(795,4),tower(1139,220),secret(1231,220),
      plank(1496,207,301),gem(1591,301),bug(1409,149),barrel(1650));
    ground(1430,0,lamp(137),checkpoint(316),ammo(449),shop(684),heart(914),tower(1222,218));
    ground(1290,218,rock(88),scout(375,117),line(554,4),spikes(954),arc(865),fence(1161));
    gap(1600,0,bridge(103,262,132,.67),coin(308,132),bridge(534,189,205,.7),
      plank(891,215,114),chest(1033,114),lift(1290,174,49,47,105,'x'));
    ground(1220,0,barrel(110),patrol(341,116),tnt(521),rock(672),bird(915,238,133),checkpoint(1088));
    gap(170);
    ground(1510,0,shop(220),lamp(415),ammo(596),plank(739,206,125),coin(827,125),
      roof(1220),chest(1251,244),brute(1232,164),sticks(1419));
    gap(950,0,bridge(142,214,44,.68),coin(248,44),bridge(547,263,119,.7),line(612,3,119));
    ground(1480,95,wagon(152),gun(448,75),arc(635),spikes(719),rock(978),tower(1276,211));
    ground(1200,306,checkpoint(98),fence(264),shop(461),barrel(651),heart(784),ammo(918),lamp(1082));
    gap(1960,0,plank(125,194,237),line(163,3,237),bridge(498,238,145,.7),gem(689,145),
      lift(931,170,155,42,100,'x'),plank(1294,168,75),chest(1397,75),bridge(1626,193,113,.65));
    ground(1320,0,barrel(119),bug(337),tnt(630),line(787,4),patrol(1103,112),cactus(1227));
    gap(232);
    ground(1690,28,camp(108),checkpoint(377),ammo(521),shop(734),heart(903),
      tower(1096,244),secret(1195,244),bird(1499,273,106),tnt(1519));
    ground(1380,0,barrel(126),scout(412,124),arc(662),spikes(739),sticks(959),fence(1152));
    gap(1430,0,plank(139,191,70),coin(227,70),lift(538,202,122,53,87,'x'),
      bridge(937,284,64,.66),chest(1124,64));
    ground(1580,0,rock(103),brute(419,117),wagon(713),line(849,5),fence(540),exit(1420));
  }
}
