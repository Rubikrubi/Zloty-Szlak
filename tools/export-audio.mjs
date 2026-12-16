// Export the same instruments, scores and cues heard in the game to an album.
// Run "node tools/export-audio.mjs" with Chrome, FFmpeg and ffprobe installed.
// Add "--effect hatchet" to update a single WAV and refresh the index.
import { chromium } from 'playwright'
import { levels } from '../src/levels.js'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { strict as assert } from 'node:assert'

const root='assets/audio'
const rate=32000
const album='Złoty Szlak'
const tracks=['menu',0,1,2,3,4,5,'boss']
const effects={
  step:'Krok', jump:'Skok', land:'Lądowanie', shoot:'Strzał', enemyShoot:'Strzał bandyty',
  hatchet:'Świst toporka', reload:'Przeładowanie', throw:'Rzut dynamitem', explode:'Wybuch',
  coin:'Moneta', gem:'Diament', open:'Otwarcie skrzyni', chest:'Skarb ze skrzyni',
  heart:'Serce', ammo:'Naboje', dynamite:'Dynamit', secret:'Sekret', hit:'Obrażenia',
  enemyHit:'Trafienie przeciwnika', defeat:'Pokonanie przeciwnika', death:'Utrata życia',
  respawn:'Powrót do gry', checkpoint:'Chorągiew', buy:'Zakup', shop:'Sklep',
  boss:'Pojawienie się herszta', phase:'Nowa faza walki', finish:'Meta',
  collapse:'Zapadające się deski', empty:'Brak zapasów', click:'Przycisk menu'
}
const args=process.argv.slice(2)
if(args.length&&(args.length!==2||args[0]!=='--effect'||!Object.hasOwn(effects,args[1])))
  throw new Error('Użycie: node tools/export-audio.mjs [--effect '+Object.keys(effects).join('|')+']')
const only=args[1]
const slug=s=>s.toLowerCase().replaceAll('ł','l').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll(' ','-')
const two=n=>String(n).padStart(2,'0')
const clock=s=>Math.floor(Math.round(s)/60)+':'+two(Math.round(s)%60)
const tool=(bin,args,options={})=>execFileSync(bin,args,{windowsHide:true,...options})
await Promise.all(['muzyka','efekty'].map(k=>mkdir(root+'/'+k,{recursive:true})))
const source=await readFile('src/audio.js','utf8')
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true})

async function openStudio(){
  const page=await browser.newPage()
  await page.route('http://studio.test/**',route=>{
    if(route.request().url().endsWith('/audio.js')) return route.fulfill({contentType:'text/javascript',body:source+'\nexport {songs}'})
    return route.fulfill({contentType:'text/html',body:'<title>Studio</title>'})
  })
  await page.goto('http://studio.test/')
  return page
}

async function render(page,index,cue){
  const track=tracks[index]??'menu'
  const data=await page.evaluate(async({rate,track,cue})=>{
    const {Soundtrack,songs}=await import('./audio.js')
    const score=songs[track], audio=new Soundtrack()
    const c=new OfflineAudioContext(2,Math.ceil(rate*(cue ? 2 : score.eighth*64*8+1.24)),rate)
    audio.setVolume(.95,.95)
    audio.play(track)
    audio.init(c)
    let rendered
    if(cue){
      audio.sfx(cue)
      rendered=await c.startRendering()
    }else{
      // Queue four bars at a time as the offline clock advances. This keeps
      // the graph small and preserves the room reflections between phrases.
      let t=.025, output, suspended
      for(let start=0;start<512;start+=32){
        if(suspended) await suspended
        for(let i=start;i<start+32;i++){
          audio.barStep(score,i,t)
          t+=score.eighth*(1+(i%2?-1:1)*score.swing)
        }
        suspended=start<480 ? c.suspend(t-.16) : null
        if(!output) output=c.startRendering()
        else await c.resume()
      }
      rendered=await output
    }
    const left=rendered.getChannelData(0),right=rendered.getChannelData(1)
    let end=left.length
    while(end>1 && Math.abs(left[end-1])+Math.abs(right[end-1])<.00003)end--
    end=Math.min(end+Math.floor(rate*(cue?.04:.34)),left.length)
    const pcm=new Int16Array(end*2)
    let peak=0,energy=0
    for(let i=0;i<end;i++){
      const l=left[i],r=right[i]
      peak=Math.max(peak,Math.abs(l),Math.abs(r))
      energy+=l*l+r*r
      pcm[i*2]=Math.round(l*32767)
      pcm[i*2+1]=Math.round(r*32767)
    }
    globalThis.exportedPCM=new Uint8Array(pcm.buffer)
    return {duration:end/rate,peak,rms:Math.sqrt(energy/(end*2)),name:score.name,bytes:pcm.byteLength}
  },{rate,track,cue})
  assert.ok(data.peak<1 && data.peak>.001 && data.rms>.00001)
  const chunks=[]
  for(let n=0;n<data.bytes;n+=1024*1024){
    const b64=await page.evaluate(offset=>{
      const a=globalThis.exportedPCM.subarray(offset,offset+1024*1024)
      if(a.toBase64) return a.toBase64()
      let s=''
      for(let i=0;i<a.length;i+=16384) s+=String.fromCharCode(...a.subarray(i,i+16384))
      return btoa(s)
    },n)
    chunks.push(Buffer.from(b64,'base64'))
  }
  const pcm=Buffer.concat(chunks)
  assert.equal(pcm.length,data.bytes)
  const title=cue ? effects[cue] : data.name
  const filename=cue ? 'efekty/'+cue+'.wav' : 'muzyka/'+two(index+1)+'-'+slug(title)+'.ogg'
  const path=root+'/'+filename
  const codec=cue?['-c:a','pcm_s16le']:['-c:a','libvorbis','-q:a','6','-metadata','track='+(index+1)]
  tool('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','s16le','-ar',String(rate),'-ac','2','-i','pipe:0',
    '-metadata','title='+title,'-metadata','album='+album,'-metadata','genre=Soundtrack',...codec,path],{input:pcm})
  return verify(filename,title,data.duration)
}

