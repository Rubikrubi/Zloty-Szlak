// Original score for Złoty Szlak. One token is a bar: chord degree followed
// by eight swung eighth-notes. Dashes sustain, dots breathe, ! is the leading
// tone below the tonic, a/b are a tenth and eleventh. No external samples.
const scores = {
  menu: [
    'Droga na Zachód',
    67,
    102,
    'major',
    0.16,
    'whistle',
    `
    1:3-5-6-53  1:2-1---.3  4:4-6-8-76  1:5---3-.5
    2:6-4-2-34  5:5-2-7-65  1:3-5-8---  5:7--65-.2
    4:4-6-8-9-  4:a-86--.4  1:5-3-2-13  6:6--53--.
    2:4-26--.4  5:5-7-9-87  1:8-53--.2  1:1-----..`,
  ],
  0: [
    'Poranna rosa',
    62,
    108,
    'major',
    0.12,
    'banjo',
    `
    1:1-35--32  1:3--51--.  4:6-68-564  5:2-57--.2
    1:3-58--53  6:6-85-321  4:4-46--54  5:5---2-.3
    6:6-18--76  4:4-6-a-86  1:5-35-853  5:2-57--.9
    4:8-64--34  5:7-57-297  1:8-53-521  1:3-1---..`,
  ],
  1: [
    'Ostre skały',
    57,
    118,
    'minor',
    0.07,
    'reed',
    `
    1:1--.35-6  1:5-3-1--.  7:7-42--34  6:3--.6--.
    4:4-68--64  1:5--325-3  5:2--.!2-5  5:!---2-..
    6:6-68--a8  7:9-7-4-27  1:8-35--31  1:5--.8-..
    4:6-64--32  5:5--2!--2  1:3-11--53  1:1----..!`,
  ],
  2: [
    'Złota żyła',
    64,
    83,
    'minor',
    0.02,
    'guitar',
    `
    1:1---5--3  1:2-1---..  6:3---6-58  3:7-----..
    4:4--.6--4  1:5-3---2-  2:4--.2--.  5:!-----..
    1:8---3-58  7:9-7---..  6:6---3--5  3:7-53--..
    4:4-68---4  5:5--.2--!  1:1---5--3  1:1-------`,
  ],
  3: [
    'Na rynku',
    60,
    127,
    'major',
    0.21,
    'piano',
    `
    1:3-535-18  6:6-356--.  2:4-624-68  5:7-259-.7
    1:8-53-121  6:3-68-653  2:2-46.864  5:5-72--..
    4:6-48-6a8  4:6-54--.6  1:5-38-53-  6:6-18--.6
    2:4-26-424  5:5-79.297  1:8-35-831  1:5-1-..12`,
  ],
  4: [
    'Ostatni promień',
    65,
    87,
    'major',
    0.1,
    'reed',
    `
    1:5---3-21  3:3-----..  4:4---6-58  1:5----.3-
    6:6--.8-76  4:4-3-4---  2:2---4-62  5:5-----..
    4:6-8-a--9  1:8---5-.3  6:6--.3-21  3:7---5-..
    4:6-4---8-  5:7-5-2--7  1:8-53----  1:1-----..`,
  ],
  5: [
    'Nocna warta',
    62,
    112,
    'minor',
    0.04,
    'guitar',
    `
    1:1-1--531  1:3-5--8-.  4:4-4--684  5:5--.2--!
    1:1-3--581  7:2-4--972  6:3-6--853  5:2--.!--.
    4:4-68---6  1:5-38---5  7:7-49---7  6:6-38---6
    4:4-6-8-64  5:5-2-!-52  1:3-15-831  1:1---..5-`,
  ],
  boss: [
    'Pióro herszta',
    66,
    138,
    'minor',
    0,
    'brass',
    `
    1:1-1.5531  6:6-6.3386  4:4-4.6846  5:5-2-!--.
    1:1358--53  3:357a--75  4:468b--86  5:5252!--.
    6:6-38.863  7:7-49.974  1:8-35.853  1:5-18.531
    4:4-48-684  6:6-68-653  5:5252!25!  1:1-118-5-`,
  ],
}

const major = [0, 2, 4, 5, 7, 9, 11],
  minor = [0, 2, 3, 5, 7, 8, 10]
