<template>
  <view class="em">
    <image class="em-img" src="/static/images/cake/cheese.svg" mode="aspectFit" />
    <text class="em-title serif">{{ title }}</text>
    <text class="em-sub" v-if="sub">{{ sub }}</text>
    <view class="cc-btn sm em-btn" v-if="btn" @tap="$emit('action')">{{ btn }}</view>
  </view>
</template>

<script>
export default {
  name: 'CcEmpty',
  props: { title: { type: String, default: '' }, sub: { type: String, default: '' }, btn: { type: String, default: '' } },
  emits: ['action'],
}
</script>

<style lang="scss" scoped>
.em { display: flex; flex-direction: column; align-items: center; padding: 80rpx 40rpx; }
.em-img { width: 260rpx; height: 260rpx; border-radius: 50%; opacity: 0.9; }
.em-title { margin-top: 28rpx; font-size: 32rpx; font-weight: 700; color: #3D2B1F; }
.em-sub { margin-top: 10rpx; font-size: 24rpx; color: #8A7563; text-align: center; }
.em-btn { margin-top: 32rpx; }
</style>
