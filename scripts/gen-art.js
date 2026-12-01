/**
 * 生成蛋糕插画 SVG（商品图 / 款式图 / Banner 底图）
 * 运行：node scripts/gen-art.js
 * 输出：static/images/cake/*.svg（商品与款式图）；docs/banners/*.svg（Banner 底图，不含文字）
 * Banner 成品 PNG 由 scripts/gen-banners.js 加文案后导出。
 * 说明：无真实摄影图时的占位插画；上线后商家后台商品图会直接替换。
 */
const fs = require('fs')
const path = require('path')
const OUT = path.join(__dirname, '../static/images/cake')
const BANNER_OUT = path.join(__dirname, '../docs/banners')
fs.mkdirSync(OUT, { recursive: true })
fs.mkdirSync(BANNER_OUT, { recursive: true })

// 每款：背景渐变、糕体色、奶油色、夹心色、顶饰类型、层数
const CAKES = {
  strawberry: { bg: ['#FFE9EE', '#FFD3DE'], body: '#F9C6D0', cream: '#FFFDF8', fill: '#F25C7A', top: 'strawberry', tiers: 1 },
  chocolate: { bg: ['#F4E4D6', '#E2C6AE'], body: '#6B4130', cream: '#8A5A42', fill: '#C79A6B', top: 'drip', tiers: 1 },
  matcha: { bg: ['#EAF3E2', '#D3E6C3'], body: '#B9D79F', cream: '#F4FAEC', fill: '#7FB069', top: 'leaf', tiers: 1 },
  mango: { bg: ['#FFF3D6', '#FFE2A3'], body: '#FFE9B3', cream: '#FFFDF6', fill: '#FFB627', top: 'mango', tiers: 1 },
  blueberry: { bg: ['#E8EAFB', '#D3D8F6'], body: '#C9CFF5', cream: '#FBFBFF', fill: '#5C6BC0', top: 'berry', tiers: 1 },
  velvet: { bg: ['#FBE0DF', '#F3BDBB'], body: '#C23B3B', cream: '#FFF8F3', fill: '#FFF8F3', top: 'cherry', tiers: 1 },
  wedding: { bg: ['#F7F1EA', '#EADFD2'], body: '#FFFDF8', cream: '#FFFFFF', fill: '#F4D6C2', top: 'flower', tiers: 2 },
  kids: { bg: ['#E3F2FD', '#CBE6FB'], body: '#FFD6E0', cream: '#A8DADC', fill: '#FFB3C6', top: 'candy', tiers: 2 },
  cheese: { bg: ['#FFF6E8', '#FBE5C6'], body: '#F6D9A8', cream: '#FFF1D6', fill: '#E8843C', top: 'drip-caramel', tiers: 1 },
  naked: { bg: ['#F2F7EC', '#E0EBD3'], body: '#F3DDB6', cream: '#FFFDF8', fill: '#FFFDF8', top: 'fruit', tiers: 2 },
}

function defs(id, [a, b]) {
  return `<defs><linearGradient id="bg${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
<radialGradient id="sh${id}"><stop offset="0" stop-color="#3D2B1F" stop-opacity=".22"/><stop offset="1" stop-color="#3D2B1F" stop-opacity="0"/></radialGradient></defs>`
}

