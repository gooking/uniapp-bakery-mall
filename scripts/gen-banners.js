/**
 * 生成首页 Banner 成品 PNG（含文案），上传到 api工厂后台「Banner 管理」，类型 index
 * 前置：node scripts/gen-art.js 生成底图；npm i @resvg/resvg-js；
 * 运行：NODE_PATH=<含 @resvg/resvg-js 的 node_modules> node scripts/gen-banners.js
 * 输出：docs/banners/banner-{1,2,3}.png（1500×820，比例与首页轮播 694×380rpx 一致）
 */
const fs = require('fs')
const path = require('path')
const { Resvg } = require('@resvg/resvg-js')

const DIR = path.join(__dirname, '../docs/banners')
const COPY = {
  'banner-1': { title: ['草莓季限定'], sub: '红颜草莓 × 北海道奶油', btn: '立即选购 ›' },
  'banner-2': { title: ['定制你的', '专属蛋糕'], sub: '写字实时预览 · 提前预约', btn: '开始定制 ›' },
  'banner-3': { title: ['储值送好礼'], sub: '充 500 送 60 · 余额直接抵扣', btn: '立即储值 ›' },
}
const FONT = "'Microsoft YaHei','PingFang SC','Noto Sans CJK SC',sans-serif"
const SERIF = "'SimSun','Songti SC','Noto Serif CJK SC',serif"

for (const [name, c] of Object.entries(COPY)) {
  const base = fs.readFileSync(path.join(DIR, name + '.svg'), 'utf8')
  const lines = c.title.map((t, i) => `<text x="52" y="${150 + i * 62}" font-family="${SERIF}" font-size="52" font-weight="900" fill="#3D2B1F" letter-spacing="2">${t}</text>`).join('')
  const subY = 150 + (c.title.length - 1) * 62 + 48
  const text = `${lines}
<text x="52" y="${subY}" font-family="${FONT}" font-size="22" fill="#6B4A37">${c.sub}</text>
<rect x="52" y="${subY + 34}" width="170" height="52" rx="26" fill="#3D2B1F"/>
<text x="137" y="${subY + 68}" font-family="${FONT}" font-size="22" fill="#FFE9D2" text-anchor="middle" letter-spacing="2">${c.btn}</text>`
  const svg = base.replace('</svg>', text + '</svg>')
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1500 }, font: { loadSystemFonts: true } }).render().asPng()
  fs.writeFileSync(path.join(DIR, name + '.png'), png)
  console.log('✓', name + '.png')
}
