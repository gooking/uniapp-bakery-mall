import store from '@/store'
import { t } from '@/utils/i18n.js'

const commit = (name, value) => store.commit('$uStore', { name, value })

// 加入购物车（标品/配件）；定制蛋糕不进购物车（PRD 4.6.1）
export function addToCart(goods, opts = {}) {
  const { number = 1, propertyChildIds = '', skuName = '', price = goods.price } = opts
  const key = `${goods.id}_${propertyChildIds}`
  const cart = store.state.cart.map(i => ({ ...i }))
  const found = cart.find(i => i.key === key)
  if (found) found.number += number
  else {
    cart.push({
      key, goodsId: goods.id, demo: !!goods.demo, nameI18n: goods.nameI18n, pic: goods.pic,
      price, number, propertyChildIds, skuName, cakeType: goods.cakeType, leadTimeHours: goods.leadTimeHours || 0, checked: true,
    })
  }
  commit('cart', cart)
  try { uni.vibrateShort({ type: 'light' }) } catch (e) { /* ignore */ }
  refreshBadge()
}

export function setCart(cart) {
  commit('cart', cart)
  refreshBadge()
}

export function cartCount() {
  return store.state.cart.reduce((s, i) => s + i.number, 0)
}

// TabBar 角标 + 文案多语言
export function refreshBadge() {
  try {
    const n = cartCount()
    if (n > 0) uni.setTabBarBadge({ index: 3, text: n > 99 ? '99+' : String(n) })
    else uni.removeTabBarBadge({ index: 3 })
  } catch (e) { /* 非 tab 页忽略 */ }
}

export function applyTabBar() {
  const keys = ['tab.home', 'tab.category', 'tab.custom', 'tab.cart', 'tab.mine']
  keys.forEach((k, index) => {
    try { uni.setTabBarItem({ index, text: t(k) }) } catch (e) { /* ignore */ }
  })
  refreshBadge()
}
