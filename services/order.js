import WXAPI from 'apifm-uniapp'
import store from '@/store'
import { customGoodsId } from '@/utils/sys.js'
import { localWalletChange } from '@/services/user.js'

const commit = (name, value) => store.commit('$uStore', { name, value })
const pad = n => (n < 10 ? '0' + n : '' + n)
const nowStr = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}
const round2 = v => Math.round(v * 100) / 100

/**
 * 订单阶段（UI 统一使用）
 * quote 待确认报价 / unpaid 待付款 / making 制作中 / ready 待取货·配送中 / done 待评价 / reviewed 已完成
 * refunding 退款审核中 / refunded 已退款 / closed 已关闭
 */
export function stageOf(o) {
  if (o.refundStatus === 1) return 'refunding'
  if (o.refundStatus === 2) return 'refunded'
  if (o.status === -1) return 'closed'
  if (o.status === 0) return o.quoteStatus === 'pending' ? 'quote' : 'unpaid'
  if (o.status === 1) return 'making'
  if (o.status === 2) return 'ready'
  if (o.status === 3) return 'done'
  return 'reviewed'
}

// 可申请退款：已付定金、未完成（制作中 / 待取货），且没有进行中的退款
export function canRefund(o) {
  return (o.status === 1 || o.status === 2) && !o.refundStatus
}

export function needBalance(o) {
  // 真实订单的尾款由商家在后台确认（订单扩展属性 balancePaid），前端仅展示；演示订单可在线支付尾款
  return !!o.mock && o.status >= 1 && o.status <= 2 && !o.balancePaid && o.balance > 0
}

// ---------- 创建 ----------
function isMockPayload(p) {
  if (p.kind === 'custom') return !customGoodsId()
  return p.items.every(i => i.demo)
}

