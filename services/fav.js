import WXAPI from 'apifm-uniapp'
import store from '@/store'

// 收藏：演示商品存本地（storage favGoods），真实商品走 api工厂 goodsFav 系列
const KEY = 'favGoods'
const localList = () => uni.getStorageSync(KEY) || []

export async function isFav(goodsId, demo) {
  if (demo) return localList().indexOf(goodsId) >= 0
  if (!store.state.token) return false
  try {
    const res = await WXAPI.goodsFavCheckV2({ token: store.state.token, type: 0, goodsId })
    return res.code === 0
  } catch (e) { return false }
}

// 返回切换后的状态；真实商品需登录（未登录返回 null）
export async function toggleFav(goodsId, demo, cur) {
  if (demo) {
    const l = localList().filter(x => x !== goodsId)
    if (!cur) l.push(goodsId)
    uni.setStorageSync(KEY, l)
    return !cur
  }
  if (!store.state.token) return null
  const token = store.state.token
  const res = cur
    ? await WXAPI.goodsFavDeleteV2({ token, type: 0, goodsId })
    : await WXAPI.goodsFavAdd({ token, type: 0, goodsId })
  return res.code === 0 ? !cur : cur
}
