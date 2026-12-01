<template>
  <view class="page">
    <view class="head" :style="{ paddingTop: nav.statusBarHeight + 'px' }">
      <view class="head-in" :style="{ height: nav.navBarHeight + 'px', paddingRight: (nav.menuButtonRight || 16) + 'px' }">
        <text class="head-title serif">{{ $t('tab.cart') }}</text>
        <text class="head-clear" v-if="cart.length" @tap="clearAll">{{ $t('cart.clear') }}</text>
      </view>
    </view>
    <view :style="{ height: nav.totalNavHeight + 'px' }"></view>

    <cc-empty v-if="!cart.length" :title="$t('cart.empty')" :sub="$t('cart.emptySub')" :btn="$t('cart.go')" @action="goShop" />

    <view class="list" v-else>
      <view class="item cc-card" v-for="it in cart" :key="it.key">
        <view class="cbox" :class="{ on: it.checked }" @tap="toggle(it)"><text v-if="it.checked">✓</text></view>
        <image class="item-img" :src="it.pic" mode="aspectFill" @tap="goDetail(it)" />
        <view class="item-info">
          <text class="item-name">{{ $gname(it) }}</text>
          <text class="item-sku" v-if="it.skuName">{{ it.skuName }}</text>
          <view class="item-foot">
            <view class="price-row"><text class="price yen">¥</text><text class="price num">{{ $money(it.price) }}</text></view>
            <view class="stepper">
              <view class="step-btn" @tap="change(it, -1)">－</view>
              <text class="step-num">{{ it.number }}</text>
              <view class="step-btn" @tap="change(it, 1)">＋</view>
            </view>
          </view>
        </view>
        <text class="item-del" @tap="remove(it)">✕</text>
      </view>
      <view class="tip">🎂 {{ $t('cart.customTip') }}<text class="tip-link" @tap="goCustom"> {{ $t('cart.toCustom') }} ›</text></view>
      <view style="height: 220rpx"></view>
    </view>

    <view class="bar" v-if="cart.length">
      <view class="all" @tap="toggleAll"><view class="cbox" :class="{ on: allChecked }"><text v-if="allChecked">✓</text></view><text class="all-t">{{ $t('cart.all') }}</text></view>
      <view class="total"><text class="total-l">{{ $t('cart.total') }}</text><text class="price total-p">¥{{ $money(total) }}</text></view>
      <view class="cc-btn bar-btn" :class="{ disabled: !checkedCount }" @tap="checkout">{{ $t('cart.checkout') }}{{ checkedCount ? '(' + checkedCount + ')' : '' }}</view>
    </view>
  </view>
</template>

<script>
import { getNavBarInfo } from '@/common/navbar.js'
import { setCart, applyTabBar } from '@/services/cart.js'

