/**
 * 生成首页金刚区 8 个图标 PNG（192×192，圆角渐变底 + 白色图形）
 * 运行：NODE_PATH=<含 @resvg/resvg-js 的 node_modules> node scripts/gen-kk.js
 * 输出：static/images/kk/{custom,birthday,tea,coupon,recharge,shop,gallery,service}.png
 */
const fs = require('fs')
const path = require('path')
const { Resvg } = require('@resvg/resvg-js')
const OUT = path.join(__dirname, '../static/images/kk')
fs.mkdirSync(OUT, { recursive: true })

const W = '#FFFFFF'
// 每个图标：渐变起止色 + 96×96 坐标系内的图形
const ICONS = {
  // 蛋糕
  custom: ['#F8B27A', '#E8843C', `
    <rect x="24" y="52" width="48" height="24" rx="6" fill="${W}"/>
    <path d="M24 56 Q24 44 36 44 L60 44 Q72 44 72 56 Z" fill="${W}" opacity=".9"/>
    <path d="M28 56 q4 8 8 0 q4 8 8 0 q4 8 8 0 q4 8 8 0 q4 8 8 0" fill="none" stroke="#F4A7B9" stroke-width="3" stroke-linecap="round"/>
    <rect x="46" y="28" width="4" height="16" rx="2" fill="${W}"/>
    <path d="M48 18 q5 6 0 10 q-5 -4 0 -10z" fill="#FFE08A"/>`],
  // 礼盒
  birthday: ['#F9B6C8', '#EE7FA0', `
    <rect x="24" y="42" width="48" height="32" rx="5" fill="${W}"/>
    <rect x="20" y="34" width="56" height="12" rx="5" fill="${W}"/>
    <rect x="44" y="34" width="8" height="40" fill="#EE7FA0" opacity=".85"/>
    <path d="M48 34 C38 22 28 28 36 34 Z M48 34 C58 22 68 28 60 34 Z" fill="${W}"/>`],
  // 下午茶：咖啡杯 + 蛋糕片
  tea: ['#FCD97A', '#F5A623', `
    <path d="M26 40 h38 v14 a16 16 0 0 1 -16 16 h-6 a16 16 0 0 1 -16 -16 z" fill="${W}"/>
    <path d="M64 44 h4 a8 8 0 0 1 0 16 h-5" fill="none" stroke="${W}" stroke-width="5" stroke-linecap="round"/>
    <rect x="22" y="72" width="46" height="5" rx="2.5" fill="${W}" opacity=".85"/>
    <path d="M38 22 q-5 5 0 10 M48 20 q-5 5 0 10 M58 22 q-5 5 0 10" fill="none" stroke="${W}" stroke-width="3.5" stroke-linecap="round" opacity=".9"/>`],
  // 优惠券
  coupon: ['#A9D88F', '#5FA85F', `
    <path d="M20 34 h56 v10 a6 6 0 0 0 0 12 v10 h-56 v-10 a6 6 0 0 0 0 -12 z" fill="${W}"/>
    <line x1="58" y1="38" x2="58" y2="62" stroke="#5FA85F" stroke-width="3" stroke-dasharray="4 4"/>
    <text x="38" y="58" font-family="Arial,sans-serif" font-size="24" font-weight="900" fill="#5FA85F" text-anchor="middle">¥</text>`],
  // 储值：卡片 + 金币
  recharge: ['#A5ADF0', '#6C7BD9', `
    <rect x="18" y="32" width="54" height="38" rx="7" fill="${W}"/>
    <rect x="18" y="42" width="54" height="9" fill="#6C7BD9" opacity=".75"/>
    <rect x="25" y="58" width="16" height="5" rx="2.5" fill="#6C7BD9" opacity=".6"/>
    <circle cx="68" cy="62" r="16" fill="#FFD95A"/>
    <circle cx="68" cy="62" r="11" fill="none" stroke="#E8A317" stroke-width="2.5"/>
    <text x="68" y="68" font-family="Arial,sans-serif" font-size="16" font-weight="900" fill="#E8A317" text-anchor="middle">¥</text>`],
  // 门店：定位针
  shop: ['#F8B27A', '#E8843C', `
    <path d="M48 20 a20 20 0 0 1 20 20 c0 16 -20 36 -20 36 s-20 -20 -20 -36 a20 20 0 0 1 20 -20z" fill="${W}"/>
    <circle cx="48" cy="40" r="8" fill="#E8843C"/>
    <ellipse cx="48" cy="80" rx="18" ry="4" fill="${W}" opacity=".5"/>`],
  // 相册：相框 + 山 + 太阳
  gallery: ['#F9B6C8', '#EE7FA0', `
    <rect x="20" y="26" width="56" height="44" rx="7" fill="${W}"/>
    <circle cx="36" cy="40" r="6" fill="#FFD95A"/>
    <path d="M22 66 L40 48 L52 60 L60 52 L74 66 Q74 70 70 70 L26 70 Q22 70 22 66Z" fill="#EE7FA0" opacity=".85"/>`],
  // 客服：对话气泡
  service: ['#A9D88F', '#5FA85F', `
    <path d="M24 30 h48 a6 6 0 0 1 6 6 v24 a6 6 0 0 1 -6 6 h-26 l-12 10 v-10 h-10 a6 6 0 0 1 -6 -6 v-24 a6 6 0 0 1 6 -6z" fill="${W}"/>
    <circle cx="38" cy="48" r="4" fill="#5FA85F"/><circle cx="50" cy="48" r="4" fill="#5FA85F"/><circle cx="62" cy="48" r="4" fill="#5FA85F"/>`],
}

for (const [name, [c1, c2, glyph]] of Object.entries(ICONS)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>
<rect width="96" height="96" rx="30" fill="url(#g)"/>
<ellipse cx="34" cy="20" rx="34" ry="16" fill="#fff" opacity=".18"/>
${glyph}</svg>`
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: 192 }, font: { loadSystemFonts: true } }).render().asPng()
  fs.writeFileSync(path.join(OUT, name + '.png'), png)
  console.log('✓', name + '.png')
}
