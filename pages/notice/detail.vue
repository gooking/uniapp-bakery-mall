<template>
  <view class="page">
    <nav-bar :title="$t('home.notice')" />
    <view class="wrap cc-card" v-if="loading"><view class="skeleton sk"></view></view>
    <view class="wrap cc-card" v-else-if="notice">
      <text class="h serif">{{ notice.title }}</text>
      <text class="date" v-if="notice.date">{{ notice.date }}</text>
      <rich-text class="body" :nodes="notice.content"></rich-text>
    </view>
    <cc-empty v-else :title="$t('cms.empty')" />
    <view style="height: 60rpx"></view>
  </view>
</template>

<script>
import { getNoticeDetail } from '@/services/goods.js'

export default {
  data() { return { notice: null, loading: true } },
  async onLoad(opt) {
    this.notice = await getNoticeDetail(opt && opt.id)
    this.loading = false
  },
}
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg; }
.wrap { margin: 12rpx 28rpx 0; padding: 40rpx 36rpx; display: flex; flex-direction: column; }
.h { font-size: 38rpx; font-weight: 800; line-height: 1.4; }
.date { margin: 10rpx 0 24rpx; font-size: 22rpx; color: $text-3; }
.body { font-size: 26rpx; line-height: 1.85; color: $text; }
.sk { height: 400rpx; }
</style>