// Polish is the source language. Code passes both versions inline with
// t('Polski', 'English'). Level data (names, signposts, chapters, scenery)
// is written in Polish only, so t('Polski') looks it up in the table below.
// Text the table does not know, such as a player's own sign, stays as written.
const storageKey = "zloty-szlak.language";
export const languages = ["pl", "en"];

const english = {
  // Chapters
  "Początek szlaku": "Start of the Trail",
  "Szlak pocztowy": "The Mail Route",
  "Zaginiona żyła": "The Lost Vein",
  "Pociąg o zmierzchu": "The Dusk Train",
  "Ostatnia przeprawa": "The Last Crossing",
  // Levels
  "Preria o świcie": "Prairie at Dawn",
  "Kanion Skorpionów": "Scorpion Canyon",
  "Opuszczona kopalnia": "Abandoned Mine",
  "Miasteczko bandytów": "Outlaw Town",
  "Wąwóz o zachodzie słońca": "Sunset Gorge",
  "Twierdza herszta": "The Boss's Fortress",
  "Pierwszy list": "The First Letter",
  "Mosty kurierów": "Couriers' Bridges",
  "Dachy poczty": "Post Office Roofs",
  "Poczta lotnicza": "Airmail",
  "Nocny dyliżans": "Night Stagecoach",
  "Blokada na trakcie": "Roadblock",
  "Ślad pirytu": "Pyrite Trail",
  "Szyb pod zegarem": "Clock Shaft",
  "Szyb Bursztynowy": "Amber Shaft",
  "Kamienne organy": "Stone Organ",
  "Czerwony pył": "Red Dust",
  "Skarbiec pod górą": "Vault Under the Mountain",
  "Dworzec na wzgórzu": "Hilltop Station",
  "Most Siedmiu Filarów": "Seven Pillar Bridge",
  "Nocny rozładunek": "Night Unloading",
  "Złota zwrotnica": "Golden Switch",
  "Nad przepaścią": "Over the Abyss",
  "Nocny peron": "Night Platform",
  "Śladami bizonów": "Bison Tracks",
  "Studnia bez dna": "Bottomless Well",
  "Dolina Sokoła": "Falcon Valley",
  "Rynek na palach": "Market on Stilts",
  "Podniebny szlak": "Sky Trail",
  "Ostatni bastion": "The Last Bastion",
  // Scenery sets in the editor
  "Świt na prerii": "Prairie Dawn",
  "Stara kopalnia": "Old Mine",
  Miasteczko: "Town",
  "Zachód słońca": "Sunset",
  Fort: "Fort",
  "Poczta nad rzeką": "Riverside Post",
  "Kamienny łuk": "Stone Arch",
  "Kryształowa grota": "Crystal Grotto",
  "Stacja kolejowa": "Railway Station",
  "Wiadukt o zmierzchu": "Viaduct at Dusk",
  "Górski fort": "Mountain Fort",
  // Signposts
  "Przytrzymaj spację, żeby skoczyć wyżej.": "Hold Space to jump higher.",
  "Strzelaj klawiszem X lub skocz na bandytę.":
    "Shoot with X or jump on an outlaw.",
  "Przytrzymaj Shift podczas biegu, by skakać dalej.":
    "Hold Shift while running to jump farther.",
  "Na drabinie użyj ↑ lub ↓. Szukaj błysku w kryjówkach!":
    "On a ladder use ↑ or ↓. Look for a glint in hiding places!",
  "Zejdź z pomostu skrótem ↓ i spacja.": "Drop off a ledge with ↓ and Space.",
  "Stań na pękniętej skale. Przytrzymaj ↓ i użyj dynamitu, potem zejdź po drabinie.":
    "Stand on the cracked rock. Hold ↓ and use dynamite, then climb down the ladder.",
  "Poczekaj na ruchomy pomost i wskocz na niego.":
    "Wait for the moving ledge and jump on.",
  "Pękające belki wkrótce runą. Skacz dalej!":
    "Cracked beams will soon fall. Keep jumping!",
  "Drabina prowadzi do górnego chodnika.":
    "The ladder leads to the upper gallery.",
  "Pod kopalnią jest druga żyła. Szukaj pęknięć w ścianie.":
    "A second vein lies under the mine. Look for cracks in the wall.",
  "Unikaj pocisków strzelców. Z dachu lepiej widać ulicę.":
    "Dodge the gunmen's bullets. You see the street better from the roof.",
  "Uważaj na sępy! Gdy znieruchomieją, ruszaj dalej.":
    "Watch out for vultures! When they freeze, move on.",
  "Skrzynkę z dynamitem możesz odstrzelić z daleka.":
    "You can shoot a dynamite crate from afar.",
  "Herszt! Przeskakuj nad szarżą. Pamiętaj o dynamicie.":
    "The boss! Jump over his charge. Remember your dynamite.",
  "Uważaj na toporek! Gdy rywal unosi rękę, przygotuj się do uniku.":
    "Mind the hatchet! When a rival raises his arm, get ready to dodge.",
  "Spójrz ponad dach stajni. Ktoś tam zostawił sakwę.":
    "Look above the stable roof. Someone left a saddlebag there.",
  "Turkusowe pomosty kursują między filarami.":
    "Turquoise ledges shuttle between the pillars.",
  "Kurierzy ukryli diament za ścianą na lewo od szybu. Poszukaj pęknięć.":
    "The couriers hid a diamond behind the wall left of the shaft. Look for cracks.",
  "Nad podwórzem jest drugi trakt. Wypatruj drabin.":
    "A second road runs above the yard. Look for ladders.",
  "Kawałek dalej znajdziesz ślad wysoko nad składem.":
    "A little farther on you'll find a trail high above the depot.",
  "Latarnie wyznaczają kolejne postoje dyliżansu.":
    "Lanterns mark the stagecoach's stops.",
  "Za bramą czeka herszt. Skorzystaj z podestów, gdy ruszy do szarży!":
    "The boss waits past the gate. Use the ledges when he charges!",
  "Pod traktem biegnie tunel. Przejdź nim aż za wóz.":
    "A tunnel runs under the road. Follow it past the wagon.",
  "Poszukiwacze złota oznaczyli drogę parami monet.":
    "Gold prospectors marked the way with pairs of coins.",
  "W szybie są dwa piętra. Na dole poszukaj drugiej drabiny.":
    "The shaft has two levels. Look for a second ladder at the bottom.",
  "Bursztynowy szyb ma dwa piętra. Szukaj skarbów przy lampach.":
    "The Amber Shaft has two levels. Look for treasure by the lamps.",
  "Wśród skalnych kolumn najłatwiej wypatrzyć drogę z góry.":
    "Among the stone columns the way is easiest to spot from above.",
  "Wysoko wśród skał znajdziesz dawny punkt obserwacyjny.":
    "High among the rocks you'll find an old lookout.",
  "Tu ukryto złoto z całej kopalni. Za ostatnią bramą czeka herszt.":
    "The whole mine's gold is hidden here. The boss waits past the last gate.",
  "Gdy herszt ruszy do szarży, przeskocz nad nim na drugi balkon.":
    "When the boss charges, jump over him to the other balcony.",
  "Z dachów dworca łatwiej dotrzesz do przechowalni bagażu.":
    "The station roofs are the easy way to the baggage room.",
  "Siedem latarni, siedem filarów. Wytrzymaj do drugiego brzegu!":
    "Seven lanterns, seven pillars. Hold on to the far bank!",
  "Zajrzyj pod daszki magazynów. Ktoś zostawił tam kosztowności.":
    "Look under the warehouse eaves. Someone left valuables there.",
  "Przy latarni jest zejście pod skład. Ślady prowadzą w lewo.":
    "By the lantern a way leads under the depot. The tracks lead left.",
  "Na rozjeździe wybierz górną drogę po skarb albo dolną po zapasy.":
    "At the junction take the upper way for treasure or the lower one for supplies.",
  "Za wozami kończy się tor. Dalej prowadzą belki mostu.":
    "The track ends past the wagons. Bridge beams lead on.",
  "Trzy czerwone przęsła. Kiedy ruszysz, nie zwalniaj.":
    "Three red spans. Once you start, don't slow down.",
  "Wypatruj latarni. Pod nimi są bezpieczne deski.":
    "Look for lanterns. The boards under them are safe.",
  "Herszt zajął rogatki! Zaraz za nimi kończy się tor.":
    "The boss has taken the tollgate! The track ends just past it.",
  "Ślady na prerii prowadzą aż do starego młyna.":
    "The prairie tracks lead all the way to the old mill.",
  "Przy studni zobaczysz drabinę. Górą dotrzesz do pastwisk.":
    "You'll see a ladder by the well. Go up top to reach the pastures.",
  "Gdy zjedziesz na dół, wypatruj drabiny przy lampie.":
    "Once you're down, look for the ladder by the lamp.",
  "Na górze jest skład złota. Nie pomiń bocznej kładki.":
    "There's a gold store up top. Don't miss the side walkway.",
  "Z dołu widać dwie skalne iglice. Na obu zostały zapasy.":
    "From below you can see two rock spires. Both hold supplies.",
  "Pod doliną są dwie komnaty. Sprawdź obie strony składu.":
    "Two chambers lie under the valley. Check both sides of the depot.",
  "Latarnie na dachach prowadzą do skrytek.":
    "Lanterns on the roofs lead to the hiding places.",
  "Na grani zawsze bierz rozpęd. Skacz dopiero przy krawędzi.":
    "On the ridge always take a run-up. Jump only at the edge.",
  "Za zwodzonym mostem leży dziedziniec. Zbierz ostatnie zapasy.":
    "The courtyard lies past the drawbridge. Gather your last supplies.",
  "To już ostatni pojedynek! Nad szarżą możesz przeskoczyć.":
    "This is the final duel! You can jump over his charge.",
  "W podziemiach bastionu każda pęknięta ściana prowadzi do kolejnej sali.":
    "In the bastion's cellars every cracked wall leads to another hall.",
  // Simulation hints and prompts
  "Droga wolna! Dotrzyj do mety po prawej.":
    "The way is clear! Reach the finish on the right.",
  "Posiłki z miasteczka! +12 nabojów": "Help from town! +12 bullets",
  "Ukryte przejście! Zejdź po drabinie ↓":
    "Hidden passage! Climb down the ladder ↓",
  "Odkrywasz ukrytą komnatę!": "You found a hidden chamber!",
  "Sekret! +8 monet i laska dynamitu":
    "Secret! +8 coins and a stick of dynamite",
  "Pęknięta skała  •  ↓ + dynamit": "Cracked rock  •  ↓ + dynamite",
  "Pęknięta skała  •  Poszukaj dynamitu": "Cracked rock  •  Find some dynamite",
  "E  •  Sklep": "E  •  Shop",
  Sklep: "Shop",
  "Najpierw pokonaj herszta!": "Defeat the boss first!",
  "Skarbiec  •  Diamenty 0/3": "Vault  •  Diamonds 0/3",
  "Skarbiec  •  Diamenty 1/3": "Vault  •  Diamonds 1/3",
  "Skarbiec  •  Diamenty 2/3": "Vault  •  Diamonds 2/3",
  "E  •  Wejdź do skarbca": "E  •  Enter the vault",
  "E  •  Wróć na szlak": "E  •  Back to the trail",
  "E  •  Otwórz wielką skrzynię": "E  •  Open the great chest",
  Wejdź: "Enter",
  Wróć: "Back",
  Otwórz: "Open",
  // Shop
  "12 nabojów": "12 bullets",
  "2 laski dynamitu": "2 sticks of dynamite",
  "1 serce": "1 heart",
  "Wyższy skok": "Higher Jump",
  "Pełny skok jest o 30% wyższy.": "A full jump is 30% higher.",
  "Mocniejszy proch": "Stronger Powder",
  "Dynamit ma o 40% większy zasięg i zadaje o 50% więcej obrażeń.":
    "Dynamite reaches 40% farther and deals 50% more damage.",
  "Mroźny dotyk": "Frost Touch",
  "Zamrożone kruche platformy nie zapadają się.":
    "Frozen fragile platforms don't collapse.",
  "Magnes na monety": "Coin Magnet",
  "Przyciąga pobliskie monety.": "Pulls in nearby coins.",
  // Difficulty
  Łatwy: "Easy",
  Normalny: "Normal",
  Trudny: "Hard",
};