export async function createOrder(p) {
  const isCustom = p.kind === 'custom'
  // 定制订单的定金可能高于预估价（定金不低于商品标价），总价取两者较大值
  const total = round2(isCustom ? Math.max(p.total, p.deposit || 0) : p.total)
  const mock = isMockPayload(p)

  if (mock) {
    // 定制蛋糕定金：不低于商品标价，已在页面计算好
    const deposit = isCustom ? round2(p.deposit || 0) : total
    const order = {
      id: Date.now(),
      orderNumber: 'TQ' + Date.now().toString().slice(-10),
      mock: true,
      kind: p.kind,
      status: 0,
      items: p.items,
      custom: p.custom || null,
      pickup: p.pickup,
      remark: p.remark || '',
      goodsAmount: p.goodsAmount,
      deliveryFee: p.deliveryFee || 0,
      couponId: p.couponId || '',
      couponMoney: p.couponMoney || 0,
      total,
      deposit,
      balance: round2(total - deposit),
      depositPaid: false,
      balancePaid: deposit >= total,
      makeStatus: 'pending',
      // 纯参考图定制：待商家确认报价（48 小时未处理自动关单），否则 15 分钟未付款关单
      quoteStatus: p.custom && p.custom.quoteStatus === 'pending' ? 'pending' : 'confirmed',
      refundStatus: 0,
      qudanhao: String(Math.floor(1000 + Math.random() * 9000)),
      dateAdd: nowStr(),
      dateClose: new Date(Date.now() + (p.custom && p.custom.quoteStatus === 'pending' ? 48 * 60 : 15) * 60 * 1000).getTime(),
      logs: [{ key: 'created', time: nowStr() }],
      reviewed: false,
    }
    commit('localOrders', [order, ...store.state.localOrders])
    return { code: 0, order }
  }

  // ---- 真实订单 ----
  const token = store.state.token
  const goodsJson = p.kind === 'custom'
    ? [{ goodsId: customGoodsId(), number: 1, logisticsType: 0 }]
    : p.items.map(i => ({ goodsId: i.goodsId, number: i.number, propertyChildIds: i.propertyChildIds || '', logisticsType: 0 }))
  const ext = {}
  if (p.custom) {
    // 这些字段已有对应的下单参数或可由其他字段推出，不写入扩展属性
    const { version, baseGoodsId, styleKey, quoteStatus, pickup, depositAmount, confirmedAt, lang, ...cfg } = p.custom
    ext.customConfig = JSON.stringify(cfg)
  }
  // 款式（取自图库）：名称 originalName、图片 urlFull
  if (p.custom && p.custom.style) {
    ext.styleName = p.custom.style.originalName
    ext.stylePic = p.custom.style.urlFull
  }
  const params = {
    token,
    goodsJsonStr: JSON.stringify(goodsJson),
    remark: p.remark || '',
    peisongType: p.pickup.type === 'delivery' ? 'kd' : 'zq',
    extJsonStr: JSON.stringify(ext),
  }
  if (p.couponId) params.couponId = p.couponId
  // 定金高于商品标价的部分，以小费(trips)形式计入订单金额
  if (isCustom && p.trips > 0) params.trips = round2(p.trips)
  // 取货日期、时段（自提、同城配送都传）
  params.attendanDay = p.pickup.date
  params.attendanTime = p.pickup.slot
  if (p.pickup.type === 'delivery') {
    const a = p.pickup.address || {}
    Object.assign(params, { linkMan: a.linkMan, mobile: a.mobile, address: a.address, provinceId: a.provinceId, cityId: a.cityId, districtId: a.districtId, code: '000000' })
  } else {
    params.shopIdZt = p.pickup.shopId
    params.shopNameZt = p.pickup.shopName || ''
  }
  const res = await WXAPI.orderCreate(params)
  if (res.code !== 0) return { code: res.code, msg: res.msg }
  const d = res.data
  return {
    code: 0,
    order: {
      id: d.id, orderNumber: d.orderNumber, mock: false, kind: p.kind, status: d.status || 0,
      items: p.items, custom: p.custom || null, pickup: p.pickup, remark: p.remark || '',
      goodsAmount: p.goodsAmount, deliveryFee: d.amountLogistics || 0, couponMoney: d.amountCoupons || 0,
      total: isCustom ? Math.max(total, d.amountReal) : d.amountReal, deposit: d.amountReal,
      balance: isCustom ? Math.max(0, round2(total - d.amountReal)) : 0, depositPaid: false, balancePaid: !isCustom || total <= d.amountReal,
      makeStatus: 'pending', quoteStatus: p.custom ? p.custom.quoteStatus || 'confirmed' : 'confirmed', refundStatus: 0, qudanhao: d.qudanhao, dateAdd: d.dateAdd, dateClose: d.dateClose ? new Date(d.dateClose.replace(/-/g, '/')).getTime() : 0,
      logs: [{ key: 'created', time: d.dateAdd }],
    },
  }
}

// ---------- 读取 ----------
function parseJson(v, def) {
  if (!v) return def
  if (typeof v === 'object') return v
  try { return JSON.parse(v) } catch (e) { return def }
}

// 取货信息不再保存在扩展属性里，由订单自带字段还原：
// 自提 shopIdZt/shopNameZt、取货日期 attendanDay、时段 attendanTime、配送地址 logistics
function pickupOf(info, logistics) {
  const lg = logistics || null
  const delivery = info.peisongType === 'kd' || !!(lg && lg.address)
  const p = {
    type: delivery ? 'delivery' : 'self',
    date: info.attendanDay || '', slot: info.attendanTime || '',
    shopId: info.shopIdZt || info.shopId || 0, shopName: info.shopNameZt || info.shopName || '',
  }
  if (delivery && lg) {
    const region = [lg.provinceStr, lg.cityStr, lg.areaStr].filter(Boolean).join('')
    p.address = { linkMan: lg.linkMan, mobile: lg.mobile, address: lg.address, full: region + (lg.address || '') }
  }
  return p
}