function arrange([name, root, bpm, mode, swing, lead, notation]) {
  const scale = mode === 'major' ? major : minor
  const pitch = (i) => root + scale[(i + 7) % 7] + 12 * Math.floor(i / 7)
  const bars = notation
    .trim()
    .split(/\s+/)
    .map((token) => {
      const [degree, notes] = token.split(':'),
        d = Number(degree) - 1
      if (notes.length !== 8) throw new Error('Niepełny takt w utworze „' + name + '”')
      const chord = [pitch(d), pitch(d + 2), pitch(d + 4)]
      if (mode === 'minor' && d === 4) chord[1]++
      const melody = Array.from(notes, (c, i) => {
        if (c === '.' || c === '-') return null
        let n = 1
        while (notes[i + n] === '-') n++
        return [c === '!' ? root - 1 : pitch(parseInt(c, 12) - 1), n]
      })
      return { chord, melody }
    })
  return { name, root, bars, eighth: 30 / bpm, swing, lead }
}
const songs = Object.fromEntries(Object.entries(scores).map(([k, v]) => [k, arrange(v)]))
const hz = (note) => 440 * 2 ** ((note - 69) / 12)
const unit = (v) => Math.max(0, Math.min(1, Number(v) || 0))
const TAU = Math.PI * 2

// Short strings use a dispersive delay line. Each note has a short pick
// transient followed by the resonant body, cached once at each pitch.
function makeString(ctx, kind, note) {
  const rate = 24000,
    bass = kind === 'bass',
    bright = kind === 'banjo',
    piano = kind === 'piano'
  const seconds = bass ? 1.35 : bright ? 0.92 : 1.75
  const buffer = ctx.createBuffer(1, Math.floor(rate * seconds), rate)
  const a = buffer.getChannelData(0),
    frequency = hz(note)
  const period = rate / frequency,
    delay = Math.floor(period - 0.5),
    fraction = period - 0.5 - delay
  const decay = bright ? 0.982 : bass ? 0.993 : piano ? 0.997 : 0.995
  let seed = 127 * note + 7,
    filtered = 0
  for (let i = 0; i < delay + 2; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    filtered = filtered * 0.56 + (seed / 2147483648 - 1) * 0.44
    const p = (TAU * i) / period
    a[i] =
      Math.sin(p) * 0.49 +
      Math.sin(2 * p) * 0.15 +
      Math.sin(3 * p) * 0.07 +
      filtered * (bass ? 0.1 : bright ? 0.77 : 0.43)
  }
  for (let i = delay + 2; i < a.length; i++) {
    const tap = i - delay
    a[i] = decay * 0.5 * (a[tap - 1] + a[tap] * (1 - fraction) + a[tap - 2] * fraction)
  }
  if (piano) {
    for (let i = 0; i < a.length; i++) {
      const t = i / rate
      a[i] =
        a[i] * 0.63 +
        0.23 * Math.sin(TAU * frequency * 1.0018 * t) * Math.exp(-2.2 * t) +
        0.11 * Math.sin(TAU * frequency * 2.008 * t) * Math.exp(-6 * t)
    }
  }
  return buffer
}

const waves = {
  whistle: [1, 0.11, 0.041, 0.016],
  reed: [1, 0.39, 0.22, 0.11, 0.06, 0.025, 0.02],
  brass: [1, 0.57, 0.34, 0.19, 0.16, 0.12, 0.08, 0.04, 0.02],
  bell: [1, 0.34, 0.05, 0.09, 0.08],
}

export class Soundtrack {
  constructor() {
    this.ctx = null
    this.volumes = [0.6, 0.8]
    this.track = 'menu'
    this.paused = false
    this.position = 0
    this.samples = new Map()
    this.waves = {}
    this.foot = 0
  }

  unlock() {
    if (!this.ctx) {
      const Context = globalThis.AudioContext || globalThis.webkitAudioContext
      if (!Context) return
      try {
        this.init(new Context({ latencyHint: 'interactive' }))
      } catch {
        return
      }
    }
    // Safari leaves the context 'interrupted' after calls or app switches.
    if (this.ctx.state !== 'running' && this.ctx.state !== 'closed') this.ctx.resume().catch(() => {})
    if (!this.timer) this.timer = setInterval(() => this.schedule(), 45)
    this.schedule()
  }