function verify(filename,title,duration){
  const path=root+'/'+filename
  const cue=filename.endsWith('.wav')
  const info=JSON.parse(tool('ffprobe',['-v','error','-select_streams','a:0','-show_entries','stream=codec_name,sample_rate,channels,duration','-of','json',path]))
  const check=info.streams[0]
  assert.equal(check.codec_name,cue?'pcm_s16le':'vorbis')
  assert.equal(Number(check.sample_rate),rate)
  assert.equal(check.channels,2)
  assert.ok(Number(check.duration)>0)
  if(duration!==undefined)assert.ok(Math.abs(Number(check.duration)-duration)<.05)
  tool('ffmpeg',['-v','error','-xerror','-i',path,'-f','null','-'])
  console.log(filename,check.duration+' s')
  return {title,filename,duration:Number(check.duration)}
}

try{
  const pages=await Promise.all(only?[openStudio()]:[openStudio(),openStudio(),openStudio()])
  const music=[],fx=[]
  const worker=async(page,first)=>{
    for(let i=first;i<tracks.length;i+=2) music[i]=await render(page,i,null)
  }
  if(only){
    const names=await pages[0].evaluate(async tracks=>{
      const {songs}=await import('./audio.js')
      return tracks.map(track=>songs[track].name)
    },tracks)
    for(const [i,title] of names.entries())music.push(verify('muzyka/'+two(i+1)+'-'+slug(title)+'.ogg',title))
    for(const [cue,title] of Object.entries(effects)){
      fx.push(cue===only?await render(pages[0],0,cue):verify('efekty/'+cue+'.wav',title))
    }
  }else{
    await Promise.all([worker(pages[0],0),worker(pages[1],1),(async()=>{
      for(const cue of Object.keys(effects)) fx.push(await render(pages[2],0,cue))
    })()])
    const playlist=['#EXTM3U',...music.flatMap(item=>['#EXTINF:'+Math.round(item.duration)+','+item.title,item.filename])].join('\r\n')
    await writeFile(root+'/Zloty-Szlak.m3u8',playlist+'\r\n')
  }
  const usage=track=>track==='menu'?'menu':track==='boss'?'walka z hersztem':
    'poziomy '+levels.flatMap((l,i)=>l.music===track?[i+1]:[]).join(', ')
  const total=music.reduce((s,n)=>s+n.duration,0)
  const notes=[album+'  •  Muzyka i efekty dźwiękowe','',
    'Otwórz Zloty-Szlak.m3u8 w odtwarzaczu obsługującym OGG Vorbis.',
    'Wszystkie utwory i efekty powstały na potrzeby gry. Kod w src/audio.js',
    'tworzy brzmienia instrumentów bez zewnętrznych sampli i nagrań.','',
    'ŚCIEŻKA DŹWIĘKOWA  •  '+clock(total)+'  •  OGG Vorbis, stereo, 32 kHz','',
    ...music.map((v,i)=>two(i+1)+'  '+clock(v.duration)+'   '+v.title+'  ('+usage(tracks[i])+')'),
    '','EFEKTY  •  WAV PCM, 16 bitów, stereo, 32 kHz','',
    ...fx.map(v=>v.filename.slice(7).padEnd(19)+'  '+v.title),'']
  await writeFile(root+'/Spis nagrań.txt','\uFEFF'+notes.join('\r\n'))
  console.log('Zweryfikowano',music.length,'utworów,',clock(total),'i',fx.length,'efektów.')
}finally{
  await browser.close()
}
