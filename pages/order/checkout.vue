<template>
  <view class="page">
    <nav-bar :title="$t('checkout.title')" />

    <view class="block cc-card">
      <text class="block-title">{{ $t('custom.pickupType') }}</text>
      <view class="seg">
        <view class="seg-item" :class="{ on: pickup.type === 'self' }" @tap="setType('self')">🏪 {{ $t('custom.self') }}</view>
        <view class="seg-item" :class="{ on: pickup.type === 'delivery' }" @tap="setType('delivery')">🚚 {{ $t('custom.delivery') }}</view>
      </view>
      <view v-if="pickup.type === 'self'" class="shops">
        <text class="hint" v-if="!shops.length">{{ $t('shop.empty') }}</text>
        <view class="shop" :class="{ on: pickup.shopId === s.id }" v-for="s in shops" :key="s.id" @tap="setShop(s.id)">
          <view class="radio"><view class="radio-in" v-if="pickup.shopId === s.id"></view></view>
          <view class="shop-info"><text class="shop-name">{{ $pick(s.nameI18n) }}</text><text class="shop-addr">{{ $pick(s.addressI18n) }}</text></view>
        </view>
      </view>
      <view v-else>
        <address-picker ref="addrPicker" v-model="pickup.address" />
      </view>
    </view>

    <view class="block cc-card">
      <view class="block-head"><text class="block-title">{{ $t('checkout.time') }}</text><text class="lead" v-if="lead">{{ $t('custom.lead', { h: lead }) }}</text></view>
      <scroll-view scroll-x class="date-scroll" :show-scrollbar="false">
        <view class="date-row">
          <view class="date" :class="{ on: pickup.date === d.date, dis: d.disabled }" v-for="d in days" :key="d.date" @tap="pickDate(d)">
            <text class="date-week">{{ $t('week.' + d.week) }}</text>
            <text class="date-day">{{ d.day }}</text>
          </view>
        </view>
      </scroll-view>
      <view class="slots" v-if="curDay && curDay.slots.length">
        <view class="slot" :class="{ on: pickup.slot === s.slot, dis: s.disabled }" v-for="s in curDay.slots" :key="s.slot" @tap="pickSlot(s)">{{ $fmtSlot(s.slot) }}</view>
      </view>
    </view>

    <view class="block cc-card">
      <text class="block-title">{{ $t('checkout.goods') }}</text>
      <view class="goods" v-for="(it, i) in items" :key="i">
        <image class="goods-img" :src="it.pic" mode="aspectFill" />
        <view class="goods-info"><text class="goods-name">{{ $gname(it) }}</text><text class="goods-sku" v-if="it.skuName">{{ it.skuName }}</text></view>
        <view class="goods-right"><text class="price">¥{{ $money(it.price) }}</text><text class="goods-num">×{{ it.number }}</text></view>
      </view>
    </view>

    <view class="block cc-card">
      <view class="row-between" @tap="pickCoupon">
        <text class="block-title no-mb">{{ $t('custom.coupon') }}</text>
        <text class="coupon-val" :class="{ none: !coupon }">{{ coupon ? '-¥' + coupon.money : (couponAvail.length ? $t('custom.couponAvail', { n: couponAvail.length }) : $t('custom.couponNone')) }} ›</text>
      </view>
      <input class="input" v-model="remark" :placeholder="$t('checkout.remarkPh')" placeholder-class="ph" />
    </view>

    <view class="block cc-card">
      <view class="price-line"><text>{{ $t('checkout.goodsAmount') }}</text><text>¥{{ $money(goodsAmount) }}</text></view>
      <view class="price-line"><text>{{ $t('custom.deliveryFee') }}</text><text>{{ $t('checkout.freeShip') }}</text></view>
      <view class="price-line" v-if="coupon"><text>{{ $t('custom.coupon') }}</text><text class="neg">-¥{{ $money(coupon.money) }}</text></view>
    </view>
    <view style="height: 200rpx"></view>

    <view class="bar">
      <view class="bar-total"><text class="bar-l">{{ $t('checkout.payable') }}</text><text class="price bar-p">¥{{ $money(total) }}</text></view>
      <view class="cc-btn bar-btn" :class="{ disabled: submitting }" @tap="submit">{{ $t('checkout.submit') }}</view>
    </view>
  </view>
</template>

<script>
import { getShops } from '@/services/goods.js'
import { buildDays } from '@/services/capacity.js'
import { createOrder } from '@/services/order.js'
import { listCoupons } from '@/services/coupon.js'
import { setCart } from '@/services/cart.js'