function fromApi(info, goods = [], ext = {}, logistics = null) {
  ext = ext || {}
  const deposit = info.amountReal
  // 订单扩展属性不再保存预估总价/尾款，以实付金额为准，尾款由商家线下多退少补
  const total = deposit
  const balance = 0
  const custom = parseJson(ext.customConfig, null)
  // 纯参考图定制（没选款式、只有参考图）需要商家先报价
  if (custom) custom.quoteStatus = !custom.style && (custom.refImages || []).length ? 'pending' : 'confirmed'
  return {
    id: info.id, orderNumber: info.orderNumber, mock: false,
    kind: ext.customConfig ? 'custom' : 'standard',
    status: info.status,
    items: goods.map(g => ({ goodsId: g.goodsId, name: g.goodsName, nameI18n: { 'zh-CN': g.goodsName }, pic: g.pic, price: g.amountSingle || g.amount, number: g.number, skuName: g.property || '', orderGoodsId: g.id })),
    custom,
    pickup: pickupOf(info, logistics),
    remark: info.remark || '',
    goodsAmount: info.amount, deliveryFee: info.amountLogistics || 0, couponMoney: info.amountCoupons || 0,
    total, deposit, balance, depositPaid: info.status >= 1, balancePaid: true,
    makeStatus: info.status >= 2 ? 'done' : 'making',
    quoteStatus: (custom && custom.quoteStatus) || 'confirmed',
    refundStatus: info.refundStatus === 1 ? 1 : (info.status === -1 && info.hasRefund ? 2 : 0),
    qudanhao: info.qudanhao, dateAdd: info.dateAdd,
    dateClose: info.dateClose ? new Date(String(info.dateClose).replace(/-/g, '/')).getTime() : 0,
    logs: [],
  }
}

export async function listOrders() {
  const mock = (store.state.localOrders || []).map(autoCloseMock)
  let real = []
  if (store.state.token) {
    try {
      const res = await WXAPI.orderList({ token: store.state.token, page: 1, pageSize: 50, showExtJson: true })
      if (res.code === 0 && res.data && res.data.orderList) {
        const gm = res.data.goodsMap || {}
        const lm = res.data.logisticsMap || {}
        real = res.data.orderList.map(o => fromApi(o, gm[o.id] || [], o.extJson, lm[o.id]))
      }
    } catch (e) { /* ignore */ }
  }
  return [...mock, ...real].sort((a, b) => String(b.dateAdd).localeCompare(String(a.dateAdd)))
}

export async function getOrder(id, mock) {
  if (mock) {
    const o = (store.state.localOrders || []).find(x => String(x.id) === String(id))
    return o ? autoCloseMock(o) : null
  }
  const res = await WXAPI.orderDetail(store.state.token, id)
  if (res.code !== 0) return null
  const d = res.data
  const o = fromApi(d.orderInfo, d.goods || [], d.extJson || (d.orderInfo && d.orderInfo.extJson) || {}, d.logistics)
  o.logs = (d.logs || []).map(l => ({ key: 'log', text: l.typeStr, time: l.dateAdd }))
  return o
}

// 待付款超时自动关闭（PRD：15 分钟关单释放产能）
function autoCloseMock(o) {
  if (o.status === 0 && o.dateClose && Date.now() > o.dateClose) {
    const n = { ...o, status: -1, logs: [{ key: 'timeout', time: nowStr() }, ...o.logs] }
    saveMock(n)
    return n
  }
  return o
}

function saveMock(o) {
  commit('localOrders', store.state.localOrders.map(x => (x.id === o.id ? o : x)))
  return o
}

// ---------- 支付 ----------
// kind: 'deposit' | 'balance'（尾款）| 'full'；method: 'balance' | 'wxpay' | 'offline'
export function mockPay(order, kind, method) {
  if (order.quoteStatus === 'pending') return { code: 30000, msg: 'quote' }
  const amount = kind === 'balance' ? order.balance : order.deposit
  if (method === 'balance') {
    const w = store.state.localWallet
    if (w.balance < amount) return { code: 20002, msg: 'insufficient', need: round2(amount - w.balance) }
    localWalletChange(-amount, 0, 'pay')
  }
  const n = { ...order, logs: [...order.logs] }
  if (kind === 'balance') {
    n.balancePaid = true
    n.logs.unshift({ key: 'balancePaid', time: nowStr() })
  } else {
    n.depositPaid = true
    n.status = 1
    n.makeStatus = 'making'
    if (n.deposit >= n.total) n.balancePaid = true
    n.logs.unshift({ key: 'depositPaid', time: nowStr() })
  }
  localWalletChange(0, Math.floor(amount))
  return { code: 0, order: saveMock(n) }
}

