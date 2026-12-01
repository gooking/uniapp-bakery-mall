/**
 * 生成「甜圈」蛋糕小程序 TabBar PNG 图标
 * 纯 Node.js，无第三方依赖，运行：node scripts/gen-icons.js
 * 尺寸：81×81px（微信 tabBar 推荐尺寸）
 *
 * 图标：首页(房子) / 分类(四宫格) / 定制(焦糖圆底+蛋糕，居中凸起感) / 购物车 / 我的(人形)
 */

const fs = require('fs')
const path = require('path')
const zlib = require('zlib')

const SIZE = 81
const OUT_DIR = path.join(__dirname, '../static/images/nav')

const COLOR_OFF = [0xa8, 0x92, 0x7f] // 未选中：暖灰棕
const COLOR_ON = [0xe8, 0x84, 0x3c] // 选中：焦糖橙

// ─── PNG 编码 ────────────────────────────────────────────
function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i]
    for (let j = 0; j < 8; j++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  }
  return (c ^ 0xffffffff) >>> 0
}
function chunk(type, data) {
  const tb = Buffer.from(type, 'ascii')
  const lb = Buffer.alloc(4)
  lb.writeUInt32BE(data.length)
  const cb = Buffer.alloc(4)
  cb.writeUInt32BE(crc32(Buffer.concat([tb, data])))
  return Buffer.concat([lb, tb, data, cb])
}
function makePNG(buf) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(SIZE, 0)
  ihdr.writeUInt32BE(SIZE, 4)
  ihdr[8] = 8
  ihdr[9] = 6
  const raw = []
  for (let y = 0; y < SIZE; y++) {
    raw.push(0)
    for (let x = 0; x < SIZE; x++) {
      const i = (y * SIZE + x) * 4
      raw.push(buf[i], buf[i + 1], buf[i + 2], buf[i + 3])
    }
  }
  const idat = zlib.deflateSync(Buffer.from(raw))
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))])
}

// ─── 画布（浮点覆盖率 + 标准 over 合成）──────────────────────
class Canvas {
  constructor() {
    this.px = new Float32Array(SIZE * SIZE * 4) // 预乘前的 r g b a(0..1)
  }
  _put(x, y, r, g, b, a) {
    if (x < 0 || y < 0 || x >= SIZE || y >= SIZE || a <= 0) return
    const i = (y * SIZE + x) * 4
    const da = this.px[i + 3]
    const oa = a + da * (1 - a)
    if (oa <= 0) return
    this.px[i] = (r * a + this.px[i] * da * (1 - a)) / oa
    this.px[i + 1] = (g * a + this.px[i + 1] * da * (1 - a)) / oa
    this.px[i + 2] = (b * a + this.px[i + 2] * da * (1 - a)) / oa
    this.px[i + 3] = oa
  }
  // 抗锯齿实心圆
  disc(cx, cy, radius, [r, g, b], alpha = 1) {
    for (let y = Math.floor(cy - radius - 1); y <= Math.ceil(cy + radius + 1); y++) {
      for (let x = Math.floor(cx - radius - 1); x <= Math.ceil(cx + radius + 1); x++) {
        const d = Math.hypot(x - cx, y - cy)
        const a = Math.max(0, Math.min(1, radius + 0.5 - d))
        this._put(x, y, r, g, b, a * alpha)
      }
    }
  }
  // 圆角线（沿路径扫 disc）
  line(x0, y0, x1, y1, w, col, alpha = 1) {
    const len = Math.hypot(x1 - x0, y1 - y0)
    const steps = Math.max(1, Math.ceil(len * 2))
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      this.disc(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, w / 2, col, alpha)
    }
  }
  arc(cx, cy, radius, a0, a1, w, col) {
    const steps = Math.ceil(Math.abs(a1 - a0) * radius * 2)
    for (let i = 0; i <= steps; i++) {
      const a = a0 + ((a1 - a0) * i) / steps
      this.disc(cx + radius * Math.cos(a), cy + radius * Math.sin(a), w / 2, col)
    }
  }
  // 填充多边形（4x4 超采样）
  poly(pts, [r, g, b], alpha = 1) {
    const xs = pts.map(p => p[0])
    const ys = pts.map(p => p[1])
    const inside = (px, py) => {
      let c = false
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i]
        const [xj, yj] = pts[j]
        if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) c = !c
      }
      return c
    }
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
      for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) {
        let hit = 0
        for (let sy = 0; sy < 4; sy++) for (let sx = 0; sx < 4; sx++) if (inside(x + (sx + 0.5) / 4, y + (sy + 0.5) / 4)) hit++
        this._put(x, y, r, g, b, (hit / 16) * alpha)
      }
    }
  }
  // 圆角矩形（填充）
  rrect(x, y, w, h, rad, col, alpha = 1) {
    for (let py = Math.floor(y) - 1; py <= Math.ceil(y + h) + 1; py++) {
      for (let px = Math.floor(x) - 1; px <= Math.ceil(x + w) + 1; px++) {
        let cov = 0
        for (let sy = 0; sy < 3; sy++) {
          for (let sx = 0; sx < 3; sx++) {
            const fx = px + (sx + 0.5) / 3
            const fy = py + (sy + 0.5) / 3
            const qx = Math.max(x + rad - fx, 0, fx - (x + w - rad))
            const qy = Math.max(y + rad - fy, 0, fy - (y + h - rad))
            if (fx >= x && fx <= x + w && fy >= y && fy <= y + h && Math.hypot(qx, qy) <= rad) cov++
          }
        }
        this._put(px, py, col[0], col[1], col[2], (cov / 9) * alpha)
      }
    }
  }
  // 描边圆角矩形
  rrectStroke(x, y, w, h, rad, sw, col) {
    // 外轮廓填充，再用透明“擦除”不可行，这里用路径采样
    const pts = []
    const seg = (cx, cy, a0) => {
      for (let i = 0; i <= 8; i++) {
        const a = a0 + (Math.PI / 2) * (i / 8)
        pts.push([cx + rad * Math.cos(a), cy + rad * Math.sin(a)])
      }
    }
    seg(x + w - rad, y + rad, -Math.PI / 2)
    seg(x + w - rad, y + h - rad, 0)
    seg(x + rad, y + h - rad, Math.PI / 2)
    seg(x + rad, y + rad, Math.PI)
    pts.push(pts[0])
    for (let i = 0; i < pts.length - 1; i++) this.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], sw, col)
  }
  toPNG() {
    const out = new Uint8Array(SIZE * SIZE * 4)
    for (let i = 0; i < SIZE * SIZE; i++) {
      out[i * 4] = Math.round(this.px[i * 4])
      out[i * 4 + 1] = Math.round(this.px[i * 4 + 1])
      out[i * 4 + 2] = Math.round(this.px[i * 4 + 2])
      out[i * 4 + 3] = Math.round(this.px[i * 4 + 3] * 255)
    }
    return makePNG(out)
  }
}