function topper(type, cx, y, c) {
  switch (type) {
    case 'strawberry': {
      let s = ''
      ;[-62, 0, 62].forEach((dx, i) => {
        const x = cx + dx, yy = y - 16 + (i === 1 ? -10 : 0)
        s += `<path d="M${x - 22} ${yy - 14} Q${x} ${yy - 22} ${x + 22} ${yy - 14} Q${x + 18} ${yy + 24} ${x} ${yy + 34} Q${x - 18} ${yy + 24} ${x - 22} ${yy - 14}Z" fill="#E5384F"/><path d="M${x - 12} ${yy - 16} l12 -10 l12 10z" fill="#5FA85F"/><circle cx="${x - 7}" cy="${yy + 4}" r="2" fill="#FFD6DC"/><circle cx="${x + 7}" cy="${yy + 12}" r="2" fill="#FFD6DC"/>`
      })
      return s
    }
    case 'cherry':
      return `<path d="M${cx} ${y - 36} Q${cx + 6} ${y - 62} ${cx + 28} ${y - 68}" stroke="#7FB069" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="${cx}" cy="${y - 20}" r="24" fill="#D91E36"/><circle cx="${cx - 8}" cy="${y - 28}" r="6" fill="#fff" opacity=".5"/>`
    case 'leaf':
      return `<ellipse cx="${cx - 30}" cy="${y - 14}" rx="30" ry="12" fill="#5E9A4E" transform="rotate(-20 ${cx - 30} ${y - 14})"/><ellipse cx="${cx + 30}" cy="${y - 14}" rx="30" ry="12" fill="#6FA86B" transform="rotate(20 ${cx + 30} ${y - 14})"/><circle cx="${cx}" cy="${y - 18}" r="14" fill="#F4FAEC"/>`
    case 'mango':
      return [-50, 0, 50].map(dx => `<path d="M${cx + dx - 22} ${y - 6} q22 -42 44 0 q-22 14 -44 0z" fill="#FFB627"/>`).join('') + `<circle cx="${cx}" cy="${y - 34}" r="9" fill="#E8543C"/>`
    case 'berry':
      return [[-56, 0], [-20, -12], [22, -6], [58, 2], [0, 8]].map(([dx, dy]) => `<circle cx="${cx + dx}" cy="${y - 14 + dy}" r="17" fill="#3F4CA8"/><circle cx="${cx + dx - 5}" cy="${y - 19 + dy}" r="4" fill="#fff" opacity=".4"/>`).join('')
    case 'flower':
      return [-1, 1].map(k => [0, 72, 144, 216, 288].map(a => `<ellipse cx="${cx + k * 52}" cy="${y - 34}" rx="10" ry="18" fill="#F4A7B9" transform="rotate(${a} ${cx + k * 52} ${y - 34}) translate(0 -14)"/>`).join('') + `<circle cx="${cx + k * 52}" cy="${y - 34}" r="9" fill="#FFD95A"/>`).join('') + `<ellipse cx="${cx - 90}" cy="${y - 8}" rx="22" ry="8" fill="#7FB069"/><ellipse cx="${cx + 90}" cy="${y - 8}" rx="22" ry="8" fill="#7FB069"/>`
    case 'candy':
      return `<rect x="${cx - 4}" y="${y - 70}" width="8" height="52" rx="4" fill="#fff"/><path d="M${cx} ${y - 70} l0 -6" stroke="#FF6B6B" stroke-width="8" stroke-linecap="round"/><circle cx="${cx - 54}" cy="${y - 14}" r="14" fill="#FFD95A"/><circle cx="${cx + 54}" cy="${y - 14}" r="14" fill="#8ECAE6"/><circle cx="${cx}" cy="${y - 22}" r="16" fill="#FF8FA3"/>`
    case 'fruit':
      return `<circle cx="${cx - 54}" cy="${y - 12}" r="18" fill="#E5384F"/><circle cx="${cx - 12}" cy="${y - 22}" r="17" fill="#3F4CA8"/><circle cx="${cx + 30}" cy="${y - 14}" r="18" fill="#FFB627"/><circle cx="${cx + 62}" cy="${y - 8}" r="12" fill="#7FB069"/><ellipse cx="${cx + 8}" cy="${y - 38}" rx="22" ry="8" fill="#5E9A4E"/>`
    default:
      return `<circle cx="${cx}" cy="${y - 16}" r="18" fill="#C79A6B"/><circle cx="${cx - 40}" cy="${y - 10}" r="13" fill="#E8C9A0"/><circle cx="${cx + 40}" cy="${y - 10}" r="13" fill="#E8C9A0"/>`
  }
}

