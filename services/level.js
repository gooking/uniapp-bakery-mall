import WXAPI from 'apifm-uniapp'
import store from '@/store'

// 会员等级（api工厂）：等级列表 userLevelList、当前等级 userDetail、升级进度 userAmountV2、购买 userLevelPrices / userLevelBuy

const token = () => store.state.token
const num = v => Number(v) || 0
const ids = s => String(s || '').split(',').map(x => x.trim()).filter(Boolean)

function fromApi(l) {
  return {
    id: l.id, name: l.name, level: num(l.level),
    rebate: l.rebate === undefined || l.rebate === null ? 10 : num(l.rebate), // 10 = 不打折，8.5 = 8.5 折
    upgradeAmount: num(l.upgradeAmount), upgradePayNumber: num(l.upgradePayNumber), upgradeScore: num(l.upgradeScore),
    upgradeSendScore: num(l.upgradeSendScore), upgradeCoupons: ids(l.upgradeSendCoupons).length,
    monthScore: num(l.sendPerMonthScore), monthCoupons: ids(l.sendPerMonthCoupons).length,
    fanliPercent: num(l.fanliPercent),
    validityUnit: l.defValidityUnit, validityDuration: num(l.defValidityDuration),
    validityBegin: String(l.defValidityDayBegin || '').slice(0, 10), validityEnd: String(l.defValidityDayEnd || '').slice(0, 10),
  }
}

// 后台设置的所有会员等级，按级别从低到高
export async function listLevels() {
  try {
    const res = await WXAPI.userLevelList({ page: 1, pageSize: 50 })
    if (res.code === 0 && res.data && res.data.result) {
      return res.data.result.filter(l => l.status === undefined || l.status === 0).map(fromApi).sort((a, b) => a.level - b.level)
    }
  } catch (e) { /* 忽略 */ }
  return []
}

// 升级条件的三个维度（满足任意一个即可升级），have 取自用户资产
const DIMS = [
  { key: 'amount', need: 'upgradeAmount', have: 'totleConsumed' },
  { key: 'payNumber', need: 'upgradePayNumber', have: 'totalPayNumber' },
  { key: 'score', need: 'upgradeScore', have: 'totalScore' },
]

// 距离下一等级的进度：取完成度最高的那一项作为主进度
function progressTo(next, asset) {
  if (!next) return null
  let best = null
  DIMS.forEach(d => {
    const need = next[d.need]
    if (!need) return
    const have = num(asset[d.have])
    const ratio = Math.min(1, have / need)
    if (!best || ratio > best.ratio) best = { type: d.key, have, need, remain: Math.max(0, need - have), ratio }
  })
  return best && { ...best, percent: Math.round(best.ratio * 100) }
}

// 当前等级 + 下一等级 + 升级进度
// 返回 { levels, current(null 表示还没有等级), next(null 表示已是最高), progress, asset }
export async function getLevelInfo() {
  const levels = await listLevels()
  let curId = 0
  let asset = {}
  if (token()) {
    try {
      const [detail, amount] = await Promise.all([WXAPI.userDetail(token()), WXAPI.userAmountV2(token())])
      if (detail.code === 0 && detail.data) {
        store.commit('$uStore', { name: 'apiUserInfoMap', value: detail.data })
        curId = (detail.data.userLevel && detail.data.userLevel.id) || (detail.data.base && detail.data.base.levelId) || 0
      }
      if (amount.code === 0 && amount.data) asset = amount.data
    } catch (e) { /* 忽略 */ }
  }
  const current = levels.find(l => l.id === curId) || null
  const next = levels.find(l => l.level > (current ? current.level : -1)) || null
  return { levels, current, next, progress: progressTo(next, asset), asset }
}

// 某个等级的收费项目（可付费开通时才有）
export async function getLevelPrices(levelId) {
  try {
    const res = await WXAPI.userLevelPrices(levelId)
    if (res.code === 0 && res.data) return res.data.map(p => ({ id: p.id, price: p.price, duration: p.duration, unit: p.unit, unitStr: p.unitStr || '' }))
  } catch (e) { /* 忽略 */ }
  return []
}

// 用余额购买会员等级。返回接口原始结果（code 20000 = 余额不足）
export function buyLevel(priceId) {
  return WXAPI.userLevelBuy(token(), priceId)
}
