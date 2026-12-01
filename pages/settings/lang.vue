<template>
  <view class="page">
    <nav-bar :title="$t('lang.title')" />
    <view class="list cc-card">
      <view class="item" v-for="l in langs" :key="l.key" @tap="pick(l.key)">
        <view class="item-info"><text class="item-name">{{ l.label }}</text><text class="item-sub">{{ sub(l.key) }}</text></view>
        <view class="radio" :class="{ on: lang === l.key }"><view class="radio-in" v-if="lang === l.key"></view></view>
      </view>
    </view>
    <text class="tip">{{ $t('lang.tip') }}</text>
  </view>
</template>

<script>
import { LANGS } from '@/utils/i18n.js'
import { applyTabBar } from '@/services/cart.js'

export default {
  data() { return { langs: LANGS } },
  methods: {
    sub(k) { return { 'zh-CN': '默认', 'zh-TW': '繁體字體', en: 'English interface' }[k] },
    pick(k) {
      this.vuex('lang', k)
      applyTabBar()
      uni.showToast({ title: '✓', icon: 'none' })
    },
  },
}
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg; }
.list { margin: 16rpx 28rpx 0; padding: 8rpx 32rpx; }
.item { display: flex; align-items: center; padding: 34rpx 0; border-bottom: 2rpx solid $border; &:last-child { border-bottom: none; } }
.item-info { flex: 1; display: flex; flex-direction: column; }
.item-name { font-size: 31rpx; font-weight: 700; }
.item-sub { margin-top: 6rpx; font-size: 22rpx; color: $text-3; }
.radio { width: 40rpx; height: 40rpx; border-radius: 50%; border: 3rpx solid $text-3; display: flex; align-items: center; justify-content: center; &.on { border-color: $primary; } }
.radio-in { width: 22rpx; height: 22rpx; border-radius: 50%; background: $primary; }
.tip { display: block; margin: 24rpx 40rpx; font-size: 23rpx; color: $text-3; line-height: 1.7; }
</style>
