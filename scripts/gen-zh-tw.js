/**
 * 由 locale/zh-CN.js 生成 locale/zh-TW.js（PRD 6.2：构建期转换，不做运行时简繁转换）
 * 用法：npm i opencc-js（任意目录）→ NODE_PATH=<该目录>/node_modules node scripts/gen-zh-tw.js
 * 生成后请人工校对烘焙术语（见下方 TERMS）。
 */
const fs = require('fs')
const path = require('path')
const OpenCC = require('opencc-js')

const src = fs.readFileSync(path.join(__dirname, '../locale/zh-CN.js'), 'utf8').replace('export default', 'module.exports =')
const m = { exports: {} }
new Function('module', 'exports', src)(m, m.exports)
const zhCN = m.exports

const conv = OpenCC.Converter({ from: 'cn', to: 'twp' })
// 烘焙术语人工校正
const TERMS = [['定製', '客製'], ['夾心', '夾餡'], ['蛋糕胚', '蛋糕體'], ['軟體', '軟體'], ['信息', '資訊'], ['訊息', '訊息'], ['優惠券', '優惠券'], ['小程序', '小程式'], ['小程式', '小程式']]

const out = {}
for (const k of Object.keys(zhCN)) {
  let v = conv(zhCN[k])
  TERMS.forEach(([a, b]) => { v = v.split(a).join(b) })
  out[k] = v
}
const body = Object.keys(out).map(k => `  ${JSON.stringify(k)}: ${JSON.stringify(out[k])},`).join('\n')
fs.writeFileSync(path.join(__dirname, '../locale/zh-TW.js'), `// 繁體中文（由 scripts/gen-zh-tw.js 自 zh-CN 生成，已校對烘焙術語）\nexport default {\n${body}\n}\n`)
console.log('zh-TW.js 生成完成，共', Object.keys(out).length, '条')