export default {
  data() {
    return {
      from: 'buy', items: [], shops: [], days: [], coupons: [], couponId: '', remark: '', submitting: false,
      pickup: { type: 'self', shopId: 0, date: '', slot: '', address: { linkMan: '', mobile: '', address: '' } },
    }
  },
  computed: {
    lead() { return this.items.reduce((m, i) => Math.max(m, i.leadTimeHours || 0), 0) },
    curDay() { return this.days.find(d => d.date === this.pickup.date) },
    goodsAmount() { return this.items.reduce((s, i) => s + i.price * i.number, 0) },
    // 第一版全场包邮（配送费规则见 config.js 中已注释的 deliveryFee / freeDeliveryOver）
    deliveryFee() { return 0 },
    couponAvail() { return this.coupons.filter(c => c.status === 0 && this.goodsAmount >= c.threshold) },
    coupon() { return this.couponAvail.find(c => c.id === this.couponId) || null },
    total() { return Math.max(0, this.goodsAmount + this.deliveryFee - (this.coupon ? this.coupon.money : 0)) },
  },
  async onLoad(opt) {
    this.from = (opt && opt.from) || 'buy'
    this.items = uni.getStorageSync('buyNow') || []
    if (!this.items.length) return uni.navigateBack()
    this.shops = await getShops()
    if (this.shops.length) this.pickup.shopId = this.shops[0].id
    this.days = buildDays(this.lead, 14)
    const first = this.days.find(d => !d.disabled)
    if (first) this.pickup.date = first.date
    const open = first && first.slots.find(s => !s.disabled)
    if (open) this.pickup.slot = open.slot
    this.coupons = await listCoupons()
  },
  onShow() {
    if (this.$refs.addrPicker) this.$refs.addrPicker.refresh()
  },
  methods: {
    setType(t) { this.pickup.type = t },
    setShop(id) { this.pickup.shopId = id },
    pickDate(d) {
      if (d.disabled) return uni.showToast({ title: this.$t('custom.closed'), icon: 'none' })
      this.pickup.date = d.date
      const s = d.slots.find(x => !x.disabled)
      this.pickup.slot = s ? s.slot : ''
    },
    pickSlot(s) { if (!s.disabled) this.pickup.slot = s.slot },
    pickCoupon() {
      if (!this.couponAvail.length) return
      uni.showActionSheet({
        itemList: [this.$t('custom.noCoupon'), ...this.couponAvail.map(c => `${c.name}  -¥${c.money}`)],
        success: r => { this.couponId = r.tapIndex === 0 ? '' : this.couponAvail[r.tapIndex - 1].id },
      })
    },
    async submit() {
      if (this.submitting) return
      const p = this.pickup
      if (p.type === 'self' && !p.shopId) return uni.showToast({ title: this.$t('custom.errShop'), icon: 'none' })
      if (p.type === 'delivery' && !(p.address && p.address.id)) return uni.showToast({ title: this.$t('addr.pick'), icon: 'none' })
      if (!p.date || (this.curDay && this.curDay.slots.length && !p.slot)) return uni.showToast({ title: this.$t('custom.errTime'), icon: 'none' })
      const real = this.items.some(i => !i.demo)
      if (real && !this.token) return uni.navigateTo({ url: '/pages/login/index' })
      this.submitting = true
      uni.showLoading({ mask: true, title: '' })
      try {
        const shop = this.shops.find(s => s.id === p.shopId)
        const pickup = { ...p, shopName: shop ? this.$pick(shop.nameI18n) : '' }
        const res = await createOrder({
          kind: 'standard', items: this.items, pickup, remark: this.remark,
          goodsAmount: this.goodsAmount, deliveryFee: this.deliveryFee,
          couponId: this.coupon ? this.coupon.id : '', couponMoney: this.coupon ? this.coupon.money : 0, total: this.total,
        })
        uni.hideLoading()
        this.submitting = false
        if (res.code !== 0) return uni.showToast({ title: res.msg || this.$t('common.fail'), icon: 'none' })
        if (this.from === 'cart') {
          const keys = this.items.map(i => i.key)
          setCart(this.cart.filter(i => keys.indexOf(i.key) < 0))
        }
        uni.removeStorageSync('buyNow')
        uni.redirectTo({ url: `/pages/order/pay?id=${res.order.id}&mock=${res.order.mock ? 1 : 0}&kind=full` })
      } catch (e) {
        uni.hideLoading()
        this.submitting = false
        uni.showToast({ title: this.$t('common.netError'), icon: 'none' })
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg; }
.block { margin: 22rpx 28rpx 0; padding: 28rpx 30rpx; }
.block-title { font-size: 29rpx; font-weight: 700; display: block; margin-bottom: 20rpx; &.no-mb { margin-bottom: 0; } }
.block-head { display: flex; justify-content: space-between; align-items: baseline; }
.lead { font-size: 22rpx; color: $primary-dark; }
.seg { display: flex; background: $surface-2; border-radius: 999rpx; padding: 6rpx; }
.seg-item { flex: 1; text-align: center; padding: 18rpx 0; border-radius: 999rpx; font-size: 26rpx; color: $text-2; &.on { background: #fff; color: $primary-dark; font-weight: 700; box-shadow: 0 4rpx 14rpx rgba(61, 43, 31, 0.1); } }
.shops { margin-top: 20rpx; }
.shop { display: flex; align-items: center; padding: 22rpx 20rpx; border-radius: 22rpx; margin-bottom: 12rpx; background: $surface-2; border: 3rpx solid transparent; &.on { background: $primary-light; border-color: $primary; } }
.radio { width: 38rpx; height: 38rpx; border-radius: 50%; border: 3rpx solid $text-3; display: flex; align-items: center; justify-content: center; }
.shop.on .radio { border-color: $primary; }
.radio-in { width: 20rpx; height: 20rpx; border-radius: 50%; background: $primary; }
.shop-info { margin-left: 20rpx; display: flex; flex-direction: column; }
.shop-name { font-size: 27rpx; font-weight: 700; }
.shop-addr { font-size: 22rpx; color: $text-2; margin-top: 4rpx; }
.hint { display: block; margin-top: 14rpx; font-size: 22rpx; color: $text-2; }
.input { height: 84rpx; border-radius: 20rpx; background: $surface-2; padding: 0 26rpx; font-size: 27rpx; margin-top: 18rpx; width: 100%; box-sizing: border-box; }
.ph { color: $text-3; }
.date-scroll { white-space: nowrap; margin: 0 -10rpx; }
.date-row { display: inline-flex; padding: 6rpx 10rpx; }
.date { width: 100rpx; height: 128rpx; margin-right: 14rpx; border-radius: 24rpx; background: $surface-2; display: flex; flex-direction: column; align-items: center; justify-content: center; &.on { background: $grad-primary; color: #fff; .date-week { color: #FFE9D2; } } &.dis { opacity: 0.4; } }
.date-week { font-size: 22rpx; color: $text-2; }
.date-day { font-size: 38rpx; font-weight: 800; font-family: $serif; }
.slots { margin-top: 16rpx; display: flex; flex-wrap: wrap; gap: 14rpx; }
.slot { padding: 16rpx 28rpx; border-radius: 999rpx; background: $surface-2; font-size: 25rpx; border: 3rpx solid transparent; &.on { background: $primary-light; border-color: $primary; color: $primary-dark; font-weight: 700; } &.dis { opacity: 0.4; text-decoration: line-through; } }
.goods { display: flex; align-items: center; padding: 10rpx 0; }
.goods-img { width: 120rpx; height: 120rpx; border-radius: 20rpx; }
.goods-info { flex: 1; margin-left: 20rpx; display: flex; flex-direction: column; min-width: 0; }
.goods-name { font-size: 27rpx; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.goods-sku { font-size: 22rpx; color: $text-2; margin-top: 6rpx; }
.goods-right { text-align: right; display: flex; flex-direction: column; }
.goods-num { font-size: 23rpx; color: $text-2; margin-top: 6rpx; }
.row-between { display: flex; justify-content: space-between; align-items: center; }
.coupon-val { font-size: 26rpx; color: $price; &.none { color: $text-3; } }
.price-line { display: flex; justify-content: space-between; padding: 8rpx 0; font-size: 26rpx; color: $text-2; }
.neg { color: $success; }
.bar { position: fixed; left: 0; right: 0; bottom: 0; z-index: 700; display: flex; align-items: center; justify-content: space-between; padding: 18rpx 28rpx calc(18rpx + env(safe-area-inset-bottom)); background: #fff; box-shadow: 0 -8rpx 28rpx rgba(61, 43, 31, 0.07); }
.bar-total { display: flex; align-items: baseline; }
.bar-l { font-size: 24rpx; color: $text-2; margin-right: 10rpx; }
.bar-p { font-size: 44rpx; }
.bar-btn { height: 84rpx; padding: 0 64rpx; }
</style>
