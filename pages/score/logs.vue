<template>
  <view class="page">
    <nav-bar :title="$t('score.logs')" />
    <view class="list">
      <cc-empty v-if="!token" :title="$t('coupon.loginTip')" :btn="$t('mine.login')" @action="goLogin" />
      <cc-empty v-else-if="!loading && !logs.length" :title="$t('score.logsEmpty')" />
      <view class="item cc-card" v-for="l in logs" :key="l.id">
        <view class="item-l">
          <text class="item-t">{{ l.text || $t('score.change') }}</text>
          <text class="item-remark" v-if="l.remark && l.remark !== l.text">{{ l.remark }}</text>
          <text class="item-time">{{ l.time }}</text>
        </view>
        <view class="item-r">
          <text class="item-amt" :class="{ plus: l.score > 0 }">{{ l.score > 0 ? '+' : '' }}{{ l.score }}</text>
          <text class="item-bal">{{ $t('score.left') }} {{ l.left }}</text>
        </view>
      </view>
      <text class="more" v-if="logs.length && !hasMore">{{ $t('balance.noMore') }}</text>
    </view>
  </view>
</template>

<script>
import { getScoreLogs } from '@/services/score.js'

export default {
  data() { return { logs: [], page: 1, hasMore: false, loading: true, loadingMore: false } },
  onShow() { this.reload() },
  onPullDownRefresh() { this.reload().then(() => uni.stopPullDownRefresh()) },
  // 触底加载下一页
  async onReachBottom() {
    if (!this.hasMore || this.loadingMore) return
    this.loadingMore = true
    const r = await getScoreLogs(this.page + 1)
    if (r.list.length) { this.page++; this.logs = this.logs.concat(r.list) }
    this.hasMore = r.hasMore
    this.loadingMore = false
  },
  methods: {
    async reload() {
      this.page = 1
      const r = await getScoreLogs(1)
      this.logs = r.list
      this.hasMore = r.hasMore
      this.loading = false
    },
    goLogin() { uni.navigateTo({ url: '/pages/login/index' }) },
  },
}
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg; }
.list { padding: 16rpx 28rpx 0; }
.item { display: flex; justify-content: space-between; align-items: center; padding: 26rpx 28rpx; margin-bottom: 16rpx; }
.item-l { display: flex; flex-direction: column; min-width: 0; }
.item-t { font-size: 28rpx; font-weight: 700; }
.item-remark { margin-top: 4rpx; font-size: 22rpx; color: $text-2; max-width: 420rpx; }
.item-time { margin-top: 6rpx; font-size: 22rpx; color: $text-3; }
.item-r { display: flex; flex-direction: column; align-items: flex-end; }
.item-amt { font-size: 38rpx; font-weight: 800; &.plus { color: $success; } }
.item-bal { margin-top: 6rpx; font-size: 21rpx; color: $text-3; }
.more { display: block; text-align: center; padding: 20rpx 0 40rpx; font-size: 22rpx; color: $text-3; }
</style>
