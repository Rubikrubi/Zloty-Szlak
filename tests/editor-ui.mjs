// Run from the project root using node tests/editor-ui.mjs.
// Build the supplied JSON through the editor's real export button using --write-example.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {chromium} from 'playwright';
import {createServer} from 'vite';
import {traverse} from './sim-route.mjs';

let html='';
const fixture={name:'editor-fixture',configureServer(vite){
  vite.middlewares.use('/__editor',(_req,res)=>{
    res.setHeader('content-type','text/html; charset=utf-8');res.end(html);
  });
}};
const server=await createServer({configFile:false,server:{host:'127.0.0.1',port:5190},plugins:[fixture],logLevel:'error',optimizeDeps:{noDiscovery:true,include:[]}});
await server.listen();
const url='http://127.0.0.1:'+server.httpServer.address().port;
const execPath=process.env.CHROME_PATH||['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/google-chrome','/usr/bin/chromium'].find(existsSync);
let browser;
try{
  browser=await chromium.launch({executablePath:execPath,headless:true});
  const page=await browser.newPage({viewport:{width:1280,height:720},acceptDownloads:true});
  page.setDefaultTimeout(5000);
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e);});
  page.on('console',m=>{if(m.type()==='error')console.error(m.text());});
  html='<!doctype html><html lang="pl"><meta charset="utf-8"><link rel="icon" href="/art/coin.webp">'+
    '<style>:root{--paper:url(/art/paper.webp);--wood:url(/art/timber.webp)}</style>'+
    '<div id="editorRoot" hidden></div><script type="module">'+
    'import "/src/style.css";import {createEditor,readLevel,validateLevel} from "/src/editor.js";'+
    'import {loadArt,world,icon} from "/src/world.js"; await loadArt();'+
    'window.readLevel=readLevel;window.validateLevel=validateLevel;'+
    'window.editor=createEditor({root:document.getElementById("editorRoot"),render:world,icon,onTest:l=>window.tested=l,onPlay:l=>window.played=l,onExit:()=>{}});'+
    'window.editor.open();</script></html>';
  const act=a=>page.locator('[data-action="'+a+'"]').first().click();
  const field=k=>page.locator('[data-field="'+k+'"]');
  const sheet=()=>page.evaluate(()=>window.editor.exportLevel());
  const issues=()=>page.evaluate(()=>window.editor.validate());
  const set=async(k,v)=>{await field(k).fill(String(v));await field(k).press('Enter');};
  const frame=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
  const shot=async n=>{if(process.argv.includes('--preview')){await frame();await page.screenshot({path:join(tmpdir(),'editor-'+n+'.png')});}};
  const load=async()=>{await page.goto(url+'/__editor');await page.locator('.ew-world').waitFor();await page.evaluate(()=>document.fonts.ready);await frame();};
  await load();
  const demo=await sheet();
  assert.deepEqual(await issues(),[]);
  await shot('720');
  const download=page.waitForEvent('download');await act('export');
  const artifact=await download;
  if(process.argv.includes('--write-example'))await artifact.saveAs('public/przyklad.json');
  assert.deepEqual(JSON.parse(await readFile(await artifact.path(),'utf8')),demo);
  assert.deepEqual(JSON.parse(await readFile('public/przyklad.json','utf8')),demo);
  console.log('Round-trip JSON matches built-in sample.');
  const result=traverse(demo);
  console.log('Example traversal',result);
  assert.equal(result.finished,true);
  for(const [width,height] of [[1920,1080],[1024,768],[1600,720],[1280,720]]){
    await page.setViewportSize({width,height});await frame();
    await shot(width+'x'+height);
    const overflow=await page.evaluate(()=>[...document.querySelectorAll('.ew-shell,.ew-header,.ew-tools,.ew-props,.ew-groups')].filter(e=>e.scrollWidth-e.clientWidth>2).map(e=>[e.className,e.scrollWidth,e.clientWidth]));
    assert.deepEqual(overflow,[]);
  }
  await load();
  const box=await page.locator('.ew-world').boundingBox();
  const put=async(t,x,y)=>{
    await page.locator('[data-kind="'+t+'"]').click();
    await page.mouse.click(box.x+x,box.y+y);await frame();
  };
  await put('moving',380,175);
  await set('speed',125);await set('range',92);await field('axis').selectOption('1');
  let o=(await sheet()).objects.at(-1);
  assert.equal(o.type,'moving');assert.equal(o.speed,125);assert.equal(o.range,92);assert.equal(o.axis,'y');
  await shot('props');
  await page.keyboard.press('Escape');
  await act('select');
  await page.mouse.move(box.x+380,box.y+180);await page.mouse.down();await page.mouse.move(box.x+435,box.y+208,{steps:5});await page.mouse.up();
  const shifted=(await sheet()).objects.at(-1);
  assert.notEqual(shifted.x,o.x);assert.notEqual(shifted.y,o.y);
  await page.keyboard.press('Control+z');assert.deepEqual((await sheet()).objects.at(-1),o);
  await page.keyboard.press('Control+y');assert.deepEqual((await sheet()).objects.at(-1),shifted);
  await act('copy');assert.equal((await sheet()).objects.length,demo.objects.length+2);
  await page.keyboard.press('Delete');assert.equal((await sheet()).objects.length,demo.objects.length+1);
  await put('coin',180,190);await put('coin',250,190);await act('select');
  await page.mouse.move(box.x+135,box.y+128);await page.mouse.down();await page.mouse.move(box.x+275,box.y+207,{steps:6});await page.mouse.up();
  assert.match(await page.locator('.ew-picked').textContent(),/Wybrano 2/);
  await page.keyboard.press('Control+c');await page.keyboard.press('Control+v');
  assert.equal((await sheet()).objects.length,demo.objects.length+5);
  await page.keyboard.press('Control+v');
  {const o=(await sheet()).objects,n=o.length;assert.notDeepEqual(o[n-1],o[n-3],'Kolejne wklejenie nie nakłada się na poprzednie');}
  await act('undo');
  await page.keyboard.press('Delete');
  await act('undo');await act('redo');
  assert.equal((await sheet()).objects.length,demo.objects.length+3);
  await put('tnt',460,152);await set('delay',2.4);assert.equal((await sheet()).objects.at(-1).delay,2.4);
  await put('brute',525,162);await set('speed',72);assert.equal((await sheet()).objects.at(-1).speed,72);
  await set('x',-40);assert.ok((await issues()).some(i=>i.text.includes('poza planszę')));
  await act('test');assert.equal(await page.locator('.ew-modal').count(),1);await act('dismiss');await act('undo');
  await act('levelTab');await set('name','Dolina prób');
  await set('width',4200);await set('height',840);
  await field('theme').selectOption('2');await field('background').selectOption('4');await field('music').selectOption('3');
  const edited=await sheet();assert.deepEqual([edited.theme,edited.background,edited.music],[2,4,3]);
  await act('zoomIn');const z=await page.locator('.ew-zoom').textContent();
  await act('fit');assert.notEqual(await page.locator('.ew-zoom').textContent(),z);
  await act('grid');assert.equal(await page.locator('[data-action=grid]').getAttribute('aria-pressed'),'false');
  await act('test');assert.deepEqual(await page.evaluate(()=>window.tested),edited);
  await page.evaluate(()=>{window.tested.name='test copy';window.editor.resume();});assert.deepEqual(await sheet(),edited);
  await act('save');await load();assert.deepEqual(await sheet(),edited);
  await act('library');await shot('library');assert.equal(await page.locator('.ew-card').count(),1);
  await act('duplicate');assert.equal(await page.locator('.ew-card').count(),2);
  await act('remove');await act('confirm');assert.equal(await page.locator('.ew-card').count(),1);
  await act('play');assert.deepEqual(await page.evaluate(()=>window.played),edited);
  await page.evaluate(()=>window.editor.library());
  const malformed=page.waitForEvent('filechooser');await act('import');await (await malformed).setFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{"name":"<>","width":1500,"height":720,"objects":[{"type":"__proto__"}]}')});
  await page.locator('.ew-modal').waitFor();await act('dismiss');assert.deepEqual(await sheet(),edited);
  const importing=page.waitForEvent('filechooser');await act('import');await (await importing).setFiles('public/przyklad.json');
  await page.locator('.ew-world').waitFor();assert.deepEqual(await sheet(),demo);await act('save');
  await act('library');assert.equal(await page.locator('.ew-card').count(),2);
  await act('new');assert.ok((await issues()).some(i=>i.warn));
  await act('help');await page.keyboard.press('Escape');assert.equal(await page.locator('.ew-modal').count(),0);
  const checks=await page.evaluate(d=>{
    function invalid(reason){return window.validateLevel({...d,objects:d.objects.filter(o=>o.type!==reason)}).map(i=>i.text);}
    return [invalid('start'),invalid('finish')];
  },demo);
  assert.match(checks[0][0],/start/);assert.match(checks[1][0],/metę/);
  // Two independent editors share a library. A stale list must not erase a newer project.
  const context=await browser.newContext({viewport:{width:1280,height:720}});
  const a=await context.newPage(), b=await context.newPage();
  for(const tab of [a,b]){
    tab.on('pageerror',e=>errors.push(e.message));
    tab.setDefaultTimeout(10000);
    await tab.goto(url+'/__editor');
    await tab.locator('.ew-world').waitFor();
  }
  const command=(tab,key)=>tab.locator('[data-action="'+key+'"]:visible').first().click();
  const title=tab=>tab.locator('[data-field=name]');
  const names=()=>a.evaluate(()=>JSON.parse(localStorage.getItem('szlak.editor.v1')).map(e=>e.level.name));
  const saveAs=async (tab,name)=>{
    await title(tab).fill(name);
    await title(tab).press('Control+s');
  };
  await command(a,'new');
  await saveAs(a,'Pierwszy');
  assert.deepEqual(await names(),['Pierwszy',demo.name]);
  await title(a).fill('Niezapisana zmiana');
  await title(a).press('Enter');
  await command(a,'undo');
  assert.equal(await title(a).inputValue(),'Pierwszy');
  assert.match(await a.locator('.ew-save-state').textContent(),/Zapisano/);
  await command(a,'redo');
  assert.match(await a.locator('.ew-save-state').textContent(),/Szkic/);
  await command(a,'undo');
  await command(b,'new');
  await saveAs(b,'Drugi');
  assert.deepEqual(await names(),['Drugi','Pierwszy',demo.name]);
  await command(a,'library');
  assert.deepEqual(await a.locator('.ew-card h3').allTextContents(),await names());
  await command(a,'edit');
  await saveAs(b,'Drugi w karcie B');
  await saveAs(a,'Drugi w karcie A');
  assert.deepEqual(await names(),['Drugi w karcie A','Drugi w karcie B','Pierwszy',demo.name]);
  await command(a,'library');
  await command(a,'remove');
  await command(b,'new');
  await saveAs(b,'Trzeci');
  await command(a,'confirm');
  assert.deepEqual(await names(),['Trzeci','Drugi w karcie B','Pierwszy',demo.name]);
  await context.close();
  console.log('Ctrl+S in a field, dirty state after undo/redo and two-tab library updates passed.');
  assert.deepEqual(errors,[]);
  console.log('Editor interaction, layout, validation, undo history, storage, import/export and test return passed.');
}finally{
  await browser?.close();
  await server.close();
}