export async function payWithBalance(order, kind) {
  if (order.mock) return mockPay(order, kind, 'balance')
  const res = await WXAPI.orderPay(store.state.token, order.id)
  return res
}

// 演示：推进制作/取货流程
export function advanceMock(order) {
  const n = { ...order, logs: [...order.logs] }
  if (n.refundStatus === 1) {
    // 演示：商家同意退款，已付金额退回余额
    const paid = n.depositPaid ? (n.balancePaid ? n.total : n.deposit) : 0
    localWalletChange(paid, 0, 'refund')
    n.status = -1
    n.refundStatus = 2
    n.logs.unshift({ key: 'refunded', time: nowStr() })
    return { code: 0, order: saveMock(n) }
  }
  if (n.status === 1) {
    n.status = 2
    n.makeStatus = n.pickup && n.pickup.type === 'delivery' ? 'dispatched' : 'done'
    n.logs.unshift({ key: 'ready', time: nowStr() })
  } else if (n.status === 2) {
    if (!n.balancePaid) return { code: 1, msg: 'balance', order }
    n.status = 3
    n.logs.unshift({ key: 'done', time: nowStr() })
  } else {
    return { code: 2, order }
  }
  return { code: 0, order: saveMock(n) }
}

// 演示：商家确认报价（纯参考图定制）
export function confirmQuoteMock(order) {
  const n = { ...order, quoteStatus: 'confirmed', dateClose: Date.now() + 15 * 60 * 1000, logs: [{ key: 'quoted', time: nowStr() }, ...order.logs] }
  return saveMock(n)
}

// 申请退款（PRD 4.7）：演示订单进入「退款审核」；真实订单提交售后申请
export async function applyRefund(order, { reason, remark }) {
  if (order.mock) {
    return { code: 0, order: saveMock({ ...order, refundStatus: 1, refund: { reason, remark, time: nowStr() }, logs: [{ key: 'refundApply', time: nowStr() }, ...order.logs] }) }
  }
  const paid = order.depositPaid ? (order.balancePaid ? order.total : order.deposit) : 0
  return WXAPI.refundApply({ token: store.state.token, orderId: order.id, type: 0, logisticsStatus: 0, reason, amount: paid, remark })
}

export async function cancelOrder(order) {
  if (order.mock) {
    return { code: 0, order: saveMock({ ...order, status: -1, logs: [{ key: 'cancel', time: nowStr() }, ...order.logs] }) }
  }
  return WXAPI.orderClose(store.state.token, order.id)
}

export async function confirmReceive(order) {
  if (order.mock) {
    return { code: 0, order: saveMock({ ...order, status: 3, logs: [{ key: 'done', time: nowStr() }, ...order.logs] }) }
  }
  return WXAPI.orderDelivery(store.state.token, order.id)
}

export async function reviewOrder(order, { stars, text, tags }) {
  if (order.mock) {
    localWalletChange(0, 10)
    return { code: 0, order: saveMock({ ...order, status: 4, review: { stars, text, tags }, logs: [{ key: 'reviewed', time: nowStr() }, ...order.logs] }) }
  }
  const reputation = stars >= 4 ? 2 : stars === 3 ? 1 : 0
  const body = {
    token: store.state.token,
    orderId: order.id,
    reputations: order.items.map(i => ({ id: i.orderGoodsId, reputation, remark: text })),
  }
  return WXAPI.orderReputation({ token: store.state.token, postJsonString: JSON.stringify(body) })
}

// 累计消费（用于会员等级）
export function totalSpent(list) {
  return list.filter(o => o.status >= 1).reduce((s, o) => s + (o.depositPaid ? (o.balancePaid ? o.total : o.deposit) : 0), 0)
}

// 角标统计
export function countByStage(list) {
  const c = { unpaid: 0, quote: 0, making: 0, ready: 0, done: 0, refund: 0 }
  list.forEach(o => {
    const s = stageOf(o)
    if (s === 'refunding' || s === 'refunded') c.refund++
    else if (c[s] !== undefined) c[s]++
  })
  return c
}
