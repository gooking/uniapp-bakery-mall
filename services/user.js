import WXAPI from 'apifm-uniapp'
import store from '@/store'
import config from '@/config.js'

const commit = (name, value) => store.commit('$uStore', { name, value })

export function isLogined() {
  return !!store.state.token
}

// 拉取用户详情并写入 store（头像、昵称等回显用）
export async function refreshUserInfo() {
  if (!store.state.token) return null
  try {
    const res = await WXAPI.userDetail(store.state.token)
    if (res.code === 0) { commit('apiUserInfoMap', res.data); return res.data }
  } catch (e) { /* 忽略 */ }
  return null
}

// ---------- 钱包（余额 / 积分）----------
// 用户资产：读取 api工厂 userAmountV2；未登录或失败时返回 0
export async function getWallet() {
  if (!store.state.token) return { balance: 0, score: 0, freeze: 0 }
  try {
    const res = await WXAPI.userAmountV2(store.state.token)
    if (res.code === 0 && res.data) {
      return { balance: res.data.balance || 0, score: res.data.score || 0, freeze: res.data.freeze || 0 }
    }
  } catch (e) { /* 忽略 */ }
  return { balance: 0, score: 0, freeze: 0 }
}

export const getRealWallet = getWallet

// 本地演示钱包：仅用于演示模式下的本地模拟订单支付
export async function getLocalWallet() {
  return { ...store.state.localWallet, local: true }
}
// type：pay 消费 / recharge 充值 / refund 退款，用于余额明细展示
export function localWalletChange(dBalance, dScore = 0, type = '') {
  const w = { ...store.state.localWallet }
  w.balance = Math.round((w.balance + dBalance) * 100) / 100
  w.score = Math.max(0, w.score + dScore)
  if (dBalance !== 0) {
    const d = new Date()
    const p = n => (n < 10 ? '0' + n : '' + n)
    const time = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
    w.logs = [{ type: type || (dBalance > 0 ? 'income' : 'pay'), amount: dBalance, balance: w.balance, time }, ...(w.logs || [])].slice(0, 100)
  }
  commit('localWallet', w)
  return w
}

// 资金明细：读取 api工厂 cashLogsV3，分页。返回 { list, hasMore }
// behavior 0 收入 / 1 支出；amount 为正数，这里按收支转成带符号金额
export async function getCashLogs(page = 1, pageSize = 20) {
  if (!store.state.token) return { list: [], hasMore: false }
  try {
    const res = await WXAPI.cashLogsV3({ token: store.state.token, page, pageSize })
    if (res.code === 0 && res.data && res.data.result) {
      const list = res.data.result.map(l => ({
        id: l.id, amount: l.behavior === 0 ? l.amount : -l.amount, balance: l.balance,
        time: l.dateAdd, text: l.typeStr || '', remark: l.remark || '',
      }))
      return { list, hasMore: page < (res.data.totalPage || 0) }
    }
  } catch (e) { /* 忽略 */ }
  return { list: [], hasMore: false }
}
// 充值赠送规则：读取 api工厂 rechargeSendRules（confine 充值金额，send 赠送金额），按金额从小到大
export async function getRechargeRules() {
  try {
    const res = await WXAPI.rechargeSendRules()
    if (res.code === 0 && res.data) {
      return res.data.map(r => ({ amount: r.confine, gift: r.send || 0, loop: !!r.loop })).sort((a, b) => a.amount - b.amount)
    }
  } catch (e) { /* 忽略 */ }
  return []
}
// ---------- 生日 ----------
// 距离下一个生日的天数
export function daysToBirthday(mmdd) {
  const [m, d] = mmdd.slice(-5).split('-').map(Number)
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  let next = new Date(now.getFullYear(), m - 1, d)
  if (next < today) next = new Date(now.getFullYear() + 1, m - 1, d)
  return Math.round((next - today) / 86400000)
}