  init(ctx) {
    this.ctx = ctx
    const master = ctx.createDynamicsCompressor()
    master.threshold.value = -12
    master.knee.value = 9
    master.ratio.value = 3.5
    master.attack.value = 0.003
    master.release.value = 0.13
    master.connect(ctx.destination)
    this.music = ctx.createGain()
    this.effects = ctx.createGain()
    this.music.gain.value = this.volumes[0]
    this.effects.gain.value = this.volumes[1]
    this.music.connect(master)
    this.effects.connect(master)
    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const white = this.noise.getChannelData(0)
    let seed = 6523
    for (let i = 0; i < white.length; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      white[i] = seed / 2147483648 - 1
    }
    for (const [name, coeff] of Object.entries(waves)) {
      this.waves[name] = ctx.createPeriodicWave(new Float32Array(coeff.length + 1), new Float32Array([0, ...coeff]))
    }
    this.openStage()
  }

  openStage() {
    const c = this.ctx
    if (!c) return
    if (this.stage) {
      const old = this.stage
      old.gain.setTargetAtTime(0, c.currentTime, 0.022)
      setTimeout(() => old.disconnect(), 250)
    }
    this.stage = c.createGain()
    this.stage.gain.value = 1
    this.stage.connect(this.music)
    this.channels = {}
    for (const [name, pan] of [
      ['left', -0.39],
      ['right', 0.43],
      ['center', 0],
    ]) {
      const voice = c.createStereoPanner()
      voice.pan.value = pan
      voice.connect(this.stage)
      this.channels[name] = voice
    }
    // Two soft, differently timed reflections create a small wooden stage.
    for (const [t, gain, pan] of [
      [0.118, 0.16, -0.6],
      [0.231, 0.095, 0.64],
    ]) {
      const d = c.createDelay(0.4),
        filter = c.createBiquadFilter(),
        level = c.createGain(),
        side = c.createStereoPanner()
      d.delayTime.value = t
      filter.frequency.value = 2050
      level.gain.value = gain
      side.pan.value = pan
      this.channels.center.connect(d).connect(filter).connect(level).connect(side).connect(this.stage)
    }
    this.next = c.currentTime + 0.035
  }

  setVolume(music, sfx) {
    this.volumes = [unit(music), unit(sfx)]
    if (!this.ctx) return
    const t = this.ctx.currentTime
    this.music.gain.setTargetAtTime(this.volumes[0], t, 0.012)
    this.effects.gain.setTargetAtTime(this.volumes[1], t, 0.012)
  }

  play(track) {
    if (!Object.hasOwn(songs, track) || track === this.track) return
    this.track = track
    this.position = 0
    this.openStage()
  }
  pause(paused) {
    if (!!paused === this.paused) return
    this.paused = !!paused
    this.openStage()
  }

  schedule() {
    const c = this.ctx
    if (!c || this.paused || c.state !== 'running') return
    const score = songs[this.track],
      now = c.currentTime
    if (this.next < now - 0.06) this.next = now + 0.018
    while (this.next < now + 0.19) {
      const step = this.position++
      const dt = score.eighth * (1 + (step % 2 ? -1 : 1) * score.swing)
      if (this.volumes[0] > 0.0001) this.barStep(score, step, Math.max(this.next, now + 0.003))
      this.next += dt
    }
  }

  envelope(source, bus, time, duration, volume, attack = 0.005, release = 0.06) {
    const g = this.ctx.createGain()
    const stop = time + duration
    g.gain.setValueAtTime(0, time)
    const peak = time + Math.min(attack, duration * 0.55)
    g.gain.linearRampToValueAtTime(volume, peak)
    g.gain.setValueAtTime(volume, Math.max(peak, stop - release))
    g.gain.exponentialRampToValueAtTime(0.00008, stop)
    source.connect(g).connect(bus)
    return stop + 0.006
  }

  pluck(kind, note, time, duration, volume, bus) {
    const key = kind + note
    if (!this.samples.has(key)) this.samples.set(key, makeString(this.ctx, kind, note))
    const node = this.ctx.createBufferSource()
    node.buffer = this.samples.get(key)
    node.playbackRate.value = 0.999 + Math.sin(note * 13 + time) * 0.0015
    const stop = this.envelope(node, bus, time, Math.min(duration, node.buffer.duration), volume, 0.002, 0.095)
    node.start(time)
    node.stop(stop)
  }

