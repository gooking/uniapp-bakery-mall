<template>
  <view class="page" v-if="g">
    <nav-bar overlay :opacity="navOpacity" :title="navOpacity > 0.8 ? $gname(g) : ''" />

    <swiper class="pics" :indicator-dots="false" circular @change="onPicChange">
      <swiper-item v-for="(p, i) in g.pics" :key="i"><image class="pic" :src="p" mode="aspectFill" @tap="preview(i)" /></swiper-item>
    </swiper>
    <view class="pic-idx" v-if="g.pics.length > 1">{{ picIdx + 1 }} / {{ g.pics.length }}</view>

    <view class="info cc-card">
      <view class="price-row">
        <text class="price yen">¥</text><text class="price big">{{ $money(curPrice) }}</text>
        <text class="from" v-if="g.cakeType !== 'addon' && !g.props.length">{{ $t('common.from') }}</text>
        <text class="orig" v-if="g.originalPrice > curPrice">¥{{ $money(g.originalPrice) }}</text>
        <view class="sold">{{ $t('common.sold', { n: g.sales }) }}</view>
      </view>
      <text class="name serif">{{ $gname(g) }}</text>
      <text class="desc">{{ $gdesc(g) }}</text>
      <view class="tags">
        <text class="tag" v-if="g.cakeType === 'custom'">{{ $t('goods.tag.custom') }}</text>
        <text class="tag" v-if="g.leadTimeHours">{{ $t('goods.lead', { h: g.leadTimeHours }) }}</text>
        <text class="tag green">{{ $t('goods.fresh') }}</text>
      </view>
    </view>

    <!-- 规格 -->
    <view class="block cc-card" v-for="p in g.props" :key="p.id">
      <text class="block-title">{{ $pick(p.nameI18n) }}</text>
      <view class="chips">
        <view class="chip" :class="{ on: selected[p.id] === it.id }" v-for="it in p.items" :key="it.id" @tap="select(p, it)">
          <text v-if="it.size">{{ $t('size.label', { n: it.size.inch, cm: it.size.cm }) }}</text>
          <text v-else>{{ it.name }}</text>
        </view>
      </view>
      <text class="serve" v-if="selSize">{{ $t('size.serve', { n: selSize.serve }) }}</text>
    </view>

    <view class="block cc-card" v-if="g.cakeType !== 'addon'">
      <text class="block-title">{{ $t('goods.number') }}</text>
      <view class="stepper">
        <view class="step-btn" @tap="changeNum(-1)">－</view>
        <text class="step-num">{{ number }}</text>
        <view class="step-btn" @tap="changeNum(1)">＋</view>
      </view>
    </view>

    <!-- 搭配加购 -->
    <view class="block cc-card" v-if="addons.length && g.cakeType !== 'addon'">
      <text class="block-title">{{ $t('goods.match') }}</text>
      <view class="addon" v-for="a in addons" :key="a.id">
        <image class="addon-img" :src="a.pic" mode="aspectFill" />
        <view class="addon-info"><text class="addon-name">{{ $gname(a) }}</text><text class="price addon-price">¥{{ $money(a.price) }}</text></view>
        <view class="cc-btn sm ghost" @tap="addAddon(a)">{{ $t('goods.addCart') }}</view>
      </view>
    </view>

    <!-- 评价 -->
    <view class="block cc-card" v-if="reviews.length">
      <view class="rv-head"><text class="block-title no-mb">{{ $t('goods.reviews') }} ({{ reviews.length }})</text></view>
      <view class="rv" v-for="r in reviews" :key="r.id">
        <view class="rv-top"><view class="rv-avatar">{{ r.name.slice(0, 1) }}</view><text class="rv-name">{{ r.name }}</text><text class="rv-stars">{{ stars(r.stars) }}</text></view>
        <text class="rv-text" v-if="$pick(r.textI18n)">{{ $pick(r.textI18n) }}</text>
        <text class="rv-tag" v-if="r.tagI18n">#{{ $pick(r.tagI18n) }}</text>
      </view>
    </view>

    <view class="block cc-card" v-if="g.content">
      <text class="block-title">{{ $t('goods.detail') }}</text>
      <rich-text :nodes="g.content"></rich-text>
    </view>

    <view class="allergy"><text>⚠️ {{ $t('goods.allergy') }}</text></view>
    <view style="height: 180rpx"></view>

    <!-- 底部操作栏 -->
    <view class="bar">
      <view class="bar-ico" @tap="contact"><text class="bar-emoji">💬</text><text class="bar-label">{{ $t('goods.service') }}</text></view>
      <view class="bar-ico" @tap="onFav"><text class="bar-emoji">{{ faved ? '❤️' : '🤍' }}</text><text class="bar-label">{{ faved ? $t('goods.faved') : $t('goods.fav') }}</text></view>
      <view class="bar-ico" @tap="goCart"><text class="bar-emoji">🛒</text><text class="bar-label">{{ $t('tab.cart') }}</text><view class="bar-badge" v-if="cartNum">{{ cartNum }}</view></view>
      <view class="bar-btns">
        <template v-if="g.cakeType === 'addon'">
          <view class="cc-btn bar-btn ghost" @tap="addCart">{{ $t('goods.addCart') }}</view>
          <view class="cc-btn bar-btn" @tap="buyNow">{{ $t('goods.buyNow') }}</view>
        </template>
        <template v-else>
          <view class="cc-btn bar-btn ghost" @tap="addCart">{{ $t('goods.addCart') }}</view>
          <view class="cc-btn bar-btn" @tap="startCustom" v-if="g.cakeType === 'custom'">{{ $t('goods.startCustom') }}</view>
          <view class="cc-btn bar-btn" @tap="buyNow" v-else>{{ $t('goods.buyNow') }}</view>
        </template>
      </view>
    </view>
  </view>
  <view v-else class="page"><nav-bar :title="''" /><view class="loading skeleton"></view></view>
