import { sys, sysNum, slotList } from '@/utils/sys.js'

const pad = n => (n < 10 ? '0' + n : '' + n)
export const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

/**
 * 生成可选日期与时段（第一版：不校验库存，只按提前预订时间和截单时间置灰）
 * 提前预订小时数默认读系统参数 leadTimeHours；时段读 slots；截单读 dailyCutoff。
 * @param {number} leadHours 最小提前预订小时数
 * @param {number} days 展示天数
 */
export function buildDays(leadHours = sysNum('leadTimeHours', 0), days = 14) {
  const now = new Date()
  const cutoff = sys('dailyCutoff')
  let earliest = new Date(now.getTime() + leadHours * 3600 * 1000)
  // 截单：每日截单时间之后，次日单截止
  if (leadHours > 0 && /^\d{1,2}:\d{2}$/.test(cutoff)) {
    const [ch, cm] = cutoff.split(':').map(Number)
    if (now.getHours() > ch || (now.getHours() === ch && now.getMinutes() >= cm)) {
      earliest = new Date(earliest.getTime() + 24 * 3600 * 1000)
    }
  }
  const slotNames = slotList()
  const out = []
  for (let i = 0; i < days; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i)
    const date = ymd(d)
    let slots
    if (slotNames.length) {
      slots = slotNames.map(slot => {
        const sh = Number(slot.split('-')[0].split(':')[0])
        const start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), sh, 0)
        const closed = start.getTime() < earliest.getTime()
        return { slot, status: closed ? 'closed' : 'ok', disabled: closed }
      })
    } else {
      // 未配置时段：按整天计算，当天 23:59 仍早于最早可取时间则不可约
      const end = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59)
      slots = []
      var allClosed = end.getTime() < earliest.getTime()
    }
    const closed = slotNames.length ? slots.every(s => s.disabled) : allClosed
    out.push({ date, day: d.getDate(), month: d.getMonth() + 1, week: d.getDay(), status: closed ? 'closed' : 'ok', slots, disabled: closed })
  }
  return out
}
