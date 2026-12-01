import WXAPI from 'apifm-uniapp'
import config from '@/config.js'
import { GOODS, SIZES, REVIEWS, SCENES, SCENE_OF } from '@/data/demo.js'
import { pick } from '@/utils/i18n.js'

// ---------- 归一化 ----------
function fromDemo(g) {
  return {
    id: g.id, demo: true, category: g.category,
    nameI18n: g.name, descI18n: g.desc,
    pic: g.pic, pics: g.pics,
    price: g.price, originalPrice: g.originalPrice || 0,
    sales: g.sales, cakeType: g.cakeType, leadTimeHours: g.leadTimeHours,
    tags: g.tags || [], hot: !!g.hot,
  }
}

function i18nOf(ext, field, fallback) {
  const o = ext && ext[field + '_i18n']
  if (o && typeof o === 'object') return o
  if (typeof o === 'string') {
    try { return JSON.parse(o) } catch (e) { /* ignore */ }
  }
  return { 'zh-CN': fallback || '' }
}

function fromApi(g) {
  const ext = g.extJson || {}
  return {
    id: g.id, demo: false, category: g.categoryId,
    nameI18n: i18nOf(ext, 'name', g.name),
    descI18n: i18nOf(ext, 'desc', g.characteristic || ''),
    pic: g.pic, pics: [g.pic],
    price: g.minPrice, originalPrice: g.originalPrice || 0,
    sales: g.numberOrders || g.numberSells || 0,
    cakeType: ext.cakeType || 'standard',
    leadTimeHours: Number(ext.leadTimeHours || 0),
    tags: g.tags ? String(g.tags).split(',').filter(Boolean) : [],
    hot: g.recommendStatus === 1,
  }
}

// ---------- 分类 ----------
// 读取所有商品类目（api工厂 goodsCategoryV2），只取启用的一级分类
export async function getCategories() {
  try {
    const res = await WXAPI.goodsCategoryV2()
    if (res.code === 0 && res.data) {
      return res.data
        .filter(c => (c.level === 1 || !c.pid) && c.isUse !== false)
        .map(c => ({ id: c.id, nameI18n: { 'zh-CN': c.name }, icon: c.icon, type: c.type }))
    }
  } catch (e) { /* 忽略 */ }
  return []
}
// ---------- 列表 ----------
// opts: { categoryId, keyword, orderBy: 'default'|'sales'|'priceUp'|'priceDown', page, pageSize, cakeType }
export async function listGoods(opts = {}) {
  const { categoryId, keyword, orderBy = 'default', page = 1, pageSize = 20, cakeType, scene, priceMin, priceMax } = opts
  try {
    const apiOrder = { sales: 'ordersDown', priceUp: 'priceUp', priceDown: 'priceDown' }[orderBy]
    const params = { page, pageSize }
    if (categoryId && !String(categoryId).startsWith('demo') && typeof categoryId === 'number') params.categoryId = categoryId
    if (keyword) params.k = keyword
    if (scene) { const s = SCENES.find(x => x.key === scene); if (s) params.tagsLike = s.name['zh-CN'] }
    if (priceMin !== undefined && priceMin !== '') params.priceMin = priceMin
    if (priceMax !== undefined && priceMax !== '') params.priceMax = priceMax
    if (apiOrder) params.orderBy = apiOrder
    const res = await WXAPI.goodsv2(params)
    if (res.code === 0 && res.data && res.data.result && res.data.result.length) {
      let list = res.data.result.map(fromApi)
      if (cakeType) list = list.filter(g => g.cakeType === cakeType)
      return { list, total: res.data.totalRow || list.length, demo: false }
    }
  } catch (e) { /* 走兜底 */ }
  if (!config.demoMode) return { list: [], total: 0, demo: false }
  // 演示数据
  let list = GOODS.map(fromDemo)
  if (categoryId && categoryId !== 'all') list = list.filter(g => g.category === categoryId)
  if (cakeType) list = list.filter(g => g.cakeType === cakeType)
  if (keyword) {
    const k = keyword.toLowerCase()
    list = list.filter(g => Object.values(g.nameI18n).some(n => String(n).toLowerCase().includes(k)))
  }
  if (scene) list = list.filter(g => (SCENE_OF[g.id] || []).indexOf(scene) >= 0)
  if (priceMin !== undefined && priceMin !== '') list = list.filter(g => g.price >= priceMin)
  if (priceMax !== undefined && priceMax !== '') list = list.filter(g => g.price <= priceMax)
  if (orderBy === 'sales') list.sort((a, b) => b.sales - a.sales)
  if (orderBy === 'priceUp') list.sort((a, b) => a.price - b.price)
  if (orderBy === 'priceDown') list.sort((a, b) => b.price - a.price)
  return { list, total: list.length, demo: true }
}