  tone(kind, from, to, time, duration, volume, bus = this.effects, attack = 0.004, release = duration * 0.72) {
    const osc = this.ctx.createOscillator()
    if (this.waves[kind]) osc.setPeriodicWave(this.waves[kind])
    else osc.type = kind
    osc.frequency.setValueAtTime(from, time)
    if (from !== to) osc.frequency.exponentialRampToValueAtTime(to, time + duration)
    const stop = this.envelope(osc, bus, time, duration, volume, attack, release)
    osc.start(time)
    osc.stop(stop)
    return osc
  }

  rustle(time, duration, volume, freq, q = 0.8, bus = this.effects, filterType = 'bandpass') {
    const node = this.ctx.createBufferSource(),
      filter = this.ctx.createBiquadFilter()
    node.buffer = this.noise
    filter.type = filterType
    filter.frequency.value = freq
    filter.Q.value = q
    node.connect(filter)
    const stop = this.envelope(filter, bus, time, duration, volume, 0.002, duration * 0.8)
    node.start(time, (time * 17.314) % Math.max(0.001, 1 - duration))
    node.stop(stop)
  }

  sing(kind, note, t, dur, volume, bus = this.channels.center) {
    if (!this.waves[kind]) {
      this.pluck(kind, note, t, dur + 0.12, volume * 1.6, bus)
      return
    }
    const f = hz(note)
    const voice = this.tone(kind, f, f, t, dur, volume, bus, 0.039, 0.127)
    voice.detune.setValueAtTime(kind === 'whistle' ? -58 : -21, t)
    voice.detune.linearRampToValueAtTime(0, t + Math.min(dur * 0.42, 0.072))
    if (dur > 0.27) {
      for (let d = 0.13; d < dur; d += 0.021)
        voice.detune.linearRampToValueAtTime(Math.sin(d * TAU * 5.2) * Math.min(12, d * 19), t + d)
    }
    if (kind !== 'bell') this.rustle(t, 0.079, 0.011, kind === 'whistle' ? 3400 : 1760, 0.7, bus)
  }

  barStep(score, step, t) {
    const bar = Math.floor(step / 8),
      beat = step % 8,
      part = Math.floor(bar / 16) % 4
    const { chord, melody } = score.bars[bar % 16]
    const { left, right, center } = this.channels,
      e = score.eighth
    const boss = this.track === 'boss',
      mine = this.track === 2,
      town = this.track === 3
    const driving = boss || this.track === 5 || this.track === 1
    const quiet = mine || this.track === 4
    const fill = bar % 8 === 7,
      pick = part === 1 || part === 3
    const root = chord[0]
    let bass = root - 24
    if (bass < 35) bass += 12
    const notes = chord.map((n) => (n > 71 ? n - 24 : n - 12)).sort((a, b) => a - b)
    const voice = town ? 'piano' : boss ? 'banjo' : 'guitar'
    if (beat === 0 || beat === 4 || (driving && beat === 6)) {
      const fifth = beat === 4
      this.pluck('bass', bass + (fifth ? (bass > 42 ? -5 : 7) : 0), t, e * (driving ? 1.85 : 2.9), 0.244, center)
      if (!quiet || part === 2) this.tone('sine', 125, 49, t, 0.113, 0.082, center)
    }
    if ((beat === 2 || beat === 6) && (!quiet || pick)) {
      for (let i = 0; i < 3; i++) {
        this.pluck(voice, notes[i], t + 0.009 * i, e * (town ? 1.1 : 1.68), 0.083 - 0.009 * i, left)
      }
      this.rustle(t, 0.087, 0.067, 1320, 0.86, right)
      if (driving) this.tone('triangle', 181, 118, t, 0.097, 0.045, right)
    }
    if (beat % 2 === 1 && (!quiet || fill || pick)) this.rustle(t, 0.052, 0.025, 5370, 0.49, right)
    if (fill && beat >= 5 && driving) this.rustle(t, 0.082, 0.054, 900 + beat * 160, 0.4, left)
    const pattern = pick ? [0, 2, 1, 2, 0, 1, 2, 1] : [0, 1, 2, 1, 0, 2, 1, 2]
    if ((quiet || pick || beat % 4 === 1 || beat === 7) && !(beat === 7 && fill)) {
      const n = notes[pattern[beat]] + (pick && beat % 4 === 3 ? 12 : 0)
      this.pluck(town ? 'piano' : pick && !quiet ? 'banjo' : 'guitar', n, t + 0.016, e * 2.64, 0.077, right)
    }
    const note = melody[beat]
    if (!note) return
    // Second and fourth passes trade the melody with answering instruments.
    const other = score.lead === 'whistle' || score.lead === 'reed' ? 'banjo' : 'reed'
    const timbre =
      part === 1
        ? other
        : part === 2
          ? boss
            ? 'reed'
            : 'whistle'
          : part === 3 && bar % 8 < 4
            ? 'guitar'
            : score.lead
    const [pitch, length] = note
    const duration = e * (length + (length % 2 ? (beat % 2 ? -1 : 1) * score.swing : 0)) * 0.93
    const gain = (timbre === 'whistle' ? 0.078 : timbre === 'brass' ? 0.105 : 0.097) * (beat % 2 ? 0.87 : 1)
    this.sing(timbre, pitch + (timbre === 'whistle' && pitch < 62 ? 12 : 0), t, duration, gain)
    if ((part === 2 || town || boss) && length > 1 && bar % 4 !== 3)
      this.pluck('guitar', pitch - 12, t + 0.017, duration, 0.092, left)
  }

