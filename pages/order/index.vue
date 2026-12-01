<template>
  <view class="page">
    <nav-bar :title="$t('order.title')" />
    <scroll-view scroll-x class="tabs" :show-scrollbar="false">
      <view class="tabs-row">
        <view class="tab" :class="{ on: cur === t.key }" v-for="t in tabs" :key="t.key" @tap="cur = t.key">{{ $t(t.text) }}<text class="tab-n" v-if="counts[t.key]">{{ counts[t.key] }}</text></view>
      </view>
    </scroll-view>

    <view v-if="loading" class="list"><view class="skeleton sk" v-for="i in 3" :key="i"></view></view>
    <cc-empty v-else-if="!shown.length" :title="$t('order.empty')" :sub="$t('order.emptySub')" :btn="$t('order.goCustom')" @action="goCustom" />
    <view class="list" v-else>
      <view class="card cc-card" v-for="o in shown" :key="o.id + '-' + o.mock" @tap="goDetail(o)">
        <view class="card-top">
          <text class="card-no">{{ $t('order.no') }} {{ o.orderNumber }}</text>
          <text class="status" :class="stageOf(o)">{{ $t('order.stage.' + stageOf(o)) }}</text>
        </view>
        <view class="card-goods" v-for="(it, i) in o.items.slice(0, 2)" :key="i">
          <image class="g-img" :src="it.pic" mode="aspectFill" />
          <view class="g-info">
            <text class="g-name">{{ $gname(it) }}</text>
            <text class="g-sub" v-if="o.custom">{{ customSummary(o) }}</text>
            <text class="g-sub" v-else-if="it.skuName">{{ it.skuName }}</text>
            <text class="g-time" v-if="o.pickup && o.pickup.date">📅 {{ $fmtDate(o.pickup.date) }} {{ $fmtSlot(o.pickup.slot) }}</text>
          </view>
          <text class="g-num" v-if="!o.custom">×{{ it.number }}</text>
        </view>
        <view class="card-sum"><text>{{ $t('order.total') }}</text><text class="price sum">¥{{ $money(o.total) }}</text></view>
        <view class="card-actions">
          <view class="btn" v-if="stageOf(o) === 'unpaid' || stageOf(o) === 'quote'" @tap.stop="cancel(o)">{{ $t('order.cancel') }}</view>
          <view class="btn primary" v-if="stageOf(o) === 'unpaid'" @tap.stop="pay(o, o.depositPaid ? 'balance' : (o.kind === 'custom' ? 'deposit' : 'full'))">{{ o.kind === 'custom' ? $t('order.payDeposit') : $t('order.payNow') }}</view>
          <view class="btn primary" v-if="needBal(o)" @tap.stop="pay(o, 'balance')">{{ $t('order.payBalance') }}</view>
          <view class="btn primary" v-if="stageOf(o) === 'done'" @tap.stop="review(o)">{{ $t('order.review') }}</view>
          <view class="btn" v-if="['reviewed', 'closed', 'refunded'].indexOf(stageOf(o)) >= 0" @tap.stop="again(o)">{{ $t('order.again') }}</view>
          <view class="btn" @tap.stop="goDetail(o)">{{ $t('order.detail') }}</view>
        </view>
      </view>
    </view>
    <view style="height: 60rpx"></view>
  </view>
</template>

<script>
import { listOrders, stageOf, needBalance, cancelOrder } from '@/services/order.js'
import { BASES, FILLINGS, SIZES } from '@/data/demo.js'