// ---------- 详情 ----------
export async function getGoodsDetail(id, token) {
  if (String(id).startsWith('demo-')) {
    const g = GOODS.find(x => x.id === id)
    if (!g) return null
    const base = fromDemo(g)
    const isCake = g.cakeType !== 'addon' && g.id !== 'demo-11' && g.id !== 'demo-12'
    const sizes = SIZES.slice(0, 4)
    const props = isCake ? [{ id: 'size', nameI18n: { 'zh-CN': '尺寸', 'zh-TW': '尺寸', en: 'Size' }, items: sizes.map(s => ({ id: s.key, name: `${s.inch}`, size: s })) }] : []
    const skus = isCake ? sizes.map(s => ({ key: `size:${s.key},`, price: Math.round(g.price * s.factor), stores: 99 })) : []
    return { ...base, props, skus, content: '', stores: 99 }
  }
  const res = await WXAPI.goodsDetailV2({ id, token: token || '' })
  if (res.code !== 0) return null
  const d = res.data
  const b = d.basicInfo || {}
  const ext = d.extJson || b.extJson || {}
  const base = fromApi({ ...b, extJson: ext })
  const props = (d.properties || []).map(p => ({
    id: p.id, nameI18n: { 'zh-CN': p.name },
    items: (p.childsCurGoods || []).map(c => ({ id: c.id, name: c.name })),
  }))
  const skus = (d.skuList || []).map(s => ({ key: s.propertyChildIds, price: s.price, stores: s.stores }))
  return {
    ...base,
    pics: (d.pics || []).map(p => p.pic).concat(base.pics).filter((v, i, a) => v && a.indexOf(v) === i),
    props, skus, content: d.content || '', stores: b.stores,
  }
}

// 选中规格 → sku 键（与 skus[].key 格式一致）
export function skuKeyOf(props, selected) {
  // selected: { [propId]: itemId }
  return props.map(p => `${p.id}:${selected[p.id]},`).join('')
}

export function skuPrice(detail, selected) {
  if (!detail.props.length) return detail.price
  const key = skuKeyOf(detail.props, selected)
  const sku = detail.skus.find(s => s.key === key)
  return sku ? sku.price : detail.price
}

// ---------- 首页装修 ----------
export async function getBanners() {
  // 直接读取后台 Banner 管理（type = index），图片自带文案，不做兜底
  try {
    const res = await WXAPI.banners({ type: 'index' })
    if (res.code === 0 && res.data && res.data.length) {
      return res.data.map(b => ({ id: b.id, pic: b.picUrl, goodsId: b.businessId || 0, link: b.linkUrl || '' }))
    }
  } catch (e) { /* 忽略 */ }
  return []
}

// ---------- 商品评价 ----------
export async function getGoodsReviews(goodsId, demo, pageSize = 5) {
  if (demo) {
    return REVIEWS.map(r => ({ id: r.id, name: r.name, stars: r.stars, textI18n: r.text, tagI18n: r.tag, pic: r.pic }))
  }
  try {
    const res = await WXAPI.goodsReputationV2({ goodsId, page: 1, pageSize })
    if (res.code === 0 && res.data && res.data.result) {
      return res.data.result.map(r => ({
        id: r.goods.id, name: (r.user && r.user.nick) || '***', stars: r.goods.goodReputation === 2 ? 5 : r.goods.goodReputation === 1 ? 3 : 1,
        textI18n: { 'zh-CN': r.goods.goodReputationRemark || '' }, tagI18n: null, pic: '',
      }))
    }
  } catch (e) { /* 忽略 */ }
  return []
}

// ---------- 公告 ----------
export async function getNotices() {
  try {
    const res = await WXAPI.noticeList({ pageSize: 5 })
    if (res.code === 0 && res.data) {
      const list = res.data.dataList || res.data.result || (Array.isArray(res.data) ? res.data : [])
      return list.map(n => ({ id: n.id, title: n.title, content: n.content || '' }))
    }
  } catch (e) { /* 忽略 */ }
  return []
}

// 公告详情（content 为 html）
export async function getNoticeDetail(id) {
  if (!id) return null
  try {
    const res = await WXAPI.noticeDetail(id)
    if (res.code === 0 && res.data) {
      const d = res.data
      return {
        id: d.id, title: d.title || '', date: String(d.dateUpdate || d.dateAdd || '').slice(0, 10),
        // 图片自适应宽度
        content: (d.content || '').replace(/<img/g, '<img style="max-width:100%;height:auto;display:block"'),
      }
    }
  } catch (e) { /* 空态 */ }
  return null
}

// ---------- 门店 ----------
export async function getShops() {
  try {
    const res = await WXAPI.fetchShopsV2({})
    if (res.code === 0 && res.data && res.data.result && res.data.result.length) {
      return res.data.result.map(s => ({
        id: s.id, nameI18n: { 'zh-CN': s.name }, addressI18n: { 'zh-CN': s.address || '' },
        phone: s.linkPhone || '', hours: s.openingHours || '', lat: s.latitude, lng: s.longitude,
      }))
    }
  } catch (e) { /* 忽略 */ }
  return []
}

// ---------- 图库（作品相册） ----------
export async function getGallery({ page = 1, pageSize = 50 } = {}) {
  const params = { page, pageSize, key: 'cake_style' }
  const res = await WXAPI.galleryList(params)
  if (res.code === 0 && res.data && res.data.result && res.data.result.length) {
    return res.data.result.map((g, i) => ({ id: String(g.id !== undefined ? g.id : (g.urlNoDomain || i)), name: g.originalName || '', pic: g.urlFull }))
  }
  return []
}

export { pick }