export default {
  data() { return { nav: getNavBarInfo() } },
  computed: {
    checked() { return this.cart.filter(i => i.checked) },
    checkedCount() { return this.checked.reduce((s, i) => s + i.number, 0) },
    total() { return this.checked.reduce((s, i) => s + i.price * i.number, 0) },
    allChecked() { return this.cart.length > 0 && this.cart.every(i => i.checked) },
  },
  onShow() { applyTabBar() },
  methods: {
    save(list) { setCart(list) },
    toggle(it) { this.save(this.cart.map(i => (i.key === it.key ? { ...i, checked: !i.checked } : { ...i }))) },
    toggleAll() { const v = !this.allChecked; this.save(this.cart.map(i => ({ ...i, checked: v }))) },
    change(it, d) {
      const n = it.number + d
      if (n < 1) return this.remove(it)
      this.save(this.cart.map(i => (i.key === it.key ? { ...i, number: n } : { ...i })))
    },
    remove(it) {
      uni.showModal({
        content: this.$t('cart.removeConfirm'), confirmColor: '#E8843C',
        success: r => { if (r.confirm) this.save(this.cart.filter(i => i.key !== it.key)) },
      })
    },
    clearAll() {
      uni.showModal({ content: this.$t('cart.clearConfirm'), confirmColor: '#E8843C', success: r => { if (r.confirm) this.save([]) } })
    },
    checkout() {
      if (!this.checkedCount) return uni.showToast({ title: this.$t('cart.pick'), icon: 'none' })
      uni.setStorageSync('buyNow', this.checked.map(i => ({ ...i })))
      uni.navigateTo({ url: '/pages/order/checkout?from=cart' })
    },
    goShop() { uni.switchTab({ url: '/pages/category/index' }) },
    goCustom() { uni.switchTab({ url: '/pages/custom/index' }) },
    goDetail(it) { uni.navigateTo({ url: '/pages/goods/detail?id=' + it.goodsId }) },
  },
}
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg; }
.head { position: fixed; top: 0; left: 0; right: 0; z-index: 800; background: $bg; }
.head-in { display: flex; align-items: center; justify-content: space-between; padding-left: 32rpx; box-sizing: border-box; }
.head-title { font-size: 40rpx; font-weight: 800; letter-spacing: 4rpx; }
.head-clear { font-size: 24rpx; color: $text-2; margin-right: 12rpx; }
.list { padding: 8rpx 28rpx 0; }
.item { position: relative; display: flex; align-items: center; padding: 24rpx 24rpx 24rpx 20rpx; margin-bottom: 22rpx; }
.cbox { flex-shrink: 0; width: 40rpx; height: 40rpx; border-radius: 50%; border: 3rpx solid $text-3; margin-right: 18rpx; display: flex; align-items: center; justify-content: center; color: #fff; font-size: 24rpx; &.on { background: $primary; border-color: $primary; } }
.item-img { width: 160rpx; height: 160rpx; border-radius: 22rpx; flex-shrink: 0; }
.item-info { flex: 1; min-width: 0; margin-left: 22rpx; height: 160rpx; display: flex; flex-direction: column; justify-content: space-between; }
.item-name { font-size: 28rpx; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding-right: 40rpx; }
.item-sku { font-size: 22rpx; color: $text-2; background: $surface-2; align-self: flex-start; padding: 2rpx 14rpx; border-radius: 8rpx; }
.item-foot { display: flex; justify-content: space-between; align-items: center; }
.price-row { display: flex; align-items: baseline; }
.yen { font-size: 22rpx; }
.num { font-size: 36rpx; margin-left: 4rpx; }
.stepper { display: flex; align-items: center; }
.step-btn { width: 52rpx; height: 52rpx; border-radius: 50%; background: $surface-2; display: flex; align-items: center; justify-content: center; color: $primary-dark; }
.step-num { min-width: 64rpx; text-align: center; font-weight: 700; }
.item-del { position: absolute; top: 16rpx; right: 20rpx; padding: 8rpx; color: $text-3; font-size: 22rpx; }
.tip { margin-top: 8rpx; padding: 24rpx; border-radius: 22rpx; background: $primary-light; font-size: 24rpx; color: $primary-dark; }
.tip-link { font-weight: 700; text-decoration: underline; }
.bar { position: fixed; left: 0; right: 0; bottom: var(--window-bottom); z-index: 700; display: flex; align-items: center; padding: 18rpx 28rpx; background: #fff; box-shadow: 0 -8rpx 28rpx rgba(61, 43, 31, 0.07); }
.all { display: flex; align-items: center; }
.all .cbox { margin-right: 12rpx; }
.all-t { font-size: 24rpx; color: $text-2; }
.total { flex: 1; text-align: right; margin-right: 22rpx; display: flex; justify-content: flex-end; align-items: baseline; }
.total-l { font-size: 24rpx; color: $text-2; margin-right: 8rpx; }
.total-p { font-size: 40rpx; }
.bar-btn { height: 80rpx; padding: 0 40rpx; font-size: 28rpx; }
</style>