export default {
  data() {
    return {
      cur: 'all', orders: [], loading: true,
      tabs: [
        { key: 'all', text: 'order.tab.all' }, { key: 'unpaid', text: 'order.tab.unpaid' }, { key: 'quote', text: 'order.tab.quote' },
        { key: 'making', text: 'order.tab.making' }, { key: 'ready', text: 'order.tab.ready' },
        { key: 'done', text: 'order.tab.done' }, { key: 'refund', text: 'order.tab.refund' },
      ],
    }
  },
  computed: {
    shown() {
      if (this.cur === 'all') return this.orders
      if (this.cur === 'refund') return this.orders.filter(o => ['refunding', 'refunded'].indexOf(stageOf(o)) >= 0)
      return this.orders.filter(o => stageOf(o) === this.cur)
    },
    counts() {
      const c = {}
      this.orders.forEach(o => {
        let s = stageOf(o)
        if (s === 'refunding' || s === 'refunded') s = 'refund'
        c[s] = (c[s] || 0) + 1
      })
      return c
    },
  },
  onLoad(opt) { if (opt && opt.tab) this.cur = opt.tab },
  onShow() { this.load() },
  onPullDownRefresh() { this.load().then(() => uni.stopPullDownRefresh()) },
  methods: {
    stageOf,
    needBal(o) { return needBalance(o) },
    async load() {
      this.orders = await listOrders()
      this.loading = false
    },
    customSummary(o) {
      const c = o.custom
      if (!c) return ''
      const size = SIZES.find(s => s.key === (c.size && c.size.key))
      const parts = []
      if (size) parts.push(this.$t('size.inch', { n: size.inch }))
      const f = FILLINGS.find(x => x.key === (c.filling && c.filling[0]))
      if (f) parts.push(this.$pick(f.name))
      if (c.writing && c.writing.enabled && c.writing.text) parts.push(`"${c.writing.text}"`)
      return parts.join(' · ')
    },
    goDetail(o) { uni.navigateTo({ url: `/pages/order/detail?id=${o.id}&mock=${o.mock ? 1 : 0}` }) },
    pay(o, kind) { uni.navigateTo({ url: `/pages/order/pay?id=${o.id}&mock=${o.mock ? 1 : 0}&kind=${kind}` }) },
    review(o) { uni.navigateTo({ url: `/pages/order/review?id=${o.id}&mock=${o.mock ? 1 : 0}` }) },
    goCustom() { uni.switchTab({ url: '/pages/custom/index' }) },
    cancel(o) {
      uni.showModal({
        content: this.$t('order.cancelConfirm'), confirmColor: '#E8843C',
        success: async r => {
          if (!r.confirm) return
          await cancelOrder(o)
          this.load()
        },
      })
    },
    again(o) {
      if (o.custom) {
        uni.setStorageSync('customReplay', o.custom)
        return uni.switchTab({ url: '/pages/custom/index' })
      }
      const it = o.items[0]
      uni.navigateTo({ url: '/pages/goods/detail?id=' + it.goodsId })
    },
  },
}
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg; }
.tabs { white-space: nowrap; background: $bg; }
.tabs-row { display: inline-flex; padding: 8rpx 28rpx 16rpx; }
.tab { position: relative; padding: 12rpx 30rpx; margin-right: 14rpx; border-radius: 999rpx; font-size: 26rpx; color: $text-2; background: $surface-2; &.on { background: $grad-dark; color: #FFE9D2; font-weight: 700; } }
.tab-n { margin-left: 8rpx; font-size: 20rpx; opacity: 0.8; }
.list { padding: 8rpx 28rpx 0; }
.sk { height: 300rpx; margin-bottom: 22rpx; }
.card { padding: 26rpx 28rpx 22rpx; margin-bottom: 22rpx; }
.card-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 18rpx; }
.card-no { font-size: 22rpx; color: $text-3; }
.status { font-size: 24rpx; font-weight: 700; &.unpaid { color: $danger; } &.making { color: $warning; } &.ready { color: $primary-dark; } &.done { color: $info; } &.reviewed { color: $success; } &.closed, &.refunded { color: $text-3; } &.quote { color: #E39A2B; } &.refunding { color: #5B6FC0; } }
.card-goods { display: flex; align-items: center; margin-bottom: 14rpx; }
.g-img { width: 136rpx; height: 136rpx; border-radius: 22rpx; flex-shrink: 0; }
.g-info { flex: 1; min-width: 0; margin-left: 22rpx; display: flex; flex-direction: column; }
.g-name { font-size: 28rpx; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.g-sub { margin-top: 6rpx; font-size: 23rpx; color: $text-2; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.g-time { margin-top: 6rpx; font-size: 22rpx; color: $primary-dark; }
.g-num { font-size: 24rpx; color: $text-2; margin-left: 12rpx; }
.card-sum { display: flex; justify-content: flex-end; align-items: baseline; font-size: 24rpx; color: $text-2; padding-top: 12rpx; border-top: 2rpx dashed $border; }
.sum { font-size: 36rpx; margin-left: 10rpx; }
.card-actions { display: flex; justify-content: flex-end; gap: 16rpx; margin-top: 18rpx; }
.btn { padding: 12rpx 30rpx; border-radius: 999rpx; border: 2rpx solid $border; font-size: 25rpx; color: $text-2; &.primary { background: $grad-primary; color: #fff; border-color: transparent; font-weight: 600; } }
</style>
