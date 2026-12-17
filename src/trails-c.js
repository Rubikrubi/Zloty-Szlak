// Last two stops on the rail line, then a five-landscape trek back to the fort.
// Each line lays out a specific ledge, plateau, station or section of trestle.
export function trailsC(kit) {
  const {stage,item,origin,exit,plank,bridge,lift,ladder,spikes,line,arc,checkpoint,shop,
    sign,cactus,rock,fence,barrel,lamp,wagon,house,coin,gem,heart,secret,chest,ammo,sticks,
    tnt,patrol,gun,bug,bird,brute,roof,loft,tower,camp,scout}=kit;

  // 23. The eastbound line is out. The maintenance path climbs above the train.
  {
    const [ground,gap]=stage('Nad przepaścią',3,24,4);
    ground(1720,0,origin,barrel(64),wagon(362),line(513,4),tower(759,215),chest(840,215),
      sign(1085,'Za wozami kończy się tor. Dalej prowadzą belki mostu.'),scout(1372),fence(1601));
    gap(1390,0,plank(105,245,80),line(159,3,80),bridge(534,229,148,.75),coin(643,148),
      lift(925,282,80,54,102,'x'),lamp(188,80));
    ground(1310,55,fence(85),patrol(391),wagon(635),arc(803,310),spikes(906,105),ammo(1190));
    ground(1430,0,barrel(72),checkpoint(221),shop(478),wagon(765),wagon(979),line(1128,4));
    gap(240);
    ground(1760,68,lamp(80),plank(176,272,131),gem(344,131),plank(600,288,252),secret(744,252),
      lamp(972),gun(1200),tower(1560,208));
    ground(1150,276,wagon(160),barrel(327),bug(512),line(695,4),lamp(1045));
    gap(1750,0,plank(110,301,223),line(162,4,223),bridge(558,237,157,.68),chest(679,157),
      plank(972,240,94),lamp(1051,94),bridge(1390,203,51,.74),coin(1490,51));
    ground(1380,0,fence(116),heart(249),checkpoint(429),shop(692),sticks(890),camp(1101));
    ground(1570,0,wagon(160),brute(422),plank(687,271,137),line(750,3,137),plank(1130,245,259),
      chest(1265,259),ladder(1180,259),barrel(1020),lamp(1460));
    gap(840,0,lift(148,269,64,48,92),line(197,4,133),plank(568,170,155),coin(652,155));
    ground(1160,93,barrel(98),gun(344),tnt(568,1.3),fence(820),ammo(1012));
    gap(182);
    ground(1630,0,checkpoint(137),wagon(345),wagon(555),shop(865),plank(1110,336,148),secret(1290,148),
      sign(1168,'Trzy czerwone przęsła. Kiedy ruszysz, nie zwalniaj.'),lamp(1512));
    gap(1830,0,bridge(112,301,56,.85),line(173,3,56),bridge(624,204,138,.72),gem(725,138),
      bridge(1015,232,210,.68),line(1065,3,210),plank(1442,229,115),chest(1551,115));
    ground(1070,15,fence(108),bird(363,252,116),tnt(513),bug(734),lamp(957));
    ground(1920,0,camp(119),checkpoint(407),heart(562),ammo(704),roof(979),ladder(861,244),coin(1030,244),
      roof(1416),gun(1426,72,244),barrel(1192),wagon(1741));
    gap(208);
    ground(1380,36,wagon(130),scout(418,126),fence(690),chest(833),arc(982),spikes(1050),lamp(1280));
    gap(1120,0,plank(144,302,128),coin(277,128),lift(655,300,92,81,120,'x'),line(720,3,94));
    ground(1530,0,checkpoint(180),shop(443),sticks(675),loft(829,secret),barrel(921),fence(1409));
    ground(1480,0,ammo(80),gun(352),wagon(687),plank(566,246,150),chest(715,150),
      wagon(940),tower(1280,235));
    ground(1300,235,lamp(82),line(226,5),patrol(781),fence(1060),heart(1203));
    gap(1490,0,bridge(121,264,165,.85),coin(310,165),plank(571,255,86),barrel(702,86),
      lift(1004,295,58,65,112,'x'),line(1079,3,76));
    ground(1310,0,checkpoint(135),camp(305),shop(672),ammo(836),brute(1128,98));
    gap(238);
    ground(1870,0,wagon(156),wagon(382),plank(98,422,146),gem(364,146),ladder(552,227),
      plank(487,363,227),secret(760,227),fence(934),line(1040,6),lamp(820),exit(1660));
  }


  // 24. A depot with three station roofs, a night shift in the freight yard and the toll house.
  {
    const [ground,gap]=stage('Nocny peron',5,25,3);
    ground(2110,0,origin,lamp(80),roof(491),ladder(362,244),secret(542,244),wagon(801),line(677,4),
      roof(1125),scout(1148,81,244),barrel(1340),roof(1591),chest(1695,244),ladder(1482,244),ammo(1901),lamp(2030));
    gap(184);
    ground(1380,43,camp(117),bug(501),tnt(733),patrol(1014,118),line(1132,4));
    gap(1060,0,lift(148,274,82,62,88,'x'),line(211,3,118),plank(631,303,167),coin(821,167));
    ground(1510,90,checkpoint(138),lamp(252),shop(494),wagon(848),brute(1155),fence(1371));
    gap(232);
    ground(1860,0,wagon(161),wagon(412),wagon(662),plank(66,219,140),plank(312,201,146),plank(565,190,154),
      gem(417,146),line(598,3,154),gun(934),tnt(1165),barrel(1316),tower(1660,239));
    ground(1200,239,checkpoint(110),heart(267),lamp(396),line(473,5),gun(918),barrel(1084));
    gap(1480,0,bridge(112,250,151,.72),line(173,3,151),plank(517,243,235),coin(635,235),
      lift(945,274,137,68,130,'x'),lamp(569,235));
    ground(1200,78,barrel(96),gun(422),plank(722,296,145),secret(919,145),fence(823),lamp(1116));
    ground(1620,0,shop(167),ammo(354),checkpoint(523),sticks(681),sign(862,'Wypatruj latarni. Pod nimi są bezpieczne deski.'),wagon(1111),lamp(1468));
    gap(1820,0,plank(122,238,65),lamp(178,65),line(233,2,65),bridge(551,240,133,.78),coin(676,133),
      bridge(974,268,217,.71),plank(1410,246,112),lamp(1496,112),chest(1577,112));
    ground(1260,0,fence(98),brute(375),arc(605,257),spikes(681),gun(1010),ammo(1165));
    gap(180);
    ground(1950,67,checkpoint(195),roof(491),ladder(390,244),gem(558,244),wagon(851),shop(1114),
      barrel(1256),loft(1340,secret));
    ground(1410,0,heart(138),lamp(228),scout(447),wagon(720),tnt(894),plank(1084,250,135),chest(1170,135));
    gap(1030,0,lift(143,244,64,61,88),line(193,3,124),lift(622,262,74,55,106,'x'),line(675,3,88));
    ground(1790,0,camp(132),ammo(405),gun(697),arc(862),spikes(939),bird(1309,270),tower(1590,230));
    ground(1250,230,checkpoint(110),shop(378),line(529,5),fence(885),lamp(1102));
    gap(925,0,bridge(134,228,175,.75),gem(304,175),plank(578,199,93),line(632,2,93));
    ground(1450,33,wagon(160),patrol(466),tnt(668),wagon(903),brute(1214,109),barrel(1372));
    ground(1620,0,checkpoint(107),ammo(296),shop(523),heart(720),roof(1119),ladder(1015,244),secret(1187,244),lamp(1460));
    gap(208);
    ground(1530,48,lamp(75),barrel(211),scout(465,117),fence(681),arc(820,252),spikes(906),gun(1250),ammo(1432));
    gap(1330,0,bridge(151,252,116,.64),line(210,3,116),lift(594,235,75,47,83),plank(993,221,142),chest(1107,142));
    ground(1440,0,shop(186),sticks(385),ammo(501),line(601,4),checkpoint(930),lamp(1060),
      sign(1241,'Herszt zajął rogatki! Zaraz za nimi kończy się tor.'));
    ground(1810,0,wagon(159),plank(95,265,154),heart(236,154),heart(375),barrel(485),item('boss',857,0,{range:420,delay:1.9}),
      lamp(980),plank(1045,292,146),ammo(1171,146),fence(1126),exit(1657));
  }


  // 25. Rolling prairie. A long run between ranches, short broken banks and a high pasture.
  {
    const [ground,gap]=stage('Śladami bizonów',0,26,0);
    ground(1820,0,origin,fence(78),cactus(361),line(438,4),wagon(799),plank(691,250,146),gem(824,146),
      sign(1076,'Ślady na prerii prowadzą aż do starego młyna.'),patrol(1410),rock(1664));
    ground(890,62,fence(112),bug(338),line(455,4),barrel(792));
    ground(1130,136,rock(116),bird(425,254),tnt(487),fence(678),heart(855),cactus(998));
    gap(205);
    ground(1470,72,ammo(154),scout(475,158),rock(706),loft(826,secret),cactus(1391));
    gap(233);
    ground(1860,0,wagon(139),shop(459),checkpoint(713),fence(950),arc(1073,287),spikes(1158,112),
      cactus(1477),line(1590,4));
    gap(960,0,plank(136,234,86),coin(268,86),bridge(572,251,154,.74),line(626,3,154));
    ground(1080,99,barrel(97),bug(313),rock(470),patrol(732),ammo(967));
    gap(183);
    ground(620,20,cactus(102),coin(302),fence(491));
    gap(164);
    ground(780,92,rock(88),line(188,3),gun(530,106),cactus(697));
    gap(196);
    ground(1710,0,checkpoint(233),fence(363),roof(647),ladder(520,244),chest(695,244),shop(1018),
      wagon(1382),heart(1541));
    ground(1770,0,ammo(89),bug(329),arc(510),spikes(586),cactus(824),tower(1050,233),secret(1110,233),
      brute(1470,131),rock(1638));
    gap(1020,0,lift(164,262,87,46,99,'x'),line(222,3,90),plank(626,268,163),coin(758,163));
    ground(1140,66,fence(99),wagon(341),patrol(632),sticks(836),lamp(1009));
    ground(1570,0,checkpoint(135),shop(355),rock(570),scout(845),cactus(1097),coin(1199),line(1304,4));
    gap(254);
    ground(920,38,barrel(108),bug(350),fence(595),ammo(809));
    gap(188);
    ground(705,114,rock(128),chest(340),cactus(581));
    gap(157);
    ground(1490,212,fence(121),line(237,5),bird(500,237),tnt(662),rock(827),gun(1092),heart(1297));
    gap(1290,0,bridge(119,242,137,.74),gem(307,137),bridge(513,231,51,.74),line(574,3,51),
      plank(925,237,127),chest(1050,127));
    ground(1630,0,checkpoint(134),wagon(472),shop(788),ammo(981),plank(1200,306,121),secret(1367,121),
      sign(1152,'Przy studni zobaczysz drabinę. Górą dotrzesz do pastwisk.'));
    ground(1690,0,rock(103),brute(412),fence(722),arc(847,300),spikes(954),wagon(1253),tower(1490,250));
    ground(1310,250,fence(97),bug(370),rock(590),line(760,4),coin(1081),cactus(1213));
    gap(225);
    ground(1590,119,checkpoint(256),shop(522),heart(730),gun(986),barrel(1195),line(1316,4));
    ground(1070,35,rock(108),bird(453,233),fence(541),bug(780),ammo(927));
    gap(192);
    ground(1400,0,cactus(98),plank(290,252,117),line(364,3,117),plank(650,300,244),gem(802,244),
      wagon(797),tnt(1110),fence(1267));
    gap(1390,0,plank(154,202,67),coin(235,67),lift(524,280,78,63,105),line(600,3,159),
      bridge(960,254,144,.75),chest(1091,144));
    ground(1220,0,checkpoint(195),heart(361),fence(545),scout(798,103),rock(939),ammo(1115));
    gap(234);
    ground(2160,0,cactus(126),line(238,4),patrol(695),roof(993),ladder(869,244),secret(1095,244),
      roof(1421),coin(1510,244),wagon(682),exit(1970));
  }

  // 26. The mine descends in steps into two great open shafts. The return is by service ladder.
  {
    const [ground,gap]=stage('Studnia bez dna',2,8,2);
    ground(1460,0,origin,lamp(63),barrel(331),line(424,4),tower(760,246),coin(839,246),
      sign(1000,'Gdy zjedziesz na dół, wypatruj drabiny przy lampie.'),scout(1251,82),lamp(1390));
    gap(1600,0,lift(124,239,56,62,107),line(191,3,135),plank(514,230,124),chest(651,124),
      lift(898,255,170,59,96),line(934,4,236),plank(1294,186,202),lamp(1440,202));
    ground(1330,160,lamp(90),brute(406),barrel(702),arc(809),spikes(884,97),ammo(1190));
    ground(1070,61,barrel(185),gun(457),sticks(681),coin(813),lamp(994));
    ground(1550,0,checkpoint(253),shop(542),lamp(718),lift(850,204,120,105,73),plank(1150,265,231),
      secret(1312,231),ladder(1190,231),rock(1381));
    gap(207);
    ground(1820,0,lamp(97),bug(394),tnt(599),plank(785,261,123),gem(942,123),tnt(983),ammo(1229),
      tower(1620,282));
    ground(960,282,barrel(74),patrol(306,99),line(476,4),lamp(807));
    gap(1990,0,bridge(120,225,230,.76),line(188,3,230),bridge(520,229,157,.72),coin(691,157),
      plank(917,309,87),lamp(996,87),chest(1133,87),lift(1431,328,58,66,119,'x'),line(1512,4,70));
    ground(1280,0,lamp(97),checkpoint(210),heart(463),shop(723),barrel(1017),ammo(1142));
    ground(1320,0,rock(170),scout(468,144),arc(661),spikes(748),lamp(951),tower(1120,240));
    ground(1190,240,lamp(88),coin(235),line(337,3),gun(780),barrel(991));
    gap(198);
    ground(1510,145,barrel(118),brute(459),lamp(693),tower(872,192),chest(955,192),tnt(1227,1.35),ammo(1404));
    ground(1340,0,lamp(160),checkpoint(318),shop(596),sticks(788),fence(980),heart(1147));
    gap(1510,0,plank(152,231,76),gem(258,76),lift(568,274,131,45,115),line(637,3,187),
      bridge(1006,306,191,.82),chest(1161,191));
    ground(1630,132,lamp(84),bug(338),barrel(565),tnt(723),gun(992),plank(1228,282,143),secret(1374,143),ammo(1498));
    gap(228);
    ground(1880,0,rock(152),checkpoint(341),barrel(502),shop(764),sign(1011,'Na górze jest skład złota. Nie pomiń bocznej kładki.'),
      line(1140,5),tower(1680,278));
    ground(1280,278,lamp(76),patrol(346),coin(618),barrel(806),line(923,5));
    gap(1670,0,bridge(108,271,230,.67),coin(300,230),lift(565,263,179,73,125,'x'),line(622,3,190),
      bridge(1064,208,122,.78),plank(1425,150,76),lamp(1503,76));
    ground(1360,0,ammo(169),bug(407),arc(616,251),spikes(697),scout(1072,113),lamp(1221));
    ground(1660,0,checkpoint(124),shop(374),heart(598),plank(742,257,119),coin(897,119),
      plank(1126,316,262),secret(1290,262),barrel(1030),lamp(1528));
    gap(194);
    ground(1030,94,barrel(99),brute(395,121),line(598,4),ammo(902));
    gap(1260,0,lift(134,240,97,51,106),line(188,3,162),plank(520,229,144),chest(633,144),
      lift(911,218,87,55,115),line(965,3,158));
    ground(1410,15,lamp(93),checkpoint(216),gun(593),rock(797),arc(933,264),spikes(1009),heart(1294));
    ground(1560,0,barrel(116),tnt(318),tower(639,268),gem(738,268),fence(963),lamp(1048),exit(1372));
  }


  // 27. Switchbacks follow the canyon wall. The two stone needles hold supply caches.
  {
    const [ground,gap]=stage('Dolina Sokoła',1,27,1);
    ground(1580,0,origin,rock(74),cactus(347),line(450,4),bird(782,266,136),rock(822),tnt(1031),
      sign(1241,'Z dołu widać dwie skalne iglice. Na obu zostały zapasy.'),ammo(1432));
    gap(203);
    ground(810,80,cactus(86),bug(354),line(514,4));
    gap(183);
    ground(1270,164,fence(103),rock(274),scout(503,124),tower(773,215),secret(840,215),barrel(1116));
    gap(1280,0,plank(122,262,243),coin(245,243),bridge(572,242,160,.73),line(630,3,160),
      lift(958,213,94,58,98),line(1013,3,174));
    ground(1420,0,checkpoint(231),wagon(492),shop(756),ammo(930),rock(1029),heart(1239));
    ground(940,99,cactus(99),patrol(377),tnt(623),fence(848));
    gap(166);
    ground(642,181,rock(85),coin(270),lamp(506));
    gap(127);
    ground(724,271,cactus(64),chest(283),line(414,4));
    gap(1630,0,bridge(140,224,204,.68),gem(316,204),plank(538,226,126),line(589,3,126),
      bridge(945,204,199,.8),chest(1055,199),plank(1332,183,83),lamp(1426,83));
    ground(1610,0,barrel(173),checkpoint(390),shop(683),sticks(884),ammo(1017),bug(1252),cactus(1485));
    gap(232);
    ground(1840,0,rock(159),loft(287,secret),spikes(681,94),scout(995,130),cactus(1255),plank(1384,307,142),
      chest(1556,142),fence(1601));
    gap(207);
    ground(1390,56,lamp(99),bird(410,225),rock(500),heart(666),gun(980),ammo(1221));
    gap(1050,0,lift(172,262,134,59,80,'x'),line(242,3,147),plank(635,257,220),coin(776,220));
    ground(1260,136,checkpoint(181),shop(446),wagon(782),barrel(916),lamp(1123));
    ground(1080,35,rock(164),brute(478),arc(668),spikes(730),cactus(967));
    gap(219);
    ground(1530,0,fence(163),ammo(308),bird(677,224,123),tnt(813),tower(1013,271),secret(1107,271),lamp(1374));
    gap(1290,0,bridge(126,235,61,.64),line(170,3,61),bridge(537,215,146,.68),coin(646,146),
      plank(925,229,226),chest(1041,226));
    ground(1120,221,cactus(121),bug(402),fence(639),line(762,4));
    gap(153);
    ground(1380,77,checkpoint(303),shop(583),ammo(820),gun(1092,95),rock(1276));
    ground(1660,0,wagon(137),sticks(341),cactus(490),plank(628,260,131),gem(790,131),plank(1039,262,257),
      secret(1195,257),barrel(955),tnt(1377),heart(1543));
    gap(189);
    ground(792,84,lamp(82),bug(328),line(489,4));
    gap(160);
    ground(1010,181,rock(111),scout(381),fence(714),ammo(899));
    gap(1610,0,lift(125,257,184,55,109),line(176,3,260),plank(537,241,222),coin(677,222),
      bridge(940,228,129,.8),line(999,3,129),bridge(1349,168,45,.73),lamp(1452,45));
    ground(1130,0,checkpoint(184),rock(398),shop(674),heart(852),cactus(1049));
    ground(1600,0,plank(256,273,143),chest(386,143),patrol(478,134),bird(851,238),arc(951),spikes(1021),
      lamp(1297),ammo(1425));
    gap(215);
    ground(1340,61,cactus(110),coin(267),line(384,4),wagon(740),fence(197),exit(1158));
  }

  // 28. Shops on the low road, a second avenue of interconnected roofs overhead.
  {
    const [ground,gap]=stage('Rynek na palach',3,28,3);
    ground(2070,0,origin,lamp(81),shop(413),roof(762),ladder(658,244),coin(837,244),roof(1195),
      chest(1265,244),patrol(1181),fence(1410),roof(1641),gun(1652,67,244),ammo(1916));
    gap(157);
    ground(1570,0,wagon(125),bug(444),barrel(634),sign(842,'Latarnie na dachach prowadzą do skrytek.'),
      tower(1000,237),secret(1093,237),wagon(1374));
    gap(1070,0,plank(151,290,109),line(206,4,109),lift(602,293,179,64,100,'x'),coin(747,180));
    ground(1200,155,lamp(103),checkpoint(236),ammo(467),gun(832),fence(1040));
    ground(1850,0,barrel(192),shop(389),roof(752),ladder(635,244),scout(799,78,244),
      roof(1177),chest(1261,244),ladder(1117,244),tnt(1188),line(1391,5),lamp(1764));
    gap(234);
    ground(2080,0,ammo(115),patrol(417),plank(619,231,124),line(680,3,124),roof(1086),gem(1045,244),
      roof(1512),secret(1606,244),ladder(1433,244),fence(1300),barrel(1836),lamp(1951));
    ground(1340,0,checkpoint(139),shop(387),heart(603),line(739,4),tower(1140,244));
    ground(1280,244,barrel(116),gun(423),tnt(662),lamp(871),ammo(1040));
    gap(1730,0,bridge(140,218,170,.82),line(183,3,170),plank(546,214,99),coin(702,99),
      lift(913,239,123,53,92),line(974,3,190),plank(1320,270,193),chest(1452,193));
    ground(1310,128,checkpoint(151),wagon(334),brute(641),rock(879),line(969,5));
    gap(179);
    ground(1910,0,ammo(154),shop(369),roof(796),ladder(708,244),gun(846,81,244),barrel(1012),
      roof(1287),gem(1352,244),ladder(1173,244),scout(1598,93),lamp(1792));
    ground(1680,0,heart(171),checkpoint(343),wagon(580),wagon(818),plank(463,473,150),chest(670,150),
      ladder(987,267),plank(935,315,267),secret(1175,267),fence(1481));
    gap(1450,0,lift(167,290,64,67,116,'x'),line(224,4,79),bridge(625,247,153,.78),coin(773,153),
      lift(1054,238,95,54,102),line(1123,3,157));
    ground(1130,29,fence(91),bug(337),barrel(585),arc(675),spikes(736),ammo(1022));
    ground(1730,0,checkpoint(218),shop(452),roof(879),ladder(766,244),secret(950,244),lamp(840,244),
      roof(1317),chest(1413,244),gun(1270),lamp(1597));
    gap(217);
    ground(1600,0,rock(108),brute(367),fence(666),sticks(780),scout(1133,128),tnt(1301),ammo(1490));
    gap(191);
    ground(1980,65,house(253),plank(97,310,244),gun(255,73,244),shop(656),heart(852),checkpoint(1053),
      roof(1373),ladder(1242,244),coin(1438,244),wagon(1734));
    ground(1310,0,lamp(169),patrol(396),line(620,4),barrel(987),tower(1110,237));
    ground(1040,237,ammo(119),fence(295),gun(615),lamp(819));
    gap(1390,0,plank(142,232,146),coin(315,146),bridge(554,288,213,.74),line(603,4,213),
      plank(1018,240,94),lamp(1176,94));
    ground(1480,0,checkpoint(231),shop(479),barrel(675),heart(848),brute(1155),fence(1391));
    gap(207);
    ground(1940,0,wagon(157),roof(544),ladder(435,244),secret(621,244),roof(1006),gem(1081,244),
      lamp(791),line(1190,5),exit(1758));
  }


  // 29. A chain of small rock islands. Each longer span has its own climbing or falling rhythm.
  {
    const [ground,gap]=stage('Podniebny szlak',4,29,4);
    ground(1370,0,origin,rock(89),cactus(296),line(445,4),bird(852,287,125),tnt(869),
      sign(1076,'Na grani zawsze bierz rozpęd. Skacz dopiero przy krawędzi.'),lamp(1267));
    gap(2110,0,plank(136,216,73),line(172,3,73),bridge(531,230,149,.68),coin(658,149),
      plank(929,236,231),chest(1033,231),lift(1356,224,163,58,98),line(1411,3,225),
      bridge(1749,220,85,.72),coin(1917,85));
    ground(1010,0,checkpoint(168),rock(356),ammo(535),shop(814));
    gap(202);
    ground(1010,109,cactus(89),bug(331),line(523,4),lamp(892));
    gap(1540,0,lift(171,247,143,69,117,'x'),line(223,4,161),plank(606,205,206),coin(720,206),
      bridge(973,209,279,.65),line(1023,3,279),plank(1341,120,190),lamp(1400,190));
    ground(1580,93,barrel(89),scout(386),arc(598,253),spikes(681),tower(1017,240),secret(1084,240),
      rock(1238),heart(1457));
    ground(1110,0,fence(98),checkpoint(221),shop(469),ammo(677),cactus(812),sticks(972));
    gap(1810,0,bridge(112,248,81,.65),gem(246,81),lift(525,254,134,48,105),line(599,3,196),
      plank(936,214,195),chest(1050,195),bridge(1349,276,268,.82),line(1416,3,268));
    ground(790,253,lamp(71),gun(347),barrel(514),ammo(671));
    gap(1250,0,plank(99,228,176),coin(266,176),bridge(505,244,99,.67),coin(695,99),
      bridge(948,176,35,.76),lamp(1029,35));
    ground(1510,0,checkpoint(127),wagon(314),heart(531),shop(748),rock(879),bug(1118),fence(1327));
    gap(189);
    ground(1130,64,cactus(134),bird(403,281,94),tnt(543),gun(812),ammo(979));
    gap(221);
    ground(1780,0,rock(112),plank(302,235,125),gem(456,125),plank(710,231,247),secret(826,247),
      lamp(1041),brute(1287),checkpoint(1628));
    gap(2270,0,plank(152,226,79),line(203,3,79),bridge(564,208,177,.67),coin(660,177),
      plank(933,199,254),lamp(985,254),chest(1064,254),bridge(1283,223,174,.77),line(1326,3,174),
      lift(1663,251,119,63,128,'x'),plank(2072,125,52),lamp(2133,52));
    ground(1650,0,cactus(147),shop(392),ammo(585),scout(866,108),tnt(1072),fence(1291),heart(1481));
    gap(238);
    ground(940,55,checkpoint(149),barrel(311),line(403,5),rock(799));
    gap(1010,0,lift(153,260,89,61,92),line(217,3,155),bridge(576,284,156,.72),coin(718,156));
    ground(730,165,cactus(92),patrol(341,91),ammo(589));
    gap(157);
    ground(1060,248,lamp(100),line(267,4),bird(599,235,102),rock(722),chest(894));
    gap(1760,0,bridge(106,263,203,.74),coin(284,203),bridge(541,224,125,.78),coin(699,125),
      lift(956,269,87,70,111,'x'),line(1021,3,91),plank(1425,204,154),lamp(1552,154));
    ground(1500,0,checkpoint(223),shop(524),sticks(724),scout(1016,108),barrel(1236),ammo(1399));
    ground(1250,0,rock(135),arc(296,285),spikes(397,105),bug(792),cactus(1004),heart(1135));
    gap(1890,0,plank(134,228,93),line(190,3,93),lift(539,263,155,60,106,'x'),gem(675,155),
      bridge(981,250,231,.69),chest(1107,231),bridge(1404,290,127,.77),line(1471,4,127));
    ground(1130,65,fence(145),checkpoint(320),gun(703),ammo(856),lamp(1018));
    gap(214);
    ground(1840,0,cactus(110),rock(283),tower(539,240),secret(619,240),brute(1064,167),line(1157,4),exit(1660));
  }

  // 30. Outer rampart, lower powder store, paired signal towers, then the final drawbridge.
  {
    const [ground,gap]=stage('Ostatni bastion',5,11,5);
    ground(1870,0,origin,lamp(72),camp(313),line(348,3),roof(777),ladder(648,244),scout(841,66,244),
      barrel(1010),roof(1287),ladder(1164,244),chest(1364,244),patrol(1343),ammo(1592),lamp(1755));
    gap(214);
    ground(1410,53,barrel(101),gun(332),arc(574,274),spikes(668,91),fence(905),tower(1210,240));
    ground(1080,293,coin(105),lamp(243),line(367,5),gun(823),barrel(965));
    gap(1570,0,bridge(107,255,215,.71),coin(290,215),lift(547,263,159,61,129,'x'),
      line(608,3,183),plank(985,201,97),chest(1124,97),plank(1335,147,55),lamp(1414,55));
    ground(1340,0,checkpoint(164),wagon(347),shop(671),sticks(851),ammo(1003),lamp(1184));
    ground(1820,0,bug(237),tnt(522),plank(649,280,145),coin(803,145),tnt(889),
      scout(1155,114),ladder(1455,249),plank(1371,314,249),secret(1592,249),barrel(1688));
    gap(226);
    ground(1180,70,camp(100),brute(481,126),line(679,5),heart(1051));
    gap(1530,0,lift(149,247,99,57,118),line(222,3,163),plank(554,199,161),coin(651,161),
      bridge(933,191,243,.74),line(974,3,243),bridge(1265,155,109,.76),lamp(1352,109));
    ground(1610,0,checkpoint(158),shop(421),ammo(633),wagon(815),gun(1089),fence(1279),tnt(1432));
    gap(197);
    ground(1900,0,barrel(101),roof(384),ladder(259,244),coin(452,244),roof(812),gun(895,64,244),
      brute(977),roof(1308),ladder(1182,244),secret(1382,244),tower(1700,242));
    ground(1210,242,lamp(119),checkpoint(301),ammo(466),fence(648),arc(743),spikes(817),barrel(1115));
    gap(1380,0,plank(125,242,179),coin(309,179),bridge(528,243,92,.68),line(589,3,92),
      lift(983,247,65,57,128,'x'),line(1034,3,79));
    ground(1590,0,barrel(129),shop(347),heart(540),bird(811,266,126),tnt(932),bug(1274),ammo(1453));
    gap(200);
    ground(1770,0,checkpoint(161),lamp(303),tower(523,262),gem(600,262),gun(837),
      tower(1154,262),chest(1242,262),wagon(1466),sticks(1634));
    gap(1150,0,bridge(169,263,69,.65),coin(300,69),bridge(682,262,142,.76),chest(825,142));
    ground(1260,104,ammo(139),scout(401,123),camp(705),line(916,4));
    ground(1730,0,checkpoint(210),shop(439),heart(664),lamp(815),rock(962),brute(1214,139),ammo(1488),barrel(1601));
    gap(235);
    ground(1500,0,bug(188),arc(352,272),spikes(441),tnt(786),tower(1010,234),secret(1095,234),fence(1309));
    gap(182);
    ground(1660,75,lamp(78),patrol(327),plank(586,255,125),line(643,3,125),plank(972,282,260),gem(1126,260),
      gun(1044),ammo(1340),fence(1507));
    ground(1390,0,barrel(160),checkpoint(357),shop(628),heart(834),sticks(1005),
      sign(1199,'Za zwodzonym mostem leży dziedziniec. Zbierz ostatnie zapasy.'));
    gap(2160,0,bridge(119,260,76,.72),coin(255,76),lift(555,228,119,48,111),line(593,3,176),
      plank(946,244,194),chest(1069,194),bridge(1374,219,120,.7),coin(1511,120),
      lift(1784,227,75,60,134,'x'),line(1828,3,97));
    ground(1590,0,camp(183),shop(451),ammo(665),sticks(840),ammo(960),checkpoint(1162),
      sign(1401,'To już ostatni pojedynek! Nad szarżą możesz przeskoczyć.'));
    ground(1970,0,lamp(109),plank(121,266,142),heart(244,142),heart(421),barrel(549),
      item('boss',922,0,{range:420,delay:1.9}),fence(942),lamp(1084),
      plank(1205,288,153),ammo(1334,153),barrel(1236),lamp(1155),exit(1808));
  }

}
