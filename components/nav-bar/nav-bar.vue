<template>
  <view>
    <view class="nb" :class="{ solid: solid }" :style="barStyle">
      <view :style="{ height: info.statusBarHeight + 'px' }"></view>
      <view class="nb-content" :style="{ height: info.navBarHeight + 'px', paddingRight: info.menuButtonRight + 'px' }">
        <view class="nb-left" v-if="showBack" @tap="handleBack">
          <view class="nb-back" :class="{ light: light }"><text class="nb-arrow">‹</text></view>
        </view>
        <view class="nb-left" v-else></view>
        <view class="nb-title serif" :style="{ color: light ? '#fff' : '#3D2B1F' }">
          <slot name="title">{{ title }}</slot>
        </view>
        <view class="nb-right"><slot name="right"></slot></view>
      </view>
    </view>
    <view v-if="!overlay" :style="{ height: info.totalNavHeight + 'px' }"></view>
  </view>
</template>

<script>
import { getNavBarInfo } from '@/common/navbar.js'
export default {
  name: 'NavBar',
  props: {
    title: { type: String, default: '' },
    showBack: { type: Boolean, default: true },
    // 覆盖在内容上（首页/详情大图）：不占位
    overlay: { type: Boolean, default: false },
    // 浅色（白字白图标，用于深色/图片背景）
    light: { type: Boolean, default: false },
    // 透明度随滚动变化时传入 0~1
    opacity: { type: Number, default: 1 },
  },
  data() {
    return { info: getNavBarInfo() }
  },
  computed: {
    solid() { return !this.overlay },
    barStyle() {
      if (this.overlay) return { background: `rgba(255,249,243,${this.opacity})` }
      return {}
    },
  },
  methods: {
    handleBack() {
      const pages = getCurrentPages()
      if (pages.length > 1) uni.navigateBack({ delta: 1 })
      else uni.switchTab({ url: '/pages/index/index' })
    },
  },
}
</script>

<style lang="scss" scoped>
.nb { position: fixed; top: 0; left: 0; right: 0; z-index: 900; }
.nb.solid { background: rgba(255, 249, 243, 0.96); }
.nb-content { display: flex; align-items: center; padding-left: 24rpx; box-sizing: border-box; }
.nb-left { width: 88rpx; display: flex; align-items: center; }
.nb-back {
  width: 60rpx; height: 60rpx; border-radius: 50%; background: rgba(255, 255, 255, 0.9);
  display: flex; align-items: center; justify-content: center; box-shadow: 0 4rpx 12rpx rgba(61, 43, 31, 0.12);
  &.light { background: rgba(0, 0, 0, 0.28); box-shadow: none; .nb-arrow { color: #fff; } }
}
.nb-arrow { font-size: 44rpx; line-height: 1; color: #3D2B1F; margin-top: -4rpx; margin-right: 4rpx; }
.nb-title { flex: 1; text-align: center; font-size: 32rpx; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; letter-spacing: 2rpx; }
.nb-right { width: 88rpx; display: flex; justify-content: flex-end; }
</style>
