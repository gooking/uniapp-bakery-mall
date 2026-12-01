// 校验：三语 key 一致 + 源码中静态引用的 key 均存在
const fs=require('fs'),path=require('path')
const load=f=>{const s=fs.readFileSync(f,'utf8').replace('export default','module.exports =');const m={exports:{}};new Function('module','exports',s)(m,m.exports);return m.exports}
const L={ 'zh-CN':load('locale/zh-CN.js'),'zh-TW':load('locale/zh-TW.js'),en:load('locale/en.js')}
let bad=0
for(const a of Object.keys(L))for(const k of Object.keys(L['zh-CN']))if(!(k in L[a])){console.log('缺失',a,k);bad++}
for(const k of Object.keys(L.en))if(!(k in L['zh-CN'])){console.log('多余 en',k);bad++}
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?(['node_modules','uni_modules','unpackage','locale','scripts'].includes(e.name)?[]:walk(path.join(d,e.name))):[path.join(d,e.name)])
const files=walk('.').filter(f=>/\.(vue|js)$/.test(f))
const used=new Set()
for(const f of files){const s=fs.readFileSync(f,'utf8');for(const m of s.matchAll(/\$?\bt\('([a-zA-Z0-9_.]+)'/g)){const k=m[1];if(k.endsWith('.')||!k.includes('.')||['custom.step','home.flow','review.level'].includes(k))continue;used.add(k)}}
// 动态前缀展开
const dyn={'refund.r.':[],'custom.step':[1,2,3,4,5,6],'home.flow':[1,2,3,4],'week.':[0,1,2,3,4,5,6],'review.level':[1,2,3,4,5]}
for(const [p,arr] of Object.entries(dyn))arr.forEach(i=>used.add(p+i))
;['unpaid','making','ready','done','reviewed','closed'].forEach(s=>{used.add('order.stage.'+s);used.add('order.stageTip.'+s)})
;['created','making','ready','done','reviewed'].forEach(s=>used.add('order.step.'+s))
;['all','unpaid','quote','making','ready','done','refund'].forEach(s=>used.add('order.tab.'+s))
;['lettering','ontime','taste','look','package'].forEach(s=>used.add('review.tag.'+s))
;['normal','silver','gold','black'].forEach(s=>used.add('level.'+s))
;['self','spouse','parent','child','friend'].forEach(s=>used.add('birthday.rel.'+s))
;['wrong','time','change','other'].forEach(s=>used.add('refund.r.'+s))
;['pay','recharge','refund','income','api'].forEach(s=>used.add('balance.type.'+s))
;['quote','refunding','refunded'].forEach(s=>{used.add('order.stage.'+s);used.add('order.stageTip.'+s)})
;['base','filling','cream','sugar'].forEach(s=>used.add('custom.'+s))
for(const k of used)if(!(k in L['zh-CN'])){console.log('未定义 key:',k);bad++}
console.log('static keys used:',used.size,'问题数:',bad)
process.exit(bad?1:0)
