import WXAPI from 'apifm-uniapp'
import store from '@/store'

// 优惠券（api工厂）：我的券 myCoupons、可领券 coupons、领取 fetchCoupons

const token = () => store.state.token
const day = s => String(s || '').slice(0, 10)

// 用户名下的券（myCoupons）→ 页面结构
function fromMine(c) {
  return {
    id: c.id, pid: c.pid, name: c.name,
    money: c.money, moneyType: c.moneyType,
    threshold: c.moneyHreshold || 0,
    dateStart: day(c.dateStart), dateEnd: day(c.dateEnd),
    status: c.status, // 0 正常 1 失效 2 过期 3 已使用
    onlyFreight: !!c.onlyFreight,
  }
}

// 我的全部优惠券（含已使用、已过期），可用的排前面
export async function listMyCoupons() {
  if (!token()) return []
  try {
    const res = await WXAPI.myCoupons({ token: token() })
    if (res.code === 0 && res.data) {
      return res.data.map(fromMine).sort((a, b) => (a.status === 0 ? 0 : 1) - (b.status === 0 ? 0 : 1) || a.dateEnd.localeCompare(b.dateEnd))
    }
  } catch (e) { /* 忽略 */ }
  return []
}

// 下单可选的券：正常状态、非“仅运费券”（本店全场包邮，运费券用不上）
export async function listCoupons() {
  if (!token()) return []
  try {
    const res = await WXAPI.myCoupons({ token: token(), status: 0 })
    if (res.code === 0 && res.data) return res.data.map(fromMine).filter(c => !c.onlyFreight)
  } catch (e) { /* 忽略 */ }
  return []
}

// 领券中心：后台设置为“前台展示”的可领券规则
export async function listCenterCoupons() {
  try {
    const res = await WXAPI.coupons(token() ? { token: token() } : {})
    if (res.code === 0 && res.data) {
      return res.data
        .filter(c => c.showInFront !== false)
        .map(c => ({
          id: c.id, name: c.name,
          moneyMin: c.moneyMin, moneyMax: c.moneyMax,
          threshold: c.moneyHreshold || 0,
          needScore: c.needScore || 0, needAmount: c.needAmount || 0,
          needPwd: c.pwd === 'Y',
          left: c.numberLeft, personMax: c.numberPersonMax || 0,
          days: c.dateEndType === 1 ? c.dateEndDays || 0 : 0,
          dateEnd: c.dateEndType === 1 ? '' : day(String(c.dateRange || '').split('/')[1]),
        }))
    }
  } catch (e) { /* 忽略 */ }
  return []
}

// 领取。rule 为领券中心的规则，pwd 为口令券的口令。返回接口原始结果 { code, msg, data }
export function claimCoupon(rule, pwd = '') {
  const data = { id: rule.id, token: token(), detect: false }
  if (pwd) data.pwd = pwd
  return WXAPI.fetchCoupons(data)
}
