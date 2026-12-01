import store from '@/store'

// 读取后台系统参数（App 启动时由 config.sysconfigkeys 批量拉取并缓存到 store.sysconfigMap）
export function sys(key) {
  const m = store.state.sysconfigMap || {}
  const v = m[key]
  return v === undefined || v === null ? '' : String(v).trim()
}

export function sysNum(key, def = 0) {
  const n = Number(sys(key))
  return isNaN(n) || sys(key) === '' ? def : n
}

// 定制蛋糕对应的后台商品 ID（0 = 未配置）
export function customGoodsId() {
  return sysNum('customGoodsId', 0)
}

// 取货时段：系统参数 slots，JSON 数组字符串，如 ["10:00-12:00", "14:00-16:00", "16:00-18:00"]；未配置则无时段
// 兼容：已是数组 / 逗号分隔的旧格式
export function slotList() {
  const raw = (store.state.sysconfigMap || {}).slots
  let arr = []
  if (Array.isArray(raw)) arr = raw
  else if (typeof raw === 'string' && raw.trim()) {
    try {
      const v = JSON.parse(raw)
      arr = Array.isArray(v) ? v : [String(v)]
    } catch (e) {
      arr = raw.replace(/[\[\]"']/g, '').split(/[,，;；]/)
    }
  }
  return arr.map(s => String(s).trim()).filter(s => /^\d{1,2}:\d{2}-\d{1,2}:\d{2}$/.test(s))
}