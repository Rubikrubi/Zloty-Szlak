import { levels, chapters, chapterSize } from './levels.js'
import { SHOP, DIFFICULTIES } from './sim.js'
import { path, backdrops, shadow } from './world.js'
import { puppet } from './puppets.js'
import { clock } from './stage.js'
import { skillIcon } from './skill-icons.js'
import license from '../LICENSE?raw'
import { version as gameVersion } from '../package.json'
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
    (back ? round('back', 'Wróć', 'closeButton', 'close') : '') +
    '<h1>' +
    title +
    '</h1>' +
    body +
    '</section></div>'
  )
}
const back = () => '<div class="buttons">' + button('back', 'Wróć', 'teal compact') + '</div>'
function credits() {
  return panel(
    'Twórcy',
    `<p class="byline">Złoty Szlak <span>·</span> © 2026 Rubikrubi</p>
    <p>Rubikrubi stworzył grę, kampanię i edytor poziomów z pomocą Codex.</p>
    <div class="credits-art">
      <section>
        <h2><svg aria-hidden="true" viewBox="0 0 32 32"><path d="M10 23V8l16-4v16M10 13l16-4"/><ellipse cx="6" cy="24" rx="4" ry="3"/><ellipse cx="22" cy="21" rx="4" ry="3"/></svg>Muzyka i dźwięk</h2>
        <p>Osiem oryginalnych partytur, brzmienia instrumentów i efekty powstały do tej gry. Web Audio odtwarza je bez zewnętrznych nagrań.</p>
        <strong>Licencja MIT</strong>
      </section>
      <section>
        <h2><svg aria-hidden="true" viewBox="0 0 32 32"><path d="M17 3a13 13 0 1 0 0 26c5 0-3-9 5-9h3C34 20 30 3 17 3Z"/><circle cx="10" cy="11" r="1.5"/><circle cx="17" cy="8" r="1.5"/><circle cx="23" cy="12" r="1.5"/><circle cx="8" cy="18" r="1.5"/></svg>Grafika i animacja</h2>
        <p>Lalki, dekoracje, rekwizyty i logo powstały z pomocą OpenAI imagegen. Ich wygląd nawiązuje do polskiej animacji poklatkowej.</p>
        <strong>Licencja MIT</strong>
      </section>
    </div>
    <p class="dependencies">Phaser, EventEmitter3 i Electron (Windows) · MIT<br>Rye, Alegreya i Nunito · SIL Open Font License 1.1</p>
    <div class="buttons">${button('license', 'Tekst licencji MIT', 'compact')}${button('back', 'Wróć', 'teal compact')}</div>`,
    'credits',
  )
}
function levelDiamonds(result) {
  const gems = Number.isInteger(result?.gems) ? Math.min(3, Math.max(0, result.gems)) : 0
  return `<span class="level-diamonds"><span aria-label="Diamenty ${gems} z 3">${image('gem')}${gems}/3</span>${
    result?.vaultOpened ? '<span aria-label="Odznaka 100%">' + image('medal') + '100%</span>' : ''
  }</span>`
}
function diamondResult(sim, campaign) {
  const total = campaign ? 3 : sim.totalGems
  if (!total) return ''
  return `<div class="diamond-result"><strong>${image('gem')}Diamenty ${sim.player.gems}/${total}</strong>${
    sim.vaultOpened ? '<strong>' + image('medal') + 'Odznaka 100%</strong>' : ''
  }</div>`
}
function rules(touch) {
  const action = touch ? 'przycisku akcji' : 'klawisza E lub przycisku Y na padzie'
  return `<div class="trail-rules">
    <p><b>Na szlaku</b> Przytrzymaj skok, żeby sięgnąć wyżej. Możesz skakać na rywali. Rozbijaj pęknięte skały dynamitem. Za monety kupisz zapasy i umiejętności. Chorągiew zapisuje postęp. Zdobywasz po gwiazdce za metę, połowę skarbów i przejście bez utraty życia.</p>
    <p><b>Diamentowe Błogosławieństwo</b> Każdy diament raz uratuje cię przed śmiercią lub upadkiem w przepaść. Wrócisz na bezpieczną platformę z jednym sercem. Zbierz 3 diamenty, by otworzyć skarbiec. Jest ukryty w piwnicy przed metą: wysadź pękniętą skałę dynamitem i zejdź po drabinie. Liczą się też zużyte. Przy bramie i skrzyni użyj ${action}, by zdobyć odznakę 100%.</p>
  </div>`
}
function shop(sim, campaign) {
  const p = sim.player
  const stock = [
    ['coin', 'Monety', p.coins],
    ['heart', 'Zdrowie', p.hp + '/' + p.maxHp],
    ['ammo', 'Naboje', p.ammo],
    ['dynamite', 'Dynamit', p.dynamite],
  ]
  const wares = SHOP.map((item, index) => {
    const { type, name, price, skill, description } = item
    const owned = skill && sim.skills[type]
    const full = type === 'heart' && p.hp >= p.maxHp
    const disabled = owned || full || p.coins < price
    const status = owned ? 'Kupiono' : full ? 'Pełne zdrowie' : ''
    const label = status || (disabled ? 'Za mało monet' : 'Kup')
    return `<button class="merch${owned ? ' acquired' : ''}" data-act="buy-${type}" ${disabled ? 'disabled' : ''}
      aria-label="${name}. ${description || ''} ${label}.${status ? '' : ' Cena w monetach ' + price + '.'}">
      <kbd aria-hidden="true">${index + 1}</kbd>
      ${skill ? skillIcon(type) : image(type)}
      <b>${name}</b>
      ${description ? '<small>' + description + '</small>' : ''}
      <span class="cost">${status || image('coin') + price}</span>
    </button>`
  })
  return panel(
    `<img class="merchant" src="${path('merchant')}" alt="Sprzedawca, stary kowboj">
      <span>Sklep na szlaku<small>Co ci podać, wędrowcze?</small></span>`,
    '<div class="purse" role="status">' +
      stock.map(([type, label, amount]) => `<span aria-label="${label} ${amount}">${image(type)}<span>${label}</span> <b>${amount}</b></span>`).join('') +
      '</div><div class="shop-grid supplies">' +
      wares.filter((_, i) => !SHOP[i].skill).join('') +
      '</div><h2 class="skill-title">Umiejętności' +
      (campaign ? ' na całą kampanię' : ' na ten poziom') +
      '</h2><div class="shop-grid skills">' +
      wares.filter((_, i) => SHOP[i].skill).join('') +
      '</div>' +
      back(),
    'store',
  )
}
function difficulty(id, paused = false, flag = null) {
  const { hp, ammo, dynamite } = DIFFICULTIES[id]
  return (
    '<div class="difficulty"><div class="choices" role="group" aria-label="Poziom trudności">' +
    '<strong>Trudność</strong>' +
    Object.entries(DIFFICULTIES)
      .map(
        ([key, mode]) =>
          '<button class="tab" data-act="mode-' +
          key +
          '" aria-pressed="' +
          (key === id) +
          '">' +
          mode.name +
          '</button>',
      )
      .join('') +
    '</div><p>' +
    (paused
      ? 'Zmiana zadziała przy ponownym starcie lub na kolejnej trasie.'
      : flag
        ? hp + (hp === 4 ? ' serca' : ' serc') + '  ·  Zachowujesz zapasy z chorągwi.'
        : hp +
          (hp === 4 ? ' serca' : ' serc') +
          '  ·  ' +
          ammo +
          (ammo === 30 ? ' nabojów' : ' naboje') +
          '  ·  ' +
          dynamite +
          (dynamite === 5 ? ' lasek' : ' laski') +
          ' dynamitu') +
    '</p></div>'
  )
}
export function markup(app) {
  const { mode, save, sim, index, kind } = app,
    o = save.options
  const p = sim?.player
  const returnTitle = { test: 'Wróć do edytora', custom: 'Moje poziomy', campaign: 'Menu główne' }[kind]
  switch (mode) {
    case 'menu':
      return (
        '<div class="title-screen"><div class="title-stack"><img alt="Złoty Szlak" class="brand" src="' +
        path('logo') +
        '"><nav>' +
        button('play', image('badge') + (save.unlocked > 1 || app.continueFlag ? 'Kontynuuj' : 'Graj'), 'gold primary') +
        button('levels', 'Wybór poziomu', 'teal') +
        button('editor', 'Edytor poziomów') +
        button('library', 'Moje poziomy') +
        '</nav><div class="title-row">' +
        round('settings', 'Ustawienia') +
        round('help', 'Jak grać') +
        round('mute', o.muted ? 'Włącz dźwięk' : 'Wycisz dźwięk', '', o.muted ? 'mute' : 'sound') +
        round('fullscreen', 'Pełny ekran') +
        '</div></div><div class="title-extras">' +
        button('credits', '<svg aria-hidden="true" viewBox="0 0 24 24">' + paths.credits + '</svg> Twórcy', 'teal') +
        button('exit', '<svg aria-hidden="true" viewBox="0 0 24 24">' + paths.exit + '</svg> Wyjdź', 'red exitButton') +
        '</div>' +
        `<small class="game-version" aria-label="Wersja gry ${gameVersion}">v ${gameVersion.replaceAll('.', ',')}</small></div>`
      )
    case 'credits':
      return credits()
    case 'license':
      return panel(
        'Licencja gry',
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
        'Do zobaczenia!',
        '<p>Możesz już zamknąć tę kartę.</p><div class="buttons">' +
          button('menu', 'Wróć do gry', 'teal compact') +
          '</div>',
        '',
        false,
      )
    case 'heroes':
      return panel(
        'Wybierz postać',
        '<p class="sub">' +
          (app.resumeFlag ? 'Powrót do chorągwi · ' : 'Poziom ' + (app.requested + 1) + ' · ') +
          levels[app.requested].name +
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
                (i ? 'Kowbojka' : 'Kowboj') +
                '</span></button>',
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
        'Wybór poziomu',
        '<div class="chapterNav choices" role="group" aria-label="Rozdziały"><h2>' +
          ['I', 'II', 'III', 'IV', 'V'][page] +
          ' · ' +
          chapters[page] +
          '</h2>' +
          chapters
            .map(
              (chapter, i) =>
                '<button class="tab" data-act="chapter-' +
                i +
                '" aria-pressed="' +
                (i === page) +
                '" title="' +
                chapter +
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
                l.name +
                '<small>' +
                (locked
                  ? 'Ukończ poziom ' + i
                  : r
                    ? '★'.repeat(r.stars) + '  ·  ' + clock(r.time) + '  ·  ' + r.treasures + ' skarbów'
                    : 'Gotowy do gry') +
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
        round('pause', 'Pauza', 'pauseButton') +
        (kind === 'test' ? button('leave', 'Wróć do edytora', 'compact editReturn') : '')
      )
    case 'pause':
      return panel(
        'Pauza',
        '<p class="sub">' +
          escapeText(sim.level.name) +
          ' · ' +
          DIFFICULTIES[sim.difficulty].name +
          '<br>Skarby ' + p.treasures + '/' + sim.totalTreasures + ' · Ratunki ' + p.blessings +
          '</p><div class="stack">' +
          button('resume', 'Wznów grę', 'teal') +
          button('restart', 'Zacznij od nowa') +
          button('settings', 'Ustawienia') +
          button('help', 'Jak grać') +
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
        flip(id + 'Off', o[id + 'Off'] ? 'Włącz' : 'Wycisz', !o[id + 'Off']) +
        '</div>'
      const setting = (id, title, b = 'Włączone', a = 'Wyłączone') =>
        '<div class="setting"><span>' + title + '</span>' + flip(id, o[id] ? b : a, !!o[id]) + '</div>'
      return panel(
        'Ustawienia',
        '<div class="settings">' +
          volume('music', 'Muzyka') +
          volume('sfx', 'Efekty') +
          setting('muted', 'Wyciszenie całości') +
          setting('shake', 'Wstrząsy kamery') +
          setting('particles', 'Liczba cząsteczek', 'Pełna', 'Mała') +
          setting('hd', 'Rozdzielczość', '1920 × 1080', '1280 × 720') +
          '<div class="setting"><span>Pełny ekran</span><button class="switch on" data-act="fullscreen">Przełącz</button></div>' +
          '<div class="setting"><button class="unlockLevels" data-act="opt-allLevels" aria-pressed="' +
          o.allLevels +
          '"><span>Odblokuj wszystkie poziomy</span><span aria-hidden="true" class="switch ' +
          (o.allLevels ? 'on">Włączone' : '">Wyłączone') +
          '</span></button></div></div>' +
          difficulty(o.difficulty, app.fromPanel === 'pause') +
          '<div class="buttons">' +
          button('reset-settings', 'Reset gry', 'red compact') +
          button('back', 'Wróć', 'teal compact') +
          '</div>',
        'options',
      )
    }
    case 'reset':
      return panel(
        'Pełny reset gry',
        '<p>Wrócisz do poziomu 1 i ustawień początkowych. Utracisz wszystkie postępy, umiejętności, własne plansze i szkic edytora.</p>' +
          '<p><strong>Tej operacji nie można cofnąć.</strong></p>' +
          '<div class="buttons">' +
          button('cancel-reset', 'Anuluj', 'teal compact') +
          button('confirm-reset', 'Usuń dane gry', 'red compact') +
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
        return panel(
          'Jak grać',
          '<dl class="gestures">' +
            gestures.map(([name, text]) => '<dt>' + name + '</dt><dd>' + text + '</dd>').join('') +
            '</dl>' +
            rules(true) +
            back(),
          'help',
        )
      }
      const rows = [
        ['Ruch i drabiny', 'Strzałki lub WASD', 'Lewa gałka lub krzyżak'],
        ['Bieg', 'Przytrzymaj Shift', 'RT lub RB'],
        ['Skok', 'Spacja', 'A'],
        ['Zejście z pomostu', '↓ i spacja', 'Dół i A'],
        ['Strzał', 'X (autocelowanie) lub lewy przycisk myszy', 'X'],
        ['Rzuć dynamit', 'C', 'B'],
        ['Połóż dynamit', '↓ i C', 'Dół i B'],
        ['Sklep', 'E, potem klawisze 1–7', 'Y, potem wybór i A'],
        ['Pauza', 'Esc lub P', 'Start'],
        ['Pełny ekran', 'F11', 'Przycisk w menu'],
      ]
      return panel(
        'Jak grać',
        '<table><thead><tr><th>Akcja</th><th>Klawiatura i mysz</th><th>Pad</th></tr></thead><tbody>' +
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
        index === levels.length - 1 ? 'Finał' : index + 1 < app.availableLevels ? 'Następny poziom' : 'Wybór poziomu'
      return panel(
        kind === 'test' ? 'Udany test!' : 'Poziom ukończony',
        '<p class="sub">' +
          escapeText(sim.level.name) +
          ' · ' +
          DIFFICULTIES[sim.difficulty].name +
          '</p><div class="stars">' +
          [1, 2, 3].map((n) => image('star', n > app.stars ? 'empty' : '')).join('') +
          '</div>' +
          diamondResult(sim, kind === 'campaign') +
          '<div class="stats">' +
          [
            ['Czas', clock(sim.time)],
            ['Skarby', p.treasures + ' / ' + sim.totalTreasures],
            ['Sekrety', p.secrets],
            ['Powroty', sim.deaths],
          ]
            .map(([k, v]) => '<div><strong>' + v + '</strong>' + k + '</div>')
            .join('') +
          '</div><p>' +
          (app.stars === 3
            ? 'Trzy gwiazdki!'
            : (p.treasures * 2 < sim.totalTreasures ? 'Zbierz co najmniej połowę skarbów. ' : '') +
              (sim.deaths ? 'Przejdź trasę bez utraty życia.' : '')) +
          '</p>' +
          '<div class="buttons">' +
          (kind === 'campaign' ? button('next', nextLabel, 'teal compact') : '') +
          button('restart', 'Jeszcze raz', 'compact') +
          button('leave', returnTitle, 'compact') +
          '</div>',
        '',
        false,
      )
    }
    case 'ending': {
      const completed = save.results.filter((r) => r?.stars).length
      return panel(
        'Koniec wyprawy',
        image('badge', 'endBadge') +
          '<h2>Szlak znów jest bezpieczny!</h2><p>Herszt pokonany! ' +
          (completed === levels.length
            ? 'Za tobą wszystkie ' + levels.length + ' poziomów.'
            : 'Ukończono ' + completed + ' z ' + levels.length + ' poziomów.') +
          '<br>Wróć po brakujące skarby albo zbuduj własną przygodę.</p><div class="stats"><div><strong>' +
          save.results.reduce((n, r) => n + (r?.stars || 0), 0) +
          ' / ' +
          levels.length * 3 +
          '</strong>Gwiazdki kampanii</div><div><strong>' +
          save.results.filter((r) => r?.vaultOpened).length +
          ' / ' +
          levels.length +
          '</strong>Odznaki 100%</div></div><div class="buttons">' +
          button('menu', 'Menu główne', 'teal compact') +
          button('levels', 'Wybór poziomu', 'compact') +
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