  sfx(name) {
    if (!this.ctx || this.volumes[1] === 0) return
    const t = this.ctx.currentTime + 0.003
    const tone = (kind, from, to, dur, volume, offset = 0) => this.tone(kind, from, to, t + offset, dur, volume)
    const noise = (freq, dur, volume, offset = 0, q = 0.8, low = false) =>
      this.rustle(t + offset, dur, volume, freq, q, this.effects, low ? 'lowpass' : 'bandpass')
    const hit = (f, v, d = 0) => {
      tone('triangle', f, f * 0.69, 0.059, v, d)
      noise(f * 4, 0.051, v * 0.77, d, 1.3)
    }
    const chime = (midi, spacing, dur = 0.22, volume = 0.124, delay = 0) => {
      midi.forEach((note, i) => {
        const f = hz(note),
          offset = i * spacing + delay
        tone('bell', f, f * 0.999, dur, volume, offset)
        tone('sine', f * 2.013, f * 2.004, dur * 0.49, volume * 0.2, offset)
      })
    }
    switch (name) {
      case 'step': {
        const d = this.foot++ % 2 ? 1 : 0.88
        noise(732 * d, 0.089, 0.092, 0, 0.7)
        tone('sine', 142 * d, 72, 0.086, 0.073)
        noise(2650, 0.05, 0.024, 0.021)
        break
      }
      case 'jump':
        this.tone('whistle', 195, 463, t, 0.159, 0.097, this.effects, 0.012, 0.104)
        noise(917, 0.124, 0.062)
        break
      case 'land':
        tone('sine', 140, 52, 0.136, 0.143)
        noise(441, 0.162, 0.188, 0, 0.72, true)
        noise(1737, 0.124, 0.061, 0.012)
        break
      case 'shoot':
      case 'enemyShoot': {
        const v = name === 'shoot' ? 1 : 0.71
        noise(3100 * v, 0.066, 0.288 * v)
        tone('triangle', 213 * v, 52, 0.141, 0.217 * v)
        noise(930 * v, 0.207, 0.335 * v, 0, 0.61, true)
        noise(752, 0.17, 0.082 * v, 0.102)
        break
      }
      case 'reload':
        for (const [offset, f] of [
          [0, 775],
          [0.083, 982],
          [0.194, 1144],
          [0.38, 822],
          [0.49, 1113],
          [0.58, 651],
        ]) {
          hit(f, 0.072, offset)
          noise(3260, 0.063, 0.071, offset + 0.014, 1.3)
        }
        break
      case 'hatchet':
        noise(1540, .28, .17, 0, .6)
        tone('sine', 510, 165, .31, .092)
        noise(780, .19, .13, .17, .7)
        break
      case 'throw':
        noise(1260, 0.181, 0.113, 0, 0.51)
        tone('sine', 388, 174, 0.19, 0.075)
        noise(5610, 0.415, 0.059, 0.073, 0.27)
        break
      case 'explode':
        noise(2820, 0.103, 0.293)
        noise(1260, 0.51, 0.44, 0.012, 0.43, true)
        noise(436, 0.85, 0.58, 0.008, 0.69, true)
        tone('sine', 146, 38, 0.526, 0.32)
        tone('triangle', 89, 34, 0.613, 0.177, 0.084)
        for (let i = 0; i < 5; i++) hit(375 + i * 47, 0.056, 0.186 + i * i * 0.025)
        break
      case 'coin':
        chime([83, 88], 0.067, 0.159, 0.106)
        break
      case 'blessing':
        chime([95, 92, 88, 81, 88, 93], .068, .29, .11)
        break
      case 'gem':
        chime([81, 88, 92, 95], 0.058, 0.253, 0.107)
        break
      case 'vaultEnter':
      case 'vaultLeave':
      case 'open':
        hit(328, 0.165)
        noise(911, 0.209, 0.11, 0.041)
        tone('triangle', 137, 291, 0.196, 0.073, 0.018)
        hit(491, 0.113, 0.139)
        break
      case 'vaultChest':
      case 'chest':
        this.sfx('open')
        ;[67, 71, 74, 79, 83, 86].forEach((n, i) =>
          this.pluck('banjo', n, t + 0.197 + i * 0.072, 0.59, 0.185, this.effects),
        )
        break
      case 'secret':
        chime([72, 76, 79, 86, 88, 91], 0.074, 0.34, 0.114)
        break
      case 'heart':
        chime([64, 71, 76], 0.087, 0.31)
        break
      case 'ammo':
        hit(839, 0.085)
        hit(1114, 0.102, 0.069)
        chime([76], 0, 0.132, 0.093)
        break
      case 'dynamite':
        hit(432, 0.155)
        chime([62, 69, 74], 0.068, 0.172, 0.12)
        break
      case 'hit':
        noise(572, 0.175, 0.237)
        tone('triangle', 417, 99, 0.244, 0.157)
        tone('sine', 121, 49, 0.239, 0.167)
        break
      case 'enemyHit':
        noise(722, 0.097, 0.171)
        tone('triangle', 279, 104, 0.134, 0.126)
        break
      case 'defeat':
        tone('triangle', 369, 84, 0.236, 0.102)
        noise(674, 0.19, 0.147)
        hit(155, 0.126, 0.162)
        break
      case 'death':
        ;[69, 65, 64, 60, 57].forEach((n, i) =>
          this.sing('reed', n, t + i * 0.169, i === 4 ? 0.65 : 0.228, 0.124, this.effects),
        )
        hit(224, 0.151)
        break
      case 'respawn':
        chime([57, 64, 69], 0.094, 0.268, 0.108)
        break
      case 'checkpoint':
        chime([67, 72, 76, 79], 0.105, 0.361, 0.13)
        break
      case 'buy':
        chime([76, 79, 84], 0.077, 0.255, 0.111)
        hit(583, 0.104)
        break
      case 'shop':
        chime([71, 76], 0.114, 0.35, 0.128)
        hit(352, 0.097)
        break
      case 'boss':
      case 'phase':
        ;[42, 49, 54, 57].forEach((n, i) =>
          this.sing('brass', n + (name === 'phase' ? 5 : 0), t + i * 0.136, 0.386, 0.134, this.effects),
        )
        noise(504, 0.42, 0.183)
        break
      case 'finish':
        ;[60, 64, 67, 72, 71, 74, 79, 84].forEach((n, i) => {
          this.pluck('banjo', n, t + i * 0.104, 0.814, 0.248, this.effects)
          if (i === 3 || i === 7) chime([n, n + 4, n + 7], 0.047, 0.54, 0.091, i * 0.104)
        })
        break
      case 'collapse':
        noise(530, 0.383, 0.252)
        for (let i = 0; i < 6; i++) hit(245 + ((i * 137) % 281), 0.103, i * 0.065)
        break
      case 'shatter':
        noise(1850, 0.42, 0.15, 0.115)
        for (let i = 0; i < 7; i++) hit(320 + ((i * 89) % 260), 0.068, 0.12 + i * i * 0.015)
        chime([67, 74, 79], 0.086, 0.46, 0.086, 0.45)
        break
      case 'empty':
        hit(604, 0.107)
        hit(853, 0.09, 0.05)
        break
      case 'click':
        hit(654, 0.087)
        tone('sine', 884, 697, 0.061, 0.042, 0.024)
        break
    }
  }
}
