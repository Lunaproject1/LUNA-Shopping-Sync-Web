const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
const fs=require('fs'),http=require('http');const server=http.createServer((req,res)=>{try{let path='.'+new URL(req.url,'http://local').pathname;let body=fs.readFileSync(path);res.setHeader('Content-Type',path.endsWith('.js')?'application/javascript':path.endsWith('.html')?'text/html':'application/octet-stream');res.end(body)}catch{res.writeHead(404);res.end()}});await new Promise(r=>server.listen(8765,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const ctx=await browser.newContext({viewport:{width:1024,height:768},timezoneId:'Europe/Kyiv'}),page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.route('https://accounts.google.com/**',r=>r.abort());await page.route('https://fonts.**',r=>r.abort());
await page.goto('http://127.0.0.1:8765/notes-v013.html');await page.locator('#tasksTab').click();
const ev=code=>page.evaluate(code),today=await ev('taskDay()'),tomorrow=await ev('taskDay(1)'),yesterday=await ev('taskDay(-1)');
async function create(title,date,priority='normal'){await page.locator('#taskTitle').fill(title);await page.locator('#taskDate').fill(date);await page.locator('#taskPriority').selectOption(priority);await page.locator('#taskSubmit').click()}
await create('Overdue <img src=x onerror=alert(1)>',yesterday,'high');await create('Today normal',today);await create('Tomorrow',tomorrow);await create('Future',await ev('taskDay(4)'));
assert.equal(await page.locator('.taskRow').count(),2);assert.equal(await page.locator('.taskOverdue').count(),1);assert.equal(await page.locator('#taskList img').count(),0);
const overdueId=await ev('taskItems()[0].id');await page.locator('.taskActions summary').first().click();await page.locator('.taskRow').first().getByRole('button',{name:'Amanhã',exact:true}).click();
assert.equal(await ev(`taskPayload(notes.find(n=>n.id===${JSON.stringify(overdueId)})).originalDate`),yesterday);
assert.equal(await page.locator('.taskRow').count(),1);await page.locator('[data-task-filter="tomorrow"]').click();assert.equal(await page.locator('.taskRow').count(),2);assert((await page.locator('#taskList').innerText()).includes('Data original: '+await ev('taskDisplayDate(taskDay(-1))')));
await page.locator('.taskRow input[type=checkbox]').first().click();await page.locator('[data-task-filter="completed"]').click();assert.equal(await page.locator('.taskRow').count(),1);await page.locator('.taskRow input[type=checkbox]').click();assert.equal(await page.locator('.taskRow').count(),0);
await page.locator('[data-task-filter="today"]').click();await page.locator('.taskRow input[type=checkbox]').click();assert.equal(await page.locator('#tasksProgress').getAttribute('value'),'100');
await page.locator('[data-task-filter="upcoming"]').click();assert.equal(await page.locator('.taskRow').count(),1);await page.locator('.taskActions summary').first().click();await page.locator('.taskActions button').first().click();await page.locator('#taskTitle').fill('Future edited');await page.locator('#taskDate').fill(today);await page.locator('#taskSubmit').click();assert.equal(await page.locator('.taskRow').count(),0);
await page.locator('[data-task-filter="today"]').click();assert.equal(await page.locator('.taskRow:not(.taskDone) .taskText').innerText(),'Future edited');
await page.locator('#tasksFocus').click();assert.equal(await page.locator('.notesViewTabs').isVisible(),false);await page.keyboard.press('Escape');assert.equal(await page.locator('.notesViewTabs').isVisible(),true);
// Atomic local task save: quota failure leaves both model and existing disk bytes intact.
const before=await ev('localStorage.getItem(K)');await ev("window.originalSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='luna.notes.v01')throw new Error('quota');return originalSet.call(this,k,v)}");await create('Must not persist',today);assert.equal(await ev('localStorage.getItem(K)'),before);assert.equal(await ev("taskItems().some(n=>n.title==='Must not persist')"),false);await ev('Storage.prototype.setItem=originalSet');
await page.reload();await page.locator('#tasksTab').click();assert.equal(await ev('taskItems().length'),4);assert.equal(await ev('filteredNotes().length'),0);await page.locator('#homeTab').click();assert.equal(await page.locator('#homeTotal').textContent(),'0');
// Add a real note and prove Task separation and legacy envelope roundtrip.
await ev("newNote({title:'Untouched note',content:'[ ] Plain action',type:'Meeting'});save()");await page.locator('#tasksTab').click();assert.equal(await ev('filteredNotes().length'),1);assert.equal(await ev('pendingActions().length'),1);
assert.equal(await ev('taskPayload(cfg[0].from(cfg[0].row(taskItems()[0]))).originalDate'),yesterday);
await page.screenshot({path:'/tmp/tasks-before-width.png',fullPage:true});for(const width of [360,768,1024]){await page.setViewportSize({width,height:800});for(const theme of ['light','dark','outdoor']){await ev(`setLunaTheme('${theme}')`);assert.equal(await page.locator('#tasksView').evaluate(el=>el.scrollWidth<=el.clientWidth),true,'overflow '+width+' '+theme)}}
await page.setViewportSize({width:1024,height:768});await ev("setLunaTheme('light')");await page.screenshot({path:'/tmp/notes-tasks-tablet.png',fullPage:true});
// Mock only transport: exercise actual cfg/syncTable without operational Google data.
const sync=await ev(`(async()=>{
let table=[['Note_ID']],appendCount=0,mode='ok',local=taskItems()[0],other=JSON.parse(JSON.stringify(local));other.id='other-device';other.title='Other device';
notes=[{...local,dirty:true}];
api=async(url,opt={})=>{
 if(url.includes('?fields=sheets'))return {sheets:[{properties:{title:'Notes',sheetId:123}}]};
 if(url.endsWith(':batchUpdate')){let req=JSON.parse(opt.body).requests[0].appendCells;if(req.sheetId!==123)throw Error('wrong sheet');if(mode==='concurrent')table.push(cfg[0].row(other));let row=req.rows[0].values.map(x=>Object.values(x.userEnteredValue)[0]);table.push(row);appendCount++;if(mode==='ambiguous')throw Error('NETWORK');return {}};
 if(opt.method==='PUT'){let row=JSON.parse(opt.body).values[0];table[1]=row;if(mode==='stale')table[1]=[...row.slice(0,1),'REMOTE OTHER',...row.slice(2)];if(mode==='editing')notes[0]={...notes[0],title:'Newer edit',updatedAt:'2099-01-01T00:00:00.000Z',dirty:true};return {}};
 return {values:JSON.parse(JSON.stringify(table))};
};
mode='concurrent';await syncTable(cfg[0]);let concurrent=table.length===3&&notes.length===2&&!notes.find(n=>n.id===local.id).dirty;
notes=[{...local,dirty:true}];table=[['Note_ID'],cfg[0].row(local)];mode='stale';let stale=false;try{await syncTable(cfg[0])}catch(e){stale=e.message.includes('NOT_VERIFIED')&&notes[0].dirty&&notes[0].title===local.title}
mode='editing';await syncTable(cfg[0]);let editing=notes[0].dirty&&notes[0].title==='Newer edit';
notes=[{...local,dirty:true}];table=[['Note_ID']];mode='ambiguous';try{await syncTable(cfg[0])}catch{}let kept=notes[0].dirty;let count=appendCount;mode='ok';await syncTable(cfg[0]);let retry=kept&&appendCount===count&&table.length===2&&!notes[0].dirty;
let remoteTask={...other,content:JSON.stringify({...taskPayload(other),date:taskDay(4)})};table.push(cfg[0].row(remoteTask));await syncTable(cfg[0]);persist();let received=notes.some(n=>n.id==='other-device')&&taskItems().length===2;
return {concurrent,stale,editing,retry,received};})()`);assert.deepEqual(sync,{concurrent:true,stale:true,editing:true,retry:true,received:true});
// Offline shell reload in same browser with task data intact.
await page.waitForFunction(()=>navigator.serviceWorker.controller);await ctx.setOffline(true);await page.reload();await page.locator('#tasksTab').click();assert.equal(await ev('taskItems().length'),2);await ctx.setOffline(false);
assert.deepEqual(errors,[]);await browser.close();server.close();console.log('PASS Tasks: UI/create/edit/buckets/overdue/original date/complete/reopen/progress/focus/storage failure/reload/separation/row transport/mobile themes; sync concurrency/stale ACK/edit in flight/ambiguous retry/receive; SW offline reload. Synthetic only, Android/Google real pending.');
})().catch(e=>{console.error(e);process.exit(1)});
