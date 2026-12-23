// Node-only checks for clean builds, desktop overrides and cross-year exports.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8')
require('../scripts/render.cjs')
require('../scripts/album.cjs')
const desktop = read('build/index.html')
const gallery = read('build/album.html')
const art = require('../src/illustrations/source.cjs')()
for (const html of [desktop, gallery]) {
  assert(html.includes(art))
  assert(!/src=["']https?:|href=["']https?:/i.test(html))
  new vm.Script(html.split('<script>')[1].split('</script>')[0])
}
for(const s of ['function stepDay(', 'function allMarkdown(', 'function snapshot(', 'function summon(', 'function pickDate(']) {
  assert(desktop.includes(s), s)
}
assert(!desktop.includes('function demo()'))
const tasks = [{id:1, text:'寄信', due:'2026-12-31', done:'2027-01-02', at:'11:10', star:true, origin:2}]
const notes = [{id:2, text:'选一张明信片', tags:['旅行','灵感'], date:'2026-12-20', at:'10:15',
  files:[{id:'a', name:'卡片.jpg'}, {id:'b', name:'卡片.jpg'}]}]
const fixture = {paths:{},tasks:()=>tasks, ordered:()=>tasks, notes:()=>notes, today:'2027-01-03',
  flush:async()=>true, archive:async f=>f, toast:()=>{}, host:async(action,payload)=>{
    assert.equal(action,'exportFolder')
    assert.equal(payload.entries.length,2)
    assert.notEqual(payload.entries[0].filename,payload.entries[1].filename)
    for(const e of payload.entries) assert(payload.text.includes('附件/'+e.filename))
    for(const term of ['★ 寄信','选一张明信片','#旅行 #灵感','2026-12-31','2027-01-02']) assert(payload.text.includes(term))
    assert.equal(payload.text.split('★ 寄信').length,2)
    exported=true
    return true
  }}
let exported = false
vm.runInNewContext(read('src/web/topics.js'),fixture)
assert.equal(fixture.tagText({}), '')
assert.equal(fixture.tagCounts().length,2)
assert.equal(vm.runInNewContext("topicFilter='旅行';filteredNotes().length",fixture),1)
assert.equal(vm.runInNewContext("topicFilter='';filteredNotes().length",fixture),0)
assert.equal(vm.runInNewContext("topicFilter=null;filteredNotes().length",fixture),1)
vm.runInNewContext(read('src/macos/export.js'),fixture)
fixture.exportFolder().then(()=>{
  assert(exported)
  console.log('桌面适配、画册一致性、跨年任务、同名附件导出检查通过')
}).catch(e=>{ console.error(e); process.exitCode=1 })
