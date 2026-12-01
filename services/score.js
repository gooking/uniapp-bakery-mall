import WXAPI from 'apifm-uniapp'
import store from '@/store'

// 积分中心（api工厂）：资产 userAmountV2、签到 scoreSign / scoreTodaySignedInfo / scoreSignRules / scoreSignLogs、
// 明细 scoreLogs、赠送规则 scoreRules、积分换余额 scoreExchangeCash、积分券兑换 scoreExchange、到期统计 expireScorestatistics

const token = () => store.state.token
const p2 = n => (n < 10 ? '0' + n : '' + n)
const ymd = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`

// 积分概况：可用积分、累计获得
export async function getScoreInfo() {
  if (!token()) return { score: 0, totalScore: 0 }
  try {
    const res = await WXAPI.userAmountV2(token())
    if (res.code === 0 && res.data) return { score: res.data.score || 0, totalScore: res.data.totalScore || 0 }
  } catch (e) { /* 忽略 */ }
  return { score: 0, totalScore: 0 }
}

// 30 天内即将到期的积分
export async function getExpiringScore() {
  if (!token()) return 0
  try {
    const res = await WXAPI.expireScorestatistics({ token: token(), day: ymd(new Date(Date.now() + 30 * 86400000)) })
    if (res.code === 0 && res.data) return res.data.sum_score_left || 0
  } catch (e) { /* 忽略 */ }
  return 0
}

// 连续签到赠送规则（按连续天数升序）
export async function getSignRules() {
  try {
    const res = await WXAPI.scoreSignRules()
    if (res.code === 0 && res.data) return res.data.map(r => ({ continuous: r.continuous, score: r.score })).sort((a, b) => a.continuous - b.continuous)
  } catch (e) { /* 忽略 */ }
  return []
}

// 签到状态：{ signed 今日是否已签到, continuous 当前连续签到天数 }
export async function getSignStatus() {
  if (!token()) return { signed: false, continuous: 0 }
  try {
    const res = await WXAPI.scoreTodaySignedInfo(token())
    if (res.code === 0 && res.data) return { signed: true, continuous: res.data.continuous || 1 }
    // 今天没签：昨天签过则连续天数还在，否则从 0 开始
    const logs = await WXAPI.scoreSignLogs({ token: token(), page: 1, pageSize: 1 })
    const last = logs.code === 0 && logs.data && logs.data.result && logs.data.result[0]
    if (last && String(last.dateAdd).slice(0, 10) === ymd(new Date(Date.now() - 86400000))) {
      return { signed: false, continuous: last.continuous || 0 }
    }
  } catch (e) { /* 忽略 */ }
  return { signed: false, continuous: 0 }
}

// 签到。返回接口原始结果，成功时 data.continuous 为连续签到天数
export function doSign() {
  return WXAPI.scoreSign(token())
}

// 积分明细（分页）。score 为带正负号的变动数量
export async function getScoreLogs(page = 1, pageSize = 20) {
  if (!token()) return { list: [], hasMore: false }
  try {
    const res = await WXAPI.scoreLogs({ token: token(), page, pageSize })
    if (res.code === 0 && res.data && res.data.result) {
      const list = res.data.result.map((l, i) => ({
        id: `${l.dateAdd}-${page}-${i}`,
        score: l.behavior === 1 ? -Math.abs(l.score) : Math.abs(l.score),
        left: l.scoreLeft, time: l.dateAdd, text: l.typeStr || '', remark: l.remark || '',
      }))
      return { list, hasMore: page < (res.data.totalPage || 0) }
    }
  } catch (e) { /* 忽略 */ }
  return { list: [], hasMore: false }
}

// 后台设置的积分赠送规则（消费送、好评送等）
export async function getScoreRules() {
  try {
    const res = await WXAPI.scoreRules({})
    if (res.code === 0 && res.data) {
      return res.data.map(r => ({ code: r.code, name: r.codeStr, confine: r.confine || 0, score: r.score || 0, maxPerDay: r.maxPerDay || 0, loop: !!r.loop }))
    }
  } catch (e) { /* 忽略 */ }
  return []
}

// 积分兑换余额：返回 { code, msg, data(增加的余额) }
export function exchangeToCash(score) {
  return WXAPI.scoreExchangeCash(token(), score)
}

// 积分券兑换积分：返回 { code, msg, data({ score }) }
export function exchangeByCode(number) {
  return WXAPI.scoreExchange(token(), number)
}