</template>

<script>
import { getGoodsDetail, listGoods, skuPrice, skuKeyOf, getGoodsReviews } from '@/services/goods.js'
import { isFav, toggleFav } from '@/services/fav.js'
import { addToCart, cartCount } from '@/services/cart.js'
import { SIZES } from '@/data/demo.js'

export default {
  data() {
    return { g: null, selected: {}, number: 1, picIdx: 0, addons: [], navOpacity: 0, cartNum: 0, reviews: [], faved: false }
  },
  computed: {
    curPrice() {
      if (!this.g) return 0
      return skuPrice(this.g, this.selected)
    },
    selSize() {
      const p = this.g && this.g.props.find(x => x.id === 'size')
      if (!p) return null
      const it = p.items.find(i => i.id === this.selected.size)
      return it ? it.size : null
    },
  },
  async onLoad(opt) {
    const g = await getGoodsDetail(opt.id, this.token)
    if (!g) {
      uni.showToast({ title: this.$t('common.notFound'), icon: 'none' })
      return setTimeout(() => uni.navigateBack(), 1200)
    }
    // 默认选中第一个规格（蛋糕默认 6 寸）
    const sel = {}
    g.props.forEach(p => {
      const def = p.id === 'size' ? p.items.find(i => i.id === '6') || p.items[0] : p.items[0]
      sel[p.id] = def.id
    })
    this.selected = sel
    this.g = g
    const ad = await listGoods({ pageSize: 30 })
    this.addons = ad.list.filter(x => x.cakeType === 'addon').slice(0, 2)
    this.reviews = await getGoodsReviews(g.id, g.demo)
    this.faved = await isFav(g.id, g.demo)
  },
  onShow() { this.cartNum = cartCount() },
  onPageScroll(e) { this.navOpacity = Math.min(1, e.scrollTop / 240) },
  methods: {
    stars(n) { return '★★★★★'.slice(0, n) },
    async onFav() {
      const r = await toggleFav(this.g.id, this.g.demo, this.faved)
      if (r === null) return uni.navigateTo({ url: '/pages/login/index' })
      this.faved = r
      uni.showToast({ title: this.$t(r ? 'goods.favOk' : 'goods.favCancel'), icon: 'none' })
    },
    changeNum(d) { this.number = Math.max(1, this.number + d) },
    onPicChange(e) { this.picIdx = e.detail.current },
    select(p, it) { this.selected = { ...this.selected, [p.id]: it.id } },
    preview(i) { uni.previewImage({ urls: this.g.pics, current: i }) },
    skuInfo() {
      const key = this.g.props.length ? skuKeyOf(this.g.props, this.selected) : ''
      const names = this.g.props.map(p => {
        const it = p.items.find(x => x.id === this.selected[p.id])
        return it ? (it.size ? this.$t('size.label', { n: it.size.inch, cm: it.size.cm }) : it.name) : ''
      }).join(' / ')
      return { propertyChildIds: key, skuName: names, price: this.curPrice }
    },
    addCart() {
      addToCart(this.g, { number: this.number, ...this.skuInfo() })
      this.cartNum = cartCount()
      uni.showToast({ title: this.$t('goods.added'), icon: 'success' })
    },
    addAddon(a) {
      addToCart(a)
      this.cartNum = cartCount()
      uni.showToast({ title: this.$t('goods.added'), icon: 'success' })
    },
    buyNow() {
      const info = this.skuInfo()
      uni.setStorageSync('buyNow', [{
        goodsId: this.g.id, demo: !!this.g.demo, nameI18n: this.g.nameI18n, pic: this.g.pic, number: this.number,
        cakeType: this.g.cakeType, leadTimeHours: this.g.leadTimeHours, ...info,
      }])
      uni.navigateTo({ url: '/pages/order/checkout?from=buy' })
    },
    startCustom() {
      uni.setStorageSync('customPreset', { goodsId: this.g.id, pic: this.g.pic, price: this.g.price, nameI18n: this.g.nameI18n })
      uni.switchTab({ url: '/pages/custom/index' })
    },
    goCart() { uni.switchTab({ url: '/pages/cart/index' }) },
    contact() {
      this.$callService()
    },
  },
}
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg; }
.pics { width: 750rpx; height: 750rpx; background: $surface-2; }
.pic { width: 750rpx; height: 750rpx; }
.pic-idx { position: absolute; top: 640rpx; right: 32rpx; padding: 6rpx 20rpx; border-radius: 999rpx; background: rgba(61, 43, 31, 0.6); color: #fff; font-size: 22rpx; z-index: 10; }
.info { margin: -40rpx 24rpx 0; position: relative; padding: 32rpx; display: flex; flex-direction: column; }
.price-row { display: flex; align-items: baseline; }
.yen { font-size: 28rpx; }
.big { font-size: 60rpx; line-height: 1; margin: 0 6rpx; }
.from { font-size: 22rpx; color: $text-2; }
.orig { margin-left: 14rpx; font-size: 24rpx; color: $text-3; text-decoration: line-through; }
.sold { margin-left: auto; font-size: 22rpx; color: $text-3; }
.name { margin-top: 18rpx; font-size: 38rpx; font-weight: 800; color: $text; letter-spacing: 2rpx; }
.desc { margin-top: 10rpx; font-size: 25rpx; color: $text-2; }
.tags { margin-top: 20rpx; display: flex; flex-wrap: wrap; gap: 12rpx; }
.tag { padding: 4rpx 18rpx; border-radius: 8rpx; font-size: 21rpx; background: $primary-light; color: $primary-dark; &.green { background: #E6F2DE; color: #4B8A3E; } }
.block { margin: 22rpx 24rpx 0; padding: 28rpx 30rpx; }
.block-title { font-size: 29rpx; font-weight: 700; display: block; margin-bottom: 20rpx; }
.chips { display: flex; flex-wrap: wrap; gap: 16rpx; }
.serve { display: block; margin-top: 18rpx; font-size: 23rpx; color: $text-2; }
.stepper { display: flex; align-items: center; }
.step-btn { width: 64rpx; height: 64rpx; border-radius: 50%; background: $surface-2; display: flex; align-items: center; justify-content: center; font-size: 32rpx; color: $primary-dark; }
.step-num { min-width: 90rpx; text-align: center; font-size: 30rpx; font-weight: 700; }
.addon { display: flex; align-items: center; padding: 10rpx 0; }
.addon-img { width: 100rpx; height: 100rpx; border-radius: 20rpx; }
.addon-info { flex: 1; margin-left: 20rpx; display: flex; flex-direction: column; }
.addon-name { font-size: 27rpx; font-weight: 600; }
.addon-price { font-size: 26rpx; margin-top: 4rpx; }
.no-mb { margin-bottom: 0 !important; }
.rv { padding: 22rpx 0; border-top: 2rpx solid $border; display: flex; flex-direction: column; }
.rv-head { margin-bottom: 8rpx; }
.rv-top { display: flex; align-items: center; }
.rv-avatar { width: 52rpx; height: 52rpx; border-radius: 50%; background: linear-gradient(135deg, #F4A7B9, #E8843C); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 24rpx; font-weight: 700; }
.rv-name { margin-left: 14rpx; font-size: 25rpx; font-weight: 700; flex: 1; }
.rv-stars { font-size: 20rpx; color: #F5A623; }
.rv-text { margin-top: 12rpx; font-size: 25rpx; line-height: 1.6; }
.rv-tag { margin-top: 8rpx; font-size: 21rpx; color: $primary; }
.allergy { margin: 26rpx 32rpx 0; font-size: 22rpx; color: $text-2; line-height: 1.6; }
.loading { margin: 200rpx 32rpx; height: 600rpx; }
.bar { position: fixed; left: 0; right: 0; bottom: 0; z-index: 800; display: flex; align-items: center; padding: 16rpx 24rpx calc(16rpx + env(safe-area-inset-bottom)); background: #fff; box-shadow: 0 -8rpx 28rpx rgba(61, 43, 31, 0.07); }
.bar-ico { width: 96rpx; display: flex; flex-direction: column; align-items: center; position: relative; }
.bar-emoji { font-size: 38rpx; }
.bar-label { font-size: 20rpx; color: $text-2; }
.bar-badge { position: absolute; top: -6rpx; right: 6rpx; min-width: 32rpx; height: 32rpx; border-radius: 16rpx; padding: 0 8rpx; box-sizing: border-box; background: $danger; color: #fff; font-size: 20rpx; text-align: center; line-height: 32rpx; }
.bar-btns { flex: 1; display: flex; gap: 16rpx; margin-left: 12rpx; }
.bar-btn { flex: 1; height: 84rpx; font-size: 28rpx; padding: 0 12rpx; }
</style>
