import { levels, chapters, chapterSize } from './levels.js'
import { SHOP, DIFFICULTIES } from './sim.js'
import { path, backdrops, shadow } from './world.js'
import { puppet } from './puppets.js'
import { clock } from './stage.js'
import { skillIcon } from './skill-icons.js'
import license from '../LICENSE?raw'
import { version as gameVersion } from '../package.json'
import { t, language } from './i18n.js'
const flags = {
  pl: '<svg viewBox="0 0 48 30" aria-hidden="true"><path fill="#fff" d="M0 0h48v15H0z"/><path fill="#dc143c" d="M0 15h48v15H0z"/></svg>',
  en:
    '<svg viewBox="0 0 60 30" preserveAspectRatio="none" aria-hidden="true"><clipPath id="uk-x"><path d="M30 15h30v15zv15H0zH0V0zV0h30z"/></clipPath>' +
    '<path fill="#012169" d="M0 0h60v30H0z"/><path stroke="#fff" stroke-width="6" d="m0 0 60 30m0-30L0 30"/>' +
    '<path stroke="#c8102e" stroke-width="4" clip-path="url(#uk-x)" d="m0 0 60 30m0-30L0 30"/>' +
    '<path stroke="#fff" stroke-width="10" d="M30 0v30M0 15h60"/><path stroke="#c8102e" stroke-width="6" d="M30 0v30M0 15h60"/></svg>',
}
function languagePicker() {
  return (
    '<div class="language" role="group" aria-label="Język · Language">' +
    [
      ['pl', 'Polski'],
      ['en', 'English'],
    ]
      .map(
        ([code, name]) =>
          '<button data-act="lang-' + code + '" class="flag" lang="' + code + '" aria-pressed="' +
          (language === code) + '" aria-label="' + name + '">' + flags[code] + '<span>' +
          code.toUpperCase() + '</span></button>',
      )
      .join('') +
    '</div>'
  )
}
// The talents themselves are defined in sim.js (HEROES).
const talents = {
  cowboy: [
    'Twardziel',
    'Tough Guy',
    '+1 serce i bęben na 8 kul',
    '+1 heart and an 8-round cylinder',
  ],
  cowgirl: [
    'Zwinna',
    'Nimble',
    'Podwójny skok i szybszy bieg',
    'Double jump and a faster run',
  ],
}
const paths = {
  settings:
    '<circle cx="12" cy="12" r="3.3"/><path d="M10 2h4l.7 2.8 2 .9 2.5-1.3 2.6 3.4-2.1 2.1v4.2l2.1 2.1-2.6 3.4-2.5-1.3-2 .9L14 22h-4l-.7-2.8-2-.9-2.5 1.3-2.6-3.4 2.1-2.1V9.9L2.2 7.8l2.6-3.4 2.5 1.3 2-.9Z"/>',
  help: '<path d="M6.5 7a5.5 5.5 0 0 1 11 0c0 3.9-5.5 4-5.5 7.8M12 20v.2"/>',
  fullscreen: '<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  close: '<path d="m5 5 14 14m0-14L5 19"/>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="5"/>',
  mute: '<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
  sound: '<path d="M2 9h4l5-5v16l-5-5H2zM15 8q4 4 0 8m3-12q8 8 0 16"/>',
  exit: '<path d="M10 4H4v16h6m-1-8h13m-5-5 5 5-5 5"/>',
  credits: '<path d="M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15"/>',
}
export const escapeText = (s) =>
  String(s).replace(/[&<>"']/g, (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[x])
const image = (name, cls = '') => '<img alt="" class="' + cls + '" src="' + path(name) + '">'
const button = (id, text, style = '') =>
  '<button data-act="' + id + '" class="plank ' + style + '">' + text + '</button>'
const round = (id, title, cls = '', svg = id) =>
  '<button data-act="' +
  id +
  '" data-tip aria-label="' +
  title +
  '" class="round ' +
  cls +
  '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  paths[svg] +
  '</svg><span class="tip">' +
  title +
  '</span></button>'
function panel(title, body, cls = '', back = true) {
  return (
    '<div class="veil"><section class="panel ' +
    cls +
    '">' +
    (back ? round('back', t('Wróć', 'Back'), 'closeButton', 'close') : '') +
    '<h1>' +
    title +
    '</h1>' +
    body +
    '</section></div>'
  )
}
const back = () => '<div class="buttons">' + button('back', t('Wróć', 'Back'), 'teal compact') + '</div>'
function credits() {
  return panel(
    t('Twórcy', 'Credits'),
    `<p class="byline">Złoty Szlak <span>·</span> © 2026 Rubikrubi</p>
    <p>${t('Rubikrubi stworzył grę, kampanię i edytor poziomów z pomocą Codex.', 'Rubikrubi created the game, the campaign and the level editor with help from Codex.')}</p>
    <div class="credits-art">
      <section>
        <h2><svg aria-hidden="true" viewBox="0 0 32 32"><path d="M10 23V8l16-4v16M10 13l16-4"/><ellipse cx="6" cy="24" rx="4" ry="3"/><ellipse cx="22" cy="21" rx="4" ry="3"/></svg>${t('Muzyka i dźwięk', 'Music and sound')}</h2>
        <p>${t('Osiem oryginalnych partytur, brzmienia instrumentów i efekty powstały do tej gry. Web Audio odtwarza je bez zewnętrznych nagrań.', 'Eight original scores, the instrument voices and the sound effects were made for this game. Web Audio plays them without any recordings.')}</p>
        <strong>${t('Licencja MIT', 'MIT License')}</strong>
      </section>
      <section>
        <h2><svg aria-hidden="true" viewBox="0 0 32 32"><path d="M17 3a13 13 0 1 0 0 26c5 0-3-9 5-9h3C34 20 30 3 17 3Z"/><circle cx="10" cy="11" r="1.5"/><circle cx="17" cy="8" r="1.5"/><circle cx="23" cy="12" r="1.5"/><circle cx="8" cy="18" r="1.5"/></svg>${t('Grafika i animacja', 'Art and animation')}</h2>
        <p>${t('Lalki, dekoracje, rekwizyty i logo powstały z pomocą OpenAI imagegen. Ich wygląd nawiązuje do polskiej animacji poklatkowej.', 'The puppets, sets, props and logo were made with help from OpenAI imagegen. Their look pays tribute to Polish stop-motion animation.')}</p>
        <strong>${t('Licencja MIT', 'MIT License')}</strong>
      </section>
    </div>
    <p class="dependencies">${t('Phaser, EventEmitter3 i Electron (Windows) · MIT<br>Rye, Alegreya i Nunito · SIL Open Font License 1.1', 'Phaser, EventEmitter3 and Electron (Windows) · MIT<br>Rye, Alegreya and Nunito · SIL Open Font License 1.1')}</p>
    <div class="buttons">${button('license', t('Tekst licencji MIT', 'MIT License text'), 'compact')}${button('back', t('Wróć', 'Back'), 'teal compact')}</div>`,
    'credits',
  )
}
function levelDiamonds(result) {
  const gems = Number.isInteger(result?.gems) ? Math.min(3, Math.max(0, result.gems)) : 0
  return `<span class="level-diamonds"><span aria-label="${t('Diamenty {n} z 3', 'Diamonds {n} of 3', { n: gems })}">${image('gem')}${gems}/3</span>${
    result?.vaultOpened ? '<span aria-label="' + t('Odznaka 100%', '100% Badge') + '">' + image('medal') + '100%</span>' : ''
  }</span>`
}
function diamondResult(sim, campaign) {
  const total = campaign ? 3 : sim.totalGems
  if (!total) return ''
  return `<div class="diamond-result"><strong>${image('gem')}${t('Diamenty', 'Diamonds')} ${sim.player.gems}/${total}</strong>${
    sim.vaultOpened ? '<strong>' + image('medal') + t('Odznaka 100%', '100% Badge') + '</strong>' : ''
  }</div>`
}
function rules(touch) {
  if (language === 'en') {
    const action = touch ? 'the action button' : 'E or the Y button on a gamepad'
    return `<div class="trail-rules">
    <p><b>On the trail</b> Hold jump to reach higher. You can jump on rivals. Blast cracked rocks with dynamite. Coins buy supplies and skills. A flag saves your progress. You earn a star each for reaching the finish, collecting half the treasure and finishing without losing a life.</p>
    <p><b>Diamond Blessing</b> Each diamond saves you once from death or a fall into the abyss. You return to a safe platform with one heart. Collect 3 diamonds to open the vault. It is hidden in a cellar before the finish: blast the cracked rock with dynamite and climb down the ladder. Spent diamonds count too. At the gate and the chest press ${action} to earn the 100% badge.</p>
  </div>`
  }
  const action = touch ? 'przycisku akcji' : 'klawisza E lub przycisku Y na padzie'
  return `<div class="trail-rules">
    <p><b>Na szlaku</b> Przytrzymaj skok, żeby sięgnąć wyżej. Możesz skakać na rywali. Rozbijaj pęknięte skały dynamitem. Za monety kupisz zapasy i umiejętności. Chorągiew zapisuje postęp. Zdobywasz po gwiazdce za metę, połowę skarbów i przejście bez utraty życia.</p>
    <p><b>Diamentowe Błogosławieństwo</b> Każdy diament raz uratuje cię przed śmiercią lub upadkiem w przepaść. Wrócisz na bezpieczną platformę z jednym sercem. Zbierz 3 diamenty, by otworzyć skarbiec. Jest ukryty w piwnicy przed metą: wysadź pękniętą skałę dynamitem i zejdź po drabinie. Liczą się też zużyte. Przy bramie i skrzyni użyj ${action}, by zdobyć odznakę 100%.</p>
  </div>`
}
function shop(sim, campaign) {
  const p = sim.player
  const stock = [
    ['coin', t('Monety', 'Coins'), p.coins],
    ['heart', t('Zdrowie', 'Health'), p.hp + '/' + p.maxHp],
    ['ammo', t('Naboje', 'Bullets'), p.ammo],
    ['dynamite', t('Dynamit', 'Dynamite'), p.dynamite],
  ]
  const wares = SHOP.map((item, index) => {
    const { type, price, skill } = item
    const name = t(item.name),
      description = item.description && t(item.description)
    const owned = skill && sim.skills[type]
    const full = type === 'heart' && p.hp >= p.maxHp
    const disabled = owned || full || p.coins < price
    const status = owned ? t('Kupiono', 'Bought') : full ? t('Pełne zdrowie', 'Full health') : ''
    const label = status || (disabled ? t('Za mało monet', 'Not enough coins') : t('Kup', 'Buy'))
    return `<button class="merch${owned ? ' acquired' : ''}" data-act="buy-${type}" ${disabled ? 'disabled' : ''}
      aria-label="${name}. ${description || ''} ${label}.${status ? '' : t(' Cena w monetach {n}.', ' Price in coins {n}.', { n: price })}">
      <kbd aria-hidden="true">${index + 1}</kbd>
      ${skill ? skillIcon(type) : image(type)}
      <b>${name}</b>
      ${description ? '<small>' + description + '</small>' : ''}
      <span class="cost">${status || image('coin') + price}</span>
    </button>`
  })
  return panel(
    `<img class="merchant" src="${path('merchant')}" alt="${t('Sprzedawca, stary kowboj', 'The shopkeeper, an old cowboy')}">
      <span>${t('Sklep na szlaku', 'Trail Shop')}<small>${t('Co ci podać, wędrowcze?', 'What can I get you, traveller?')}</small></span>`,
    '<div class="purse" role="status">' +
      stock.map(([type, label, amount]) => `<span aria-label="${label} ${amount}">${image(type)}<span>${label}</span> <b>${amount}</b></span>`).join('') +
      '</div><div class="shop-grid supplies">' +
      wares.filter((_, i) => !SHOP[i].skill).join('') +
      '</div><h2 class="skill-title">' +
      (campaign
        ? t('Umiejętności na całą kampanię', 'Skills for the whole campaign')
        : t('Umiejętności na ten poziom', 'Skills for this level')) +
      '</h2><div class="shop-grid skills">' +
      wares.filter((_, i) => SHOP[i].skill).join('') +
      '</div>' +
      back(),
    'store',
  )
}
function difficulty(id, paused = false, flag = null) {
  const { hp, ammo, dynamite } = DIFFICULTIES[id]
  const hearts = language === 'en' ? hp + ' hearts' : hp + (hp === 4 ? ' serca' : ' serc')
  const supplies =
    language === 'en'
      ? ammo + ' bullets  ·  ' + dynamite + ' sticks of dynamite'
      : ammo + (ammo === 30 ? ' nabojów' : ' naboje') + '  ·  ' + dynamite + (dynamite === 5 ? ' lasek' : ' laski') + ' dynamitu'
  return (
    '<div class="difficulty"><div class="choices" role="group" aria-label="' +
    t('Poziom trudności', 'Difficulty') +
    '">' +
    '<strong>' +
    t('Trudność', 'Difficulty') +
    '</strong>' +
    Object.entries(DIFFICULTIES)
      .map(
        ([key, mode]) =>
          '<button class="tab" data-act="mode-' +
          key +
          '" aria-pressed="' +
          (key === id) +
          '">' +
          t(mode.name) +
          '</button>',
      )
      .join('') +
    '</div><p>' +
    (paused
      ? t('Zmiana zadziała przy ponownym starcie lub na kolejnej trasie.', 'The change applies after a restart or on the next trail.')
      : flag
        ? hearts + '  ·  ' + t('Zachowujesz zapasy z chorągwi.', 'You keep the supplies from the flag.')
        : hearts + '  ·  ' + supplies) +
    '</p></div>'
  )
}
export function markup(app) {
  const { mode, save, sim, index, kind } = app,
    o = save.options
  const p = sim?.player
  const returnTitle = {
    test: t('Wróć do edytora', 'Back to the editor'),
    custom: t('Moje poziomy', 'My levels'),
    campaign: t('Menu główne', 'Main menu'),
  }[kind]
  switch (mode) {
    case 'menu':
      return (
        '<div class="title-screen"><div class="title-stack"><img alt="Złoty Szlak" class="brand" src="' +
        path('logo') +
        '"><nav>' +
        button(
          'play',
          image('badge') + (save.unlocked > 1 || app.continueFlag ? t('Kontynuuj', 'Continue') : t('Graj', 'Play')),
          'gold primary',
        ) +
        button('levels', t('Wybór poziomu', 'Choose level'), 'teal') +
        button('editor', t('Edytor poziomów', 'Level editor')) +
        button('library', t('Moje poziomy', 'My levels')) +
        '</nav><div class="title-row">' +
        round('settings', t('Ustawienia', 'Settings')) +
        round('help', t('Jak grać', 'How to play')) +
        round('mute', o.muted ? t('Włącz dźwięk', 'Sound on') : t('Wycisz dźwięk', 'Mute'), '', o.muted ? 'mute' : 'sound') +
        round('fullscreen', t('Pełny ekran', 'Full screen')) +
        languagePicker() +
        '</div></div><div class="title-extras">' +
        button('credits', '<svg aria-hidden="true" viewBox="0 0 24 24">' + paths.credits + '</svg> ' + t('Twórcy', 'Credits'), 'teal') +
        button('exit', '<svg aria-hidden="true" viewBox="0 0 24 24">' + paths.exit + '</svg> ' + t('Wyjdź', 'Exit'), 'red exitButton') +
        '</div>' +
        `<small class="game-version" aria-label="${t('Wersja gry', 'Game version')} ${gameVersion}">v ${
          language === 'en' ? gameVersion : gameVersion.replaceAll('.', ',')
        }</small></div>`
      )
    case 'credits':
      return credits()
    case 'license':
      return panel(
        t('Licencja gry', 'Game license'),
        '<div class="mit-text">' +
          license
            .trim()
            .split(/\r?\n\s*\r?\n/)
            .map((text) => '<p lang="en">' + escapeText(text) + '</p>')
            .join('') +
          '</div>' +
          back(),
        'license',
      )
    case 'farewell':
      return panel(
        t('Do zobaczenia!', 'See you!'),
        '<p>' + t('Możesz już zamknąć tę kartę.', 'You can close this tab now.') + '</p><div class="buttons">' +
          button('menu', t('Wróć do gry', 'Back to the game'), 'teal compact') +
          '</div>',
        '',
        false,
      )
    case 'heroes':
      return panel(
        t('Wybierz postać', 'Choose your hero'),
        '<p class="sub">' +
          (app.resumeFlag
            ? t('Powrót do chorągwi · ', 'Back to the flag · ')
            : t('Poziom {n} · ', 'Level {n} · ', { n: app.requested + 1 })) +
          t(levels[app.requested].name) +
          '</p><div class="heroes">' +
          ['cowboy', 'cowgirl']
            .map(
              (hero, i) =>
                '<button data-act="' +
                hero +
                '" class="heroCard"><canvas width="470" height="584" data-hero="' +
                hero +
                '"></canvas><b>' +
                (i ? 'Róża' : 'Bruno') +
                '</b><span>' +
                (i ? t('Kowbojka', 'Cowgirl') : t('Kowboj', 'Cowboy')) +
                '</span><small class="talent"><b>' +
                t(talents[hero][0], talents[hero][1]) +
                '</b> ' +
                t(talents[hero][2], talents[hero][3]) +
                '</small></button>',
            )
            .join('') +
          '</div>' +
          difficulty(o.difficulty, false, app.resumeFlag) +
          back(),
        'selection',
      )
    case 'levels': {
      const page = app.chapter ?? 0
      const first = page * chapterSize
      return panel(
        t('Wybór poziomu', 'Choose level'),
        '<div class="chapterNav choices" role="group" aria-label="' + t('Rozdziały', 'Chapters') + '"><h2>' +
          ['I', 'II', 'III', 'IV', 'V'][page] +
          ' · ' +
          t(chapters[page]) +
          '</h2>' +
          chapters
            .map(
              (chapter, i) =>
                '<button class="tab" data-act="chapter-' +
                i +
                '" aria-pressed="' +
                (i === page) +
                '" title="' +
                t(chapter) +
                '">' +
                (i * chapterSize + 1) +
                '–' +
                (i + 1) * chapterSize +
                '</button>',
            )
            .join('') +
          '</div><div class="cards">' +
          levels
            .slice(first, first + chapterSize)
            .map((l, offset) => {
              const i = first + offset
              const locked = i >= app.availableLevels,
                r = save.results[i]
              return (
                '<button class="level" data-act="level-' +
                i +
                '" ' +
                (locked ? 'disabled' : '') +
                '>' +
                image('vistas/' + backdrops[l.background], 'vista') +
                '<span class="number">' +
                (i + 1) +
                '</span>' +
                (locked ? image('lock', 'lock') : levelDiamonds(r)) +
                '<span class="cap">' +
                t(l.name) +
                '<small>' +
                (locked
                  ? t('Ukończ poziom {n}', 'Finish level {n}', { n: i })
                  : r
                    ? '★'.repeat(r.stars) + '  ·  ' + clock(r.time) + '  ·  ' + t('Skarby: {n}', 'Treasures: {n}', { n: r.treasures })
                    : t('Gotowy do gry', 'Ready to play')) +
                '</small></span></button>'
              )
            })
            .join('') +
          '</div>' +
          back(),
        'atlas',
      )
    }
    case 'play':
      return (
        round('pause', t('Pauza', 'Pause'), 'pauseButton') +
        (kind === 'test' ? button('leave', t('Wróć do edytora', 'Back to the editor'), 'compact editReturn') : '')
      )
    case 'pause':
      return panel(
        t('Pauza', 'Paused'),
        '<p class="sub">' +
          escapeText(t(sim.level.name)) +
          ' · ' +
          t(DIFFICULTIES[sim.difficulty].name) +
          '<br>' + t('Skarby', 'Treasures') + ' ' + p.treasures + '/' + sim.totalTreasures + ' · ' + t('Ratunki', 'Rescues') + ' ' + p.blessings +
          '</p><div class="stack">' +
          button('resume', t('Wznów grę', 'Resume'), 'teal') +
          button('restart', t('Zacznij od nowa', 'Restart')) +
          button('settings', t('Ustawienia', 'Settings')) +
          button('help', t('Jak grać', 'How to play')) +
          button('leave', returnTitle, 'red') +
          '</div>',
      )
    case 'settings': {
      const flip = (id, text, on) =>
        '<button data-act="opt-' +
        id +
        '" class="switch ' +
        (on ? 'on' : '') +
        '" aria-pressed="' +
        on +
        '">' +
        text +
        '</button>'
      const volume = (id, name) =>
        '<div class="setting"><span>' +
        name +
        '</span><input aria-label="' +
        name +
        '" type="range" min="0" max="100" step="5" data-option="' +
        id +
        '" value="' +
        o[id] +
        '"><output>' +
        o[id] +
        '%</output>' +
        flip(id + 'Off', o[id + 'Off'] ? t('Włącz', 'Unmute') : t('Wycisz', 'Mute'), !o[id + 'Off']) +
        '</div>'
      const setting = (id, title, b = t('Włączone', 'On'), a = t('Wyłączone', 'Off')) =>
        '<div class="setting"><span>' + title + '</span>' + flip(id, o[id] ? b : a, !!o[id]) + '</div>'
      return panel(
        t('Ustawienia', 'Settings'),
        '<div class="settings">' +
          volume('music', t('Muzyka', 'Music')) +
          volume('sfx', t('Efekty', 'Effects')) +
          setting('muted', t('Wyciszenie całości', 'Mute everything')) +
          setting('shake', t('Wstrząsy kamery', 'Camera shake')) +
          setting('particles', t('Liczba cząsteczek', 'Particles'), t('Pełna', 'Full'), t('Mała', 'Few')) +
          setting('hd', t('Rozdzielczość', 'Resolution'), '1920 × 1080', '1280 × 720') +
          '<div class="setting"><span>' +
          t('Pełny ekran', 'Full screen') +
          '</span><button class="switch on" data-act="fullscreen">' +
          t('Przełącz', 'Toggle') +
          '</button></div>' +
          '<div class="setting"><button class="unlockLevels" data-act="opt-allLevels" aria-pressed="' +
          o.allLevels +
          '"><span>' +
          t('Odblokuj wszystkie poziomy', 'Unlock all levels') +
          '</span><span aria-hidden="true" class="switch ' +
          (o.allLevels ? 'on">' + t('Włączone', 'On') : '">' + t('Wyłączone', 'Off')) +
          '</span></button></div></div>' +
          difficulty(o.difficulty, app.fromPanel === 'pause') +
          '<div class="buttons">' +
          button('reset-settings', t('Reset gry', 'Reset game'), 'red compact') +
          button('back', t('Wróć', 'Back'), 'teal compact') +
          '</div>',
        'options',
      )
    }
    case 'reset':
      return panel(
        t('Pełny reset gry', 'Full game reset'),
        '<p>' +
          t(
            'Wrócisz do poziomu 1 i ustawień początkowych. Utracisz wszystkie postępy, umiejętności, własne plansze i szkic edytora.',
            'You will go back to level 1 and the default settings. You will lose all progress, skills, your own levels and the editor draft.',
          ) +
          '</p><p><strong>' +
          t('Tej operacji nie można cofnąć.', 'This cannot be undone.') +
          '</strong></p>' +
          '<div class="buttons">' +
          button('cancel-reset', t('Anuluj', 'Cancel'), 'teal compact') +
          button('confirm-reset', t('Usuń dane gry', 'Delete game data'), 'red compact') +
          '</div>',
        'reset-options',
      )
    case 'help': {
      if (document.documentElement.classList.contains('touch-device')) {
        const gestures = [
          ['Ruch i bieg', 'Przesuń lewy drążek w bok. Wychyl go mocniej, żeby biec.'],
          ['Drabiny', 'Przesuń drążek w górę lub w dół.'],
          ['Skok', 'Dotknij przycisku skoku. Przytrzymaj go, żeby skoczyć wyżej.'],
          ['Zejście', 'Na pomoście wychyl drążek w dół i dotknij skoku.'],
          ['Strzał', 'Przytrzymaj strzał, żeby celować automatycznie. Możesz też dotknąć celu na planszy.'],
          ['Dynamit', 'Dotknij dynamitu, żeby nim rzucić. Wychyl drążek w dół i dotknij dynamitu, żeby położyć go na pękniętej skale i odkryć przejście.'],
          ['Sklep', 'Przy straganie dotknij sklepu. Za monety kupisz zapasy i umiejętności.'],
          ['Pauza', 'Dotknij dwóch kresek w prawym górnym rogu.'],
        ]
        const gesturesEn = [
          ['Move and run', 'Push the left stick sideways. Push it further to run.'],
          ['Ladders', 'Move the stick up or down.'],
          ['Jump', 'Tap the jump button. Hold it to jump higher.'],
          ['Drop down', 'On a ledge, point the stick down and tap jump.'],
          ['Shoot', 'Hold shoot to aim automatically. You can also tap a target on the screen.'],
          ['Dynamite', 'Tap dynamite to throw it. Point the stick down and tap dynamite to place it on a cracked rock and open a passage.'],
          ['Shop', 'At a stall, tap the shop. Coins buy supplies and skills.'],
          ['Pause', 'Tap the two bars in the top right corner.'],
        ]
        return panel(
          t('Jak grać', 'How to play'),
          '<dl class="gestures">' +
            (language === 'en' ? gesturesEn : gestures).map(([name, text]) => '<dt>' + name + '</dt><dd>' + text + '</dd>').join('') +
            '</dl>' +
            rules(true) +
            back(),
          'help',
        )
      }
      const rows = language === 'en' ? [
        ['Move and ladders', 'Arrows or WASD', 'Left stick or D-pad'],
        ['Run', 'Hold Shift', 'RT or RB'],
        ['Jump (Róża: again in mid-air)', 'Space', 'A'],
        ['Drop off a ledge', '↓ and Space', 'Down and A'],
        ['Shoot', 'X (auto-aim) or left mouse button', 'X'],
        ['Throw dynamite', 'C', 'B'],
        ['Place dynamite', '↓ and C', 'Down and B'],
        ['Shop', 'E, then keys 1–7', 'Y, then choose and A'],
        ['Pause', 'Esc or P', 'Start'],
        ['Full screen', 'F11', 'Button in the menu'],
      ] : [
        ['Ruch i drabiny', 'Strzałki lub WASD', 'Lewa gałka lub krzyżak'],
        ['Bieg', 'Przytrzymaj Shift', 'RT lub RB'],
        ['Skok (Róża: drugi raz w powietrzu)', 'Spacja', 'A'],
        ['Zejście z pomostu', '↓ i spacja', 'Dół i A'],
        ['Strzał', 'X (autocelowanie) lub lewy przycisk myszy', 'X'],
        ['Rzuć dynamit', 'C', 'B'],
        ['Połóż dynamit', '↓ i C', 'Dół i B'],
        ['Sklep', 'E, potem klawisze 1–7', 'Y, potem wybór i A'],
        ['Pauza', 'Esc lub P', 'Start'],
        ['Pełny ekran', 'F11', 'Przycisk w menu'],
      ]
      return panel(
        t('Jak grać', 'How to play'),
        '<table><thead><tr><th>' +
          t('Akcja', 'Action') +
          '</th><th>' +
          t('Klawiatura i mysz', 'Keyboard and mouse') +
          '</th><th>' +
          t('Pad', 'Gamepad') +
          '</th></tr></thead><tbody>' +
          rows.map((r) => '<tr>' + r.map((s) => '<td>' + s + '</td>').join('') + '</tr>').join('') +
          '</tbody></table>' +
          rules(false) +
          back(),
        'help',
      )
    }
    case 'shop':
      return shop(sim, kind === 'campaign')
    case 'results': {
      const nextLabel =
        index === levels.length - 1
          ? t('Finał', 'Finale')
          : index + 1 < app.availableLevels
            ? t('Następny poziom', 'Next level')
            : t('Wybór poziomu', 'Choose level')
      return panel(
        kind === 'test' ? t('Udany test!', 'Test passed!') : t('Poziom ukończony', 'Level complete'),
        '<p class="sub">' +
          escapeText(t(sim.level.name)) +
          ' · ' +
          t(DIFFICULTIES[sim.difficulty].name) +
          '</p><div class="stars">' +
          [1, 2, 3].map((n) => image('star', n > app.stars ? 'empty' : '')).join('') +
          '</div>' +
          diamondResult(sim, kind === 'campaign') +
          '<div class="stats">' +
          [
            [t('Czas', 'Time'), clock(sim.time)],
            [t('Skarby', 'Treasures'), p.treasures + ' / ' + sim.totalTreasures],
            [t('Sekrety', 'Secrets'), p.secrets],
            [t('Powroty', 'Retries'), sim.deaths],
          ]
            .map(([k, v]) => '<div><strong>' + v + '</strong>' + k + '</div>')
            .join('') +
          '</div><p>' +
          (app.stars === 3
            ? t('Trzy gwiazdki!', 'Three stars!')
            : (p.treasures * 2 < sim.totalTreasures
                ? t('Zbierz co najmniej połowę skarbów. ', 'Collect at least half of the treasure. ')
                : '') + (sim.deaths ? t('Przejdź trasę bez utraty życia.', 'Finish the trail without losing a life.') : '')) +
          '</p>' +
          '<div class="buttons">' +
          (kind === 'campaign' ? button('next', nextLabel, 'teal compact') : '') +
          button('restart', t('Jeszcze raz', 'Play again'), 'compact') +
          button('leave', returnTitle, 'compact') +
          '</div>',
        '',
        false,
      )
    }
    case 'ending': {
      const completed = save.results.filter((r) => r?.stars).length
      return panel(
        t('Koniec wyprawy', 'Journey complete'),
        image('badge', 'endBadge') +
          '<h2>' +
          t('Szlak znów jest bezpieczny!', 'The trail is safe again!') +
          '</h2><p>' +
          t('Herszt pokonany! ', 'The boss is defeated! ') +
          (completed === levels.length
            ? t('Za tobą wszystkie {n} poziomów.', 'You have finished all {n} levels.', { n: levels.length })
            : t('Ukończono {a} z {n} poziomów.', 'Finished {a} of {n} levels.', { a: completed, n: levels.length })) +
          '<br>' +
          t('Wróć po brakujące skarby albo zbuduj własną przygodę.', 'Come back for the missing treasure or build your own adventure.') +
          '</p><div class="stats"><div><strong>' +
          save.results.reduce((n, r) => n + (r?.stars || 0), 0) +
          ' / ' +
          levels.length * 3 +
          '</strong>' +
          t('Gwiazdki kampanii', 'Campaign stars') +
          '</div><div><strong>' +
          save.results.filter((r) => r?.vaultOpened).length +
          ' / ' +
          levels.length +
          '</strong>' +
          t('Odznaki 100%', '100% Badges') +
          '</div></div><div class="buttons">' +
          button('menu', t('Menu główne', 'Main menu'), 'teal compact') +
          button('levels', t('Wybór poziomu', 'Choose level'), 'compact') +
          '</div>',
        '',
        false,
      )
    }
    default:
      return ''
  }
}
export function paintHeroes(t) {
  for (const canvas of document.querySelectorAll('canvas[data-hero]')) {
    const c = canvas.getContext('2d')
    c.setTransform(1, 0, 0, 1, 0, 0)
    c.clearRect(0, 0, 470, 584)
    c.translate(235, 558)
    shadow(c, 0, 0, 276)
    puppet(c, canvas.dataset.hero, { dir: canvas.dataset.hero === 'cowboy' ? 1 : -1, menu: true }, t, 520)
  }
}
