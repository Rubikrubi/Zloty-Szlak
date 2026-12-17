// Array positions are saved in custom levels. Keep the original twelve IDs stable.
const sets = [
  ['prairie', 'Świt na prerii', 'prairie'],
  ['canyon', 'Kanion Skorpionów', 'canyon'],
  ['mine', 'Stara kopalnia', 'mine'],
  ['town', 'Miasteczko', 'town'],
  ['sunset', 'Zachód słońca', 'dusk'],
  ['fort', 'Fort', 'night'],
  ['post', 'Poczta nad rzeką', 'prairie'],
  ['river', 'Kamienny łuk', 'canyon'],
  ['vein', 'Kryształowa grota', 'crystal'],
  ['rail', 'Stacja kolejowa', 'rail'],
  ['trestle', 'Wiadukt o zmierzchu', 'dusk'],
  ['summit', 'Górski fort', 'snow'],
  ['roofs', 'Dachy poczty', 'town'],
  ['airmail', 'Poczta lotnicza', 'prairie'],
  ['coach', 'Nocny dyliżans', 'night'],
  ['blockade', 'Blokada na trakcie', 'canyon'],
  ['pyrite', 'Ślad pirytu', 'dusk'],
  ['clockmine', 'Szyb pod zegarem', 'crystal'],
  ['amber', 'Szyb Bursztynowy', 'mine'],
  ['organ', 'Kamienne organy', 'canyon'],
  ['dust', 'Czerwony pył', 'dusk'],
  ['vault', 'Skarbiec pod górą', 'crystal'],
  ['unloading', 'Nocny rozładunek', 'night'],
  ['switchyard', 'Złota zwrotnica', 'rail'],
  ['precipice', 'Nad przepaścią', 'hills'],
  ['perron', 'Nocny peron', 'night'],
  ['grassland', 'Śladami bizonów', 'prairie'],
  ['falcon', 'Dolina Sokoła', 'hills'],
  ['market', 'Rynek na palach', 'town'],
  ['skyway', 'Podniebny szlak', 'hills'],
]

export const backdrops = sets.map(([name]) => name)
export const skies = sets.map(([, title]) => title)
export const settings = sets.map(([, , setting]) => setting)
