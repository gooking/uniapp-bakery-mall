<template>
  <view class="page">
    <nav-bar :title="$t('balance.title')" />
    <view class="wallet">
      <text class="w-label">{{ $t('recharge.balance') }}</text>
      <view class="w-row"><text class="w-yen">¥</text><text class="w-num serif">{{ $money(wallet.balance) }}</text></view>
      <view class="w-btn" @tap="goRecharge">{{ $t('mine.recharge') }} ›</view>
    </view>
    <view class="list">
      <cc-empty v-if="!loading && !logs.length" :title="token ? $t('balance.empty') : $t('coupon.loginTip')" />
      <view class="item cc-card" v-for="l in logs" :key="l.id">
        <view class="item-l">
          <text class="item-t">{{ l.text || $t('balance.type.api') }}</text>
          <text class="item-remark" v-if="l.remark && l.remark !== l.text">{{ l.remark }}</text>
          <text class="item-time">{{ l.time }}</text>
        </view>
        <view class="item-r">
          <text class="item-amt" :class="{ plus: l.amount > 0 }">{{ l.amount > 0 ? '+' : '-' }}¥{{ $money(abs(l.amount)) }}</text>
          <text class="item-bal">{{ $t('balance.after') }} ¥{{ $money(l.balance) }}</text>
        </view>
      </view>
      <text class="more" v-if="logs.length && !hasMore">{{ $t('balance.noMore') }}</text>
    </view>
  </view>
</template>

<script>
import { getWallet, getCashLogs } from '@/services/user.js'

export default {
  data() { return { wallet: { balance: 0, score: 0 }, logs: [], page: 1, hasMore: false, loading: true, loadingMore: false } },
  async onShow() {
    this.page = 1
    const [wallet, logs] = await Promise.all([getWallet(), getCashLogs(1)])
    this.wallet = wallet
    this.logs = logs.list
    this.hasMore = logs.hasMore
    this.loading = false
  },
  onPullDownRefresh() { this.onShow().then(() => uni.stopPullDownRefresh()) },
  // 触底加载下一页
  async onReachBottom() {
    if (!this.hasMore || this.loadingMore) return
    this.loadingMore = true
    const r = await getCashLogs(this.page + 1)
    if (r.list.length) { this.page++; this.logs = this.logs.concat(r.list) }
    this.hasMore = r.hasMore
    this.loadingMore = false
  },
  methods: {
    abs(n) { return Math.abs(n) },
    goRecharge() { uni.navigateTo({ url: '/pages/member/recharge' }) },
  },
}
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg; }
.wallet { margin: 16rpx 28rpx 0; padding: 44rpx 40rpx; border-radius: 36rpx; background: $grad-dark; color: #FFE9D2; position: relative; overflow: hidden; }
.wallet::after { content: ''; position: absolute; right: -80rpx; top: -80rpx; width: 300rpx; height: 300rpx; border-radius: 50%; background: radial-gradient(circle, rgba(240, 151, 90, 0.45), transparent 70%); }
.w-label { font-size: 24rpx; color: #D9C3AE; }
.w-row { display: flex; align-items: baseline; margin-top: 8rpx; }
.w-yen { font-size: 38rpx; }
.w-num { font-size: 80rpx; font-weight: 800; margin-left: 6rpx; }
.w-btn { position: absolute; right: 36rpx; bottom: 40rpx; padding: 12rpx 30rpx; border-radius: 999rpx; background: $grad-primary; color: #fff; font-size: 24rpx; font-weight: 700; z-index: 1; }
.list { padding: 22rpx 28rpx 0; }
.item { display: flex; justify-content: space-between; align-items: center; padding: 26rpx 28rpx; margin-bottom: 16rpx; }
.item-l { display: flex; flex-direction: column; }
.item-t { font-size: 28rpx; font-weight: 700; }
.item-remark { margin-top: 4rpx; font-size: 22rpx; color: $text-2; max-width: 420rpx; }
.more { display: block; text-align: center; padding: 20rpx 0 40rpx; font-size: 22rpx; color: $text-3; }
.item-time { margin-top: 6rpx; font-size: 22rpx; color: $text-3; }
.item-r { display: flex; flex-direction: column; align-items: flex-end; }
.item-amt { font-size: 34rpx; font-weight: 800; &.plus { color: $success; } }
.item-bal { margin-top: 6rpx; font-size: 21rpx; color: $text-3; }
</style>
