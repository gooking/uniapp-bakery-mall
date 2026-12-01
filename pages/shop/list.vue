<template>
  <view class="page">
    <nav-bar :title="$t('shop.title')" />
    <cc-empty v-if="!loading && !shops.length" :title="$t('shop.empty')" />
    <view class="list">
      <view class="shop cc-card" v-for="s in shops" :key="s.id">
        <view class="shop-head">
          <view class="shop-ico">🏪</view>
          <view class="shop-info"><text class="shop-name serif">{{ $pick(s.nameI18n) }}</text><text class="shop-hours">🕘 {{ s.hours }}</text></view>
          <view class="shop-sel" :class="{ on: selectedShop === s.id }" @tap="select(s)">{{ selectedShop === s.id ? $t('shop.selected') : $t('shop.select') }}</view>
        </view>
        <text class="shop-addr">📍 {{ $pick(s.addressI18n) }}</text>
        <view class="shop-actions">
          <view class="act" @tap="call(s)">📞 {{ $t('shop.call') }}</view>
          <view class="act primary" @tap="nav(s)">🧭 {{ $t('shop.nav') }}</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { getShops } from '@/services/goods.js'

export default {
  data() { return { shops: [], loading: true } },
  async onLoad() { this.shops = await getShops(); this.loading = false },
  methods: {
    select(s) { this.vuex('selectedShop', s.id); uni.showToast({ title: this.$t('shop.selected'), icon: 'none' }) },
    call(s) { uni.makePhoneCall({ phoneNumber: s.phone || this.$sys('servicePhone'), fail() {} }) },
    nav(s) {
      if (!s.lat) return
      uni.openLocation({ latitude: Number(s.lat), longitude: Number(s.lng), name: this.$pick(s.nameI18n), address: this.$pick(s.addressI18n), fail() {} })
    },
  },
}
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg; }
.list { padding: 12rpx 28rpx 0; }
.shop { padding: 30rpx; margin-bottom: 22rpx; }
.shop-head { display: flex; align-items: center; }
.shop-ico { width: 88rpx; height: 88rpx; border-radius: 30rpx; background: $primary-light; display: flex; align-items: center; justify-content: center; font-size: 42rpx; }
.shop-info { flex: 1; margin-left: 22rpx; display: flex; flex-direction: column; min-width: 0; }
.shop-name { font-size: 31rpx; font-weight: 800; }
.shop-hours { margin-top: 6rpx; font-size: 22rpx; color: $text-2; }
.shop-sel { padding: 8rpx 24rpx; border-radius: 999rpx; border: 2rpx solid $border; font-size: 22rpx; color: $text-2; &.on { background: $primary-light; color: $primary-dark; border-color: $primary; } }
.shop-addr { display: block; margin: 20rpx 0; font-size: 25rpx; color: $text-2; line-height: 1.6; }
.shop-actions { display: flex; gap: 18rpx; }
.act { flex: 1; text-align: center; padding: 18rpx 0; border-radius: 999rpx; background: $surface-2; font-size: 26rpx; color: $text-2; &.primary { background: $grad-dark; color: #FFE9D2; } }
</style>