const CX = SIZE / 2
const W = 4.2 // 描边宽度

// 首页：房子
function drawHome(c, col) {
  c.line(10, 38, CX, 12, W, col)
  c.line(CX, 12, 71, 38, W, col)
  c.line(17, 33, 17, 68, W, col)
  c.line(64, 33, 64, 68, W, col)
  c.line(17, 68, 64, 68, W, col)
  // 门
  c.line(33, 68, 33, 50, W, col)
  c.line(48, 68, 48, 50, W, col)
  c.line(33, 50, 48, 50, W, col)
}

// 分类：四宫格
function drawCategory(c, col) {
  c.rrectStroke(11, 11, 25, 25, 7, W, col)
  c.rrectStroke(45, 11, 25, 25, 7, W, col)
  c.rrectStroke(11, 45, 25, 25, 7, W, col)
  c.rrectStroke(45, 45, 25, 25, 7, W, col)
}

// 定制（中间凸起）：焦糖圆底 + 白色蛋糕
function drawCustom(c, col, on) {
  const base = on ? [0xd9, 0x73, 0x2f] : [0xe8, 0x84, 0x3c]
  c.disc(CX, CX, 38, base)
  c.disc(CX, CX - 1, 36, on ? [0xf0, 0x97, 0x5a] : [0xf0, 0x97, 0x5a], 0.55)
  const white = [255, 255, 255]
  // 糕体
  c.rrect(22, 41, 37, 20, 4, white)
  // 奶油顶（带滴落）
  c.rrect(22, 35, 37, 10, 5, white)
  for (const x of [28, 40.5, 53]) c.disc(x, 46, 3.2, white)
  // 夹心线
  c.line(24, 53, 57, 53, 2.2, base, 0.55)
  // 樱桃
  c.disc(CX, 28, 5, [0xff, 0xe0, 0xe0])
  c.line(CX, 24, CX + 5, 18, 2, white)
}

// 购物车
function drawCart(c, col) {
  c.line(8, 14, 17, 14, W, col)
  c.line(17, 14, 25, 50, W, col)
  c.line(25, 50, 64, 50, W, col)
  c.line(22, 26, 70, 26, W, col)
  c.line(70, 26, 64, 50, W, col)
  c.disc(32, 62, 5.5, col)
  c.disc(58, 62, 5.5, col)
}

// 我的：人形
function drawMine(c, col) {
  c.arc(CX, 26, 13, 0, Math.PI * 2, W, col)
  c.arc(CX, 74, 28, Math.PI * 1.17, Math.PI * 1.83, W, col)
  c.line(CX - 26 + 0.5, 62, CX - 26 + 0.5, 62, W, col)
}

const icons = [
  ['tab-home', drawHome],
  ['tab-category', drawCategory],
  ['tab-custom', drawCustom],
  ['tab-cart', drawCart],
  ['tab-mine', drawMine],
]

fs.mkdirSync(OUT_DIR, { recursive: true })
for (const [name, fn] of icons) {
  for (const on of [false, true]) {
    const cv = new Canvas()
    fn(cv, on ? COLOR_ON : COLOR_OFF, on)
    const file = path.join(OUT_DIR, `${name}-${on ? 'on' : 'off'}.png`)
    fs.writeFileSync(file, cv.toPNG())
    console.log('✓', path.basename(file))
  }
}
console.log('Done →', OUT_DIR)
