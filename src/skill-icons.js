// Small stitched emblems for the shop. The other wares reuse the pickups from the level.
const fleck = (x, y, scale = 1) =>
  `<path transform="translate(${x} ${y}) scale(${scale})" fill="#fff6a2" stroke="#ad610d" stroke-width="1.4"
    d="M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10Z"/>`

const icons = {
  jump: `<g transform="rotate(-12 48 48)">
    <path d="M21 13Q36 22 58 13L51 53Q55 62 76 63Q90 62 90 76L14 76L20 55Z" fill="url(#jump-hide)"/>
    <path d="M20 13L23 7Q37 17 58 8L60 17Q44 26 19 21Z" fill="#ffb448"/>
    <path d="M24 22Q39 28 54 21L50 49L20 49Z" fill="#167769" stroke-width="2"/>
    <path d="M28 26L26 45M49 25L45 45M24 57Q41 52 52 61T84 70" fill="none" stroke="#ffe0a6" stroke-dasharray="3 4" stroke-width="2.3"/>
    <path d="M37 24L39 33L46 36L38 39L34 47L33 38L27 35L34 32Z" fill="#ffd46b" stroke-width="1.5"/>
    <path d="M16 45Q32 51 53 46L55 54Q30 58 17 52Z" fill="#a14a1d" stroke-width="2"/>
    <circle cx="35" cy="51" r="5" fill="#ffd255" stroke-width="2"/>
    <path d="M15 72L42 73Q62 80 90 73L89 80Q68 89 43 79H35L32 85L13 83Z" fill="#68321b"/>
    </g>
    <path d="M64 46L65 28L57 29L73 8L87 29H79L77 46Z" fill="#f3a52d" stroke="#844316"/>
    <path d="M70 36L71 22L67 23L73 14L80 25L75 24L73 36Z" fill="#fff1a4" stroke="none"/>
    ${fleck(86, 46, 0.65)}${fleck(9, 60, 0.8)}`,
  powder: `<g transform="rotate(-11 46 54)">
    <path d="M21 26Q8 50 21 79Q44 92 69 79Q83 50 69 26Z" fill="url(#powder-hide)"/>
    <path d="M33 31Q25 51 33 82M47 31L47 84M59 30Q66 50 59 83" fill="none" stroke="#64300f" stroke-width="2.5"/>
    <path d="M18 30Q44 41 72 30L75 39Q45 50 15 39ZM15 65Q45 77 75 65L72 75Q45 86 18 75Z" fill="#38636b" stroke-width="2.5"/>
    <path d="M21 34Q47 43 69 34M21 70Q47 79 69 70" fill="none" stroke="#dfdad0" stroke-dasharray="3 7" stroke-width="2.6"/>
    <ellipse cx="45" cy="26" rx="26" ry="8" fill="#f9bf66"/>
    <ellipse cx="45" cy="25" rx="20" ry="4" fill="#8f4e1f" stroke="none"/>
    <path d="M43 40L60 55L45 72L28 55Z" fill="#bd331a" stroke="#ffda91" stroke-width="2"/>
    <path d="M49 44L36 56H44L40 66L54 53L46 54Z" fill="#fff3b7" stroke="none"/>
    </g>
    <path d="M41 25Q42 3 62 17" stroke-width="6" fill="none"/>
    <path d="M41 24Q43 4 62 17" stroke-width="2" fill="none" stroke="#ffe5ae"/>
    <path d="M63 18L56 4L69 12L77 1L76 15L92 13L79 22L91 33L75 28L73 42L66 28L54 34L59 24L49 18Z" fill="#ff9d22" stroke="#a53e0e" stroke-width="2"/>
    <path d="M69 12L72 20L80 20L72 24L71 31L66 24L59 22L66 19Z" fill="#fff8b6" stroke="none"/>
    ${fleck(85, 49, 0.75)}`,
  frost: `<path d="M48 5L84 26L84 68L48 90L12 68L12 26Z" fill="url(#frost-ice)" stroke="#164f60" stroke-width="4"/>
    <path d="M48 5V48L12 27ZM48 48L84 26V68ZM48 48L48 90L12 68Z" fill="#cbffff" opacity=".23" stroke="none"/>
    <path d="M48 12L78 30V65L48 83L18 65V30Z" stroke="#d4ffff" fill="none" stroke-dasharray="3.5 5" stroke-width="2"/>
    ${Array.from(
      { length: 6 },
      (_, i) =>
        `<g transform="rotate(${i * 60} 48 48)" fill="none">
        <path d="M48 48V19M39 25L48 34L57 25" stroke="#1b617c" stroke-width="8"/>
        <path d="M48 48V19M39 25L48 34L57 25" stroke="#eeffff" stroke-width="5"/>
      </g>`,
    ).join('')}
    <path d="M48 38L57 43V53L48 58L39 53V43Z" fill="#ffc360" stroke="#18536d" stroke-width="2"/>
    <path d="M48 39L55 44L48 48L41 44Z" fill="#fffac4" stroke="none"/>
    ${fleck(17, 15, 0.95)}${fleck(82, 76, 0.8)}`,
  magnet: `<g transform="rotate(21 48 55)">
    <path d="M16 22H34V57A14 14 0 0 0 62 57V22H80V57A32 32 0 0 1 16 57Z" fill="url(#magnet-felt)"/>
    <path d="M21 36V57A27 27 0 0 0 75 57V35" stroke="#ffb593" stroke-width="2.4" stroke-dasharray="4 5" fill="none"/>
    <path d="M15 19H35V37H15ZM61 19H81V37H61Z" fill="#76a4a6"/>
    <path d="M18 22H32L18 33ZM64 22H78L64 33Z" fill="#f6f7df" stroke="none"/>
    </g>
    <circle cx="57" cy="17" r="14" fill="#db7b12" stroke="#803717" stroke-width="2.6"/>
    <circle cx="55" cy="15" r="12" fill="#ffce47" stroke="#fcef89" stroke-width="2"/>
    <path d="M55 5L58 12L65 12L60 17L61 24L55 20L49 24L50 17L45 12L52 12Z" fill="#d4730e" stroke="#9e480e" stroke-width="1.2"/>
    <path d="M55 6V16L46 12L52 12Z" fill="#fffcd1" stroke="none"/>
    ${fleck(82, 13, 0.75)}${fleck(49, 39)}${fleck(12, 21, 0.8)}`,
}

export function skillIcon(type) {
  return `<svg class="skill-icon" viewBox="0 0 96 96" aria-hidden="true" fill="none" stroke="#522812"
    stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round">
    <defs>
      <linearGradient id="${type}-hide" x2="95%" y2="10%"><stop stop-color="#90401a"/><stop offset=".46" stop-color="#eb9c4a"/><stop offset="1" stop-color="#8c421b"/></linearGradient>
      <linearGradient id="${type}-ice" x2="20%" y2="100%"><stop stop-color="#72e6f4"/><stop offset="1" stop-color="#125782"/></linearGradient>
      <linearGradient id="${type}-felt" x2="90%" y2="85%"><stop stop-color="#ff563a"/><stop offset="1" stop-color="#a81316"/></linearGradient>
    </defs>${icons[type]}</svg>`
}