function stored() {
  try {
    const value = localStorage.getItem(storageKey);
    return languages.includes(value) ? value : "pl";
  } catch {
    return "pl";
  }
}

export let language = typeof localStorage === "undefined" ? "pl" : stored();
const listeners = new Set();

function mark() {
  if (typeof document !== "undefined") document.documentElement.lang = language;
}
mark();

export function setLanguage(value) {
  if (!languages.includes(value) || value === language) return false;
  language = value;
  try {
    localStorage.setItem(storageKey, value);
  } catch {
    // The choice still applies to this session.
  }
  mark();
  for (const listener of listeners) listener(language);
  return true;
}

// Pick up a choice made in another tab.
export function syncLanguage() {
  const value = stored();
  if (value === language) return false;
  language = value;
  mark();
  for (const listener of listeners) listener(language);
  return true;
}

export const onLanguage = (listener) => listeners.add(listener);
export const languageKey = storageKey;
export const dictionary = english;

// t('Polski', 'English', { n: 3 }) or t('Tekst z danych poziomu').
// Placeholders such as {n} are filled in both languages.
export function t(pl, en, vars) {
  if (en && typeof en === "object") {
    vars = en;
    en = undefined;
  }
  let text = language === "en" ? (en ?? english[pl] ?? pl) : pl;
  if (vars)
    text = text.replace(/\{(\w+)\}/g, (all, k) => (k in vars ? vars[k] : all));
  return text;
}
