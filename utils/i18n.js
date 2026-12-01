import store from '@/store'
import zhCN from '@/locale/zh-CN.js'
import zhTW from '@/locale/zh-TW.js'
import en from '@/locale/en.js'

const messages = { 'zh-CN': zhCN, 'zh-TW': zhTW, en }

export const LANGS = [
  { key: 'zh-CN', label: '简体中文' },
  { key: 'zh-TW', label: '繁體中文' },
  { key: 'en', label: 'English' },
]

export function getLang() {
  return store.state.lang || 'zh-CN'
}

// 文案翻译：缺失回退 zh-CN，再回退 key；{n} 占位符替换
export function t(key, params) {
  const lang = getLang()
  let s = (messages[lang] && messages[lang][key]) || messages['zh-CN'][key] || key
  if (params) {
    Object.keys(params).forEach(k => {
      s = s.split('{' + k + '}').join(params[k])
    })
  }
  return s
}

// 读取多语言对象 / 商品 extJson 的 xxx_i18n
export function pick(obj, lang) {
  const l = lang || getLang()
  if (!obj) return ''
  if (typeof obj === 'string') return obj
  return obj[l] || obj['zh-CN'] || obj.en || ''
}

// 金额格式化
export function money(v) {
  const n = Number(v || 0)
  return n % 1 === 0 ? String(n) : n.toFixed(2)
}

// 日期显示（2026-05-10 → 本地化）
export function fmtDate(d) {
  if (!d) return ''
  const [y, m, day] = String(d).slice(0, 10).split('-')
  const lang = getLang()
  if (lang === 'en') {
    const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][Number(m) - 1]
    return `${mon} ${Number(day)}, ${y}`
  }
  return `${y}年${Number(m)}月${Number(day)}日`
}

// 时段本地化：英文 2:00–4:00 PM
export function fmtSlot(slot) {
  if (!slot) return ''
  if (getLang() !== 'en') return slot
  const [a, b] = slot.split('-')
  const h = s => {
    const n = Number(s.split(':')[0])
    return { n: n % 12 === 0 ? 12 : n % 12, p: n >= 12 ? 'PM' : 'AM' }
  }
  const A = h(a), B = h(b)
  return A.p === B.p ? `${A.n}:00–${B.n}:00 ${B.p}` : `${A.n}:00 ${A.p}–${B.n}:00 ${B.p}`
}

export default { t, pick, money, fmtDate, fmtSlot, getLang, LANGS }