function cakeSvg(name, c, size = 600) {
  const cx = 300
  const baseY = 430
  let g = ''
  g += `<ellipse cx="${cx}" cy="${baseY + 58}" rx="230" ry="26" fill="url(#sh${name})"/>`
  g += `<ellipse cx="${cx}" cy="${baseY + 40}" rx="205" ry="20" fill="#FFFFFF"/><ellipse cx="${cx}" cy="${baseY + 34}" rx="205" ry="18" fill="#FBF1E6"/>`
  let w = 300, y = baseY
  const tierH = c.tiers === 2 ? 90 : 130
  for (let t = 0; t < c.tiers; t++) {
    const x = cx - w / 2
    const top = y - tierH
    g += `<path d="M${x} ${top + 16} v${tierH - 16} a22 22 0 0 0 22 22 h${w - 44} a22 22 0 0 0 22 -22 v-${tierH - 16}z" fill="${c.body}"/>`
    g += `<rect x="${x}" y="${top + tierH * 0.55}" width="${w}" height="12" fill="${c.fill}" opacity=".85"/>`
    // 顶面奶油 + 滴落
    let d = `M${x} ${top + 22} Q${x} ${top} ${x + 24} ${top} L${x + w - 24} ${top} Q${x + w} ${top} ${x + w} ${top + 22}`
    const n = Math.round(w / 38)
    for (let i = n; i > 0; i--) {
      const px = x + (w * i) / n
      const dep = 22 + ((i * 17) % 4) * 9
      d += ` Q${px - w / n / 4} ${top + 22 + dep} ${px - w / n / 2} ${top + 22} Q${px - (w / n) * 0.75} ${top + 22 + dep * 0.4} ${px - w / n} ${top + 22}`
    }
    d += 'Z'
    g += `<path d="${d}" fill="${c.cream}"/>`
    g += `<ellipse cx="${cx}" cy="${top + 6}" rx="${w / 2 - 6}" ry="10" fill="#fff" opacity=".35"/>`
    y = top
    w -= 90
  }
  g += topper(c.top, cx, y, c)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">${defs(name, c.bg)}<rect width="${size}" height="${size}" fill="url(#bg${name})"/>
<circle cx="90" cy="100" r="60" fill="#fff" opacity=".35"/><circle cx="520" cy="150" r="36" fill="#fff" opacity=".3"/><circle cx="500" cy="520" r="70" fill="#fff" opacity=".22"/>${g}</svg>`
}

for (const [name, c] of Object.entries(CAKES)) {
  fs.writeFileSync(path.join(OUT, `${name}.svg`), cakeSvg(name, c))
  console.log('✓', name)
}

// Banner 底图：横版，大蛋糕居右，左侧留白放文字（文字由 gen-banners.js 叠加）
const BANNERS = {
  'banner-1': ['#FFE3CF', '#F9B98A', 'strawberry'],
  'banner-2': ['#F7E6EC', '#F2B8C9', 'wedding'],
  'banner-3': ['#E6D3C3', '#B98B6A', 'chocolate'],
}
for (const [name, [a, b, cake]] of Object.entries(BANNERS)) {
  const inner = cakeSvg('b' + name.slice(-1), CAKES[cake]).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '').replace(/<rect width="600" height="600"[^>]*\/>/, '')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 750 410" width="750" height="410"><defs><linearGradient id="bn${name}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
<rect width="750" height="410" fill="url(#bn${name})"/><circle cx="120" cy="60" r="90" fill="#fff" opacity=".25"/><circle cx="660" cy="380" r="120" fill="#fff" opacity=".18"/>
<g transform="translate(330 -10) scale(0.8)">${inner}</g></svg>`
  fs.writeFileSync(path.join(BANNER_OUT, name + '.svg'), svg)
  console.log('✓', name)
}
