// Browser integration check for the original animation and music.
// Run "node tools/puppets-check.mjs" from the repository root, optionally
// passing --quick to render the opening bars instead of all four verses.
import { chromium } from 'playwright'
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const browser = await chromium.launch({channel:process.env.CHROME_CHANNEL || 'chrome',headless:true})
try {
  const types=['cowboy','cowgirl','patrol','shooter','scout','brute','boss','scorpion','vulture']
  const width=1440,height=120*types.length
  const page=await browser.newPage({viewport:{width,height}})
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  const routes=new Set(['src/audio.js','src/puppets.js','assets/puppets/frames.js'])
  await page.route('http://studio.test/**',async route=>{
    const path=new URL(route.request().url()).pathname.slice(1)
    if(!path) return route.fulfill({contentType:'text/html',body:'<body style="margin:0"><canvas width="'+width+'" height="'+height+'"></canvas></body>'})
    if(routes.has(path)) return route.fulfill({contentType:'text/javascript',body:await readFile(path,'utf8')+(path==='src/audio.js'?'\nexport {songs}':'')})
    if(/^puppets\/[a-z]+\.webp$/.test(path)) return route.fulfill({contentType:'image/webp',body:await readFile('public/'+path)})
    return route.abort()
  })
  await page.goto('http://studio.test/')
  const coverage=await page.evaluate(async types=>{
    const {puppet,loadPuppets,flyingHatchet}=await import('./src/puppets.js')
    await loadPuppets()
    // Measure each state in isolation so adjacent frames cannot hide a missing sprite.
    const sheet=document.querySelector('canvas').getContext('2d')
    const cell=document.createElement('canvas')
    cell.width=cell.height=120
    const ctx=cell.getContext('2d',{willReadFrequently:true})
    const scout=[{}, {vx:64}, {vx:64}, {vx:64}, {windup:.64}, {windup:.4}, {windup:.14},
      {attack:.43}, {attack:.19}, {attack:.11,dir:-1}, {hit:.14}, {dead:.34}]
    const scoutTimes=[0,0,.2,.3,.43,.65,.93,1.05,1.21,1.29,1.47,1.79]
    const result={}
    for (const [i,type] of types.entries()) {
      for (let j=0;j<12;j++) {
        const state=(type==='scout'?scout:i<2?
          [{},{greeting:true},{vx:210},{vx:371},{grounded:false,vy:-375},{grounded:false,vy:350},
            {climbing:true,y:100},{shooting:.12},{vx:250,grounded:true,shooting:.14},
            {throwing:.27},{hit:.13},{dead:.6}]:
          [{},{vx:72},{vx:62},{windup:.4},{attack:1.2},{attack:.14,action:'rush'},
            {attack:.13,action:'fire'},{hit:.12},{dir:-1,vx:-83},{dir:-1},{dead:.31},{dead:.14}])[j]
        ctx.clearRect(0,0,120,120)
        ctx.save()
        const animal=type==='scorpion'||type==='vulture'
        const fallen=i>=2&&type!=='scout'&&state.dead
        const dx=fallen?(j===11?(animal?32:38):17):type==='shooter'&&j===5?-10:0
        const dy=type==='vulture'?84:fallen&&animal?92:fallen&&j===10?120:104
        ctx.translate(60+dx,dy)
        const t=type==='scout'?scoutTimes[j]:[0,0,.2,.22,.11,.21,.9,.09,.16,.12,.17,.22][j]
        if(type==='scout'&&(j===8||j===9)){
          const dir=state.dir||1
          ctx.translate(-dir*17,0)
          ctx.save()
          ctx.translate(dir*51,-66)
          ctx.scale(.68,.68)
          flyingHatchet(ctx,{dir,age:j===8?.14:.24})
          ctx.restore()
        }
        puppet(ctx,type,state,t,animal?58:91)
        ctx.restore()
        const a=ctx.getImageData(0,0,120,120).data
        let visible=0
        for(let k=3;k<a.length;k+=4) if (a[k]>32) visible++
        result[type]=Math.min(result[type]??Infinity,visible)
        sheet.drawImage(cell,j*120,i*120)
      }
    }
    sheet.globalCompositeOperation='destination-over'
    sheet.fillStyle='#edd7ad'
    sheet.fillRect(0,0,sheet.canvas.width,sheet.canvas.height)
    return result
  },types)
  console.log('Minimum rendered pixels',coverage)
  for(const n of Object.values(coverage)) assert.ok(n>240)
  await page.screenshot({path:'assets/puppets/podglad.png'})

  const cues='jump land step shoot enemyShoot hatchet reload throw explode coin gem open chest heart ammo dynamite secret hit enemyHit defeat death respawn checkpoint buy shop boss phase finish collapse empty click'.split(' ')
  const bars=process.argv.includes('--quick')?2:64
  const metrics = async (track,cue=null,muted=false)=>page.evaluate(async({track,cue,muted,bars})=>{
    const {Soundtrack,songs}=await import('./src/audio.js')
    const rate=24000, audio=new Soundtrack(), score=songs[track]
    const duration=cue ? 1.65 : score.eighth*bars*8+1
    const c=new OfflineAudioContext(2,Math.ceil(duration*rate),rate)
    audio.setVolume(muted?0:.8,muted?0:.8)
    audio.play(track)
    audio.init(c)
    if(cue) audio.sfx(cue)
    else {
      let t=.025
      for(let i=0;i<bars*8;i++){
        audio.barStep(score,i,t)
        t+=score.eighth*(1+(i%2?-1:1)*score.swing)
      }
    }
    const rendered=await c.startRendering()
    let peak=0,sum=0
    for(let i=0;i<2;i++){
      const a=rendered.getChannelData(i)
      for(const x of a) {sum+=x*x; peak=Math.max(peak,Math.abs(x))}
    }
    return {peak, rms:Math.sqrt(sum/(2*rendered.length)), duration}
  },{track,cue,muted,bars})
  for(const track of ['menu',0,1,2,3,4,5,'boss']){
    const result=await metrics(track)
    console.log(track,result)
    assert.ok(result.peak<1 && result.rms>.004)
  }
  for(const cue of cues){
    const result=await metrics('menu',cue)
    console.log(cue,result.peak.toFixed(3))
    assert.ok(result.peak<1 && result.peak>.003)
  }
  assert.equal((await metrics('menu','shoot',true)).peak,0)
  const live=await page.evaluate(async()=>{
    const {Soundtrack}=await import('./src/audio.js')
    const s=new Soundtrack()
    s.unlock()
    await s.ctx.resume()
    s.play(0)
    s.schedule()
    s.pause(true)
    const pos=s.position
    s.schedule()
    const paused=s.position===pos
    s.pause(false)
    s.play('boss')
    s.schedule()
    s.setVolume(0,0)
    await new Promise(resolve=>setTimeout(resolve,200))
    const works=s.position>0 && s.music.gain.value<.001 && s.effects.gain.value<.001
    clearInterval(s.timer)
    await s.ctx.close()
    return paused&&works
  })
  assert.equal(live,true)
  assert.deepEqual(errors,[])
  console.log('OK: '+types.length+' puppets, '+types.length*12+' states, 8 arrangements, '+cues.length+' effects, muting, pause and live transport')
} finally {
  await browser.close()
}
