<template>
  <view class="page">
    <nav-bar :title="$t('level.title')" />

    <!-- 我的等级 + 升级进度 -->
    <view class="hero">
      <text class="hero-label">{{ $t('level.current') }}</text>
      <text class="hero-name serif">{{ info.current ? info.current.name : $t('level.normal') }}</text>
      <text class="hero-rebate">{{ rebateText(info.current) }}</text>
      <view class="lv-bar" v-if="info.next">
        <view class="lv-fill" :style="{ width: percent + '%' }"></view>
        <text class="lv-text">{{ progressText }}</text>
      </view>
      <text class="lv-top" v-else-if="info.levels.length">{{ $t('level.top') }}</text>
      <view class="stats">
        <view class="stat"><text class="stat-n serif">¥{{ $money(asset.totleConsumed || 0) }}</text><text class="stat-l">{{ $t('level.stat.amount') }}</text></view>
        <view class="stat"><text class="stat-n serif">{{ asset.totalPayNumber || 0 }}</text><text class="stat-l">{{ $t('level.stat.pay') }}</text></view>
        <view class="stat"><text class="stat-n serif">{{ asset.totalScore || 0 }}</text><text class="stat-l">{{ $t('level.stat.score') }}</text></view>
      </view>
    </view>

    <cc-empty v-if="loaded && !info.levels.length" :title="$t('level.empty')" />

    <!-- 所有等级的权益 -->
    <view class="lv cc-card" :class="{ cur: isCur(l), got: reached(l) }" v-for="l in info.levels" :key="l.id">
      <view class="lv-head">
        <text class="lv-name serif">{{ l.name }}</text>
        <text class="lv-tag cur" v-if="isCur(l)">{{ $t('level.currentTag') }}</text>
        <text class="lv-tag" v-else-if="reached(l)">{{ $t('level.reached') }}</text>
      </view>
      <view class="row"><text class="k">{{ $t('level.rebate') }}</text><text class="v hl">{{ rebateText(l) }}</text></view>
      <view class="row"><text class="k">{{ $t('level.cond') }}</text><text class="v">{{ condText(l) }}</text></view>
      <view class="row" v-if="giftText(l)"><text class="k">{{ $t('level.gift') }}</text><text class="v">{{ giftText(l) }}</text></view>
      <view class="row" v-if="monthText(l)"><text class="k">{{ $t('level.month') }}</text><text class="v">{{ monthText(l) }}</text></view>
      <view class="row" v-if="l.fanliPercent > 0"><text class="k">{{ $t('level.fanli') }}</text><text class="v">{{ l.fanliPercent }}%</text></view>
      <view class="row"><text class="k">{{ $t('level.validity') }}</text><text class="v">{{ validityText(l) }}</text></view>
      <view class="buy" v-if="prices[l.id] && prices[l.id].length && !reached(l)" @tap="buy(l)">{{ $t('level.buy') }} · {{ priceText(prices[l.id][0]) }}{{ prices[l.id].length > 1 ? ' ' + $t('level.more') : '' }}</view>
    </view>
    <view style="height: 60rpx"></view>
  </view>
</template>

<script>
import { getLevelInfo, getLevelPrices, buyLevel } from '@/services/level.js'

export default {
  data() {
    return { info: { levels: [], current: null, next: null, progress: null, asset: {} }, prices: {}, loaded: false, buying: false }
  },
  computed: {
    asset() { return this.info.asset || {} },
    percent() { return this.info.progress ? this.info.progress.percent : 0 },
    progressText() {
      const { next, progress } = this.info
      if (!progress) return this.$t('level.view')
      const key = { amount: 'level.needAmount', payNumber: 'level.needPay', score: 'level.needScore' }[progress.type]
      return this.$t(key, { n: progress.type === 'amount' ? this.$money(progress.remain) : progress.remain, name: next.name })
    },
  },
  onShow() { this.load() },
  onPullDownRefresh() { this.load().then(() => uni.stopPullDownRefresh()) },
  methods: {
    async load() {
      this.info = await getLevelInfo()
      this.loaded = true
      // 比当前等级高的等级，读取是否支持付费开通
      const cur = this.info.current ? this.info.current.level : -1
      const higher = this.info.levels.filter(l => l.level > cur)
      const list = await Promise.all(higher.map(l => getLevelPrices(l.id)))
      const map = {}
      higher.forEach((l, i) => { map[l.id] = list[i] })
      this.prices = map
    },
    isCur(l) { return !!this.info.current && this.info.current.id === l.id },
    reached(l) { return !!this.info.current && l.level <= this.info.current.level },
    rebateText(l) {
      if (!l || l.rebate >= 10) return this.$t('level.noRebate')
      return this.$t('level.rebateN', { n: l.rebate })
    },
    condText(l) {
      const parts = []
      if (l.upgradeAmount) parts.push(this.$t('level.condAmount', { n: l.upgradeAmount }))
      if (l.upgradePayNumber) parts.push(this.$t('level.condPay', { n: l.upgradePayNumber }))
      if (l.upgradeScore) parts.push(this.$t('level.condScore', { n: l.upgradeScore }))
      return parts.length ? parts.join(this.$t('level.condOr')) : this.$t('level.noCond')
    },
    giftText(l) {
      const parts = []
      if (l.upgradeSendScore) parts.push(this.$t('level.giftScore', { n: l.upgradeSendScore }))
      if (l.upgradeCoupons) parts.push(this.$t('level.giftCoupon', { n: l.upgradeCoupons }))
      return parts.join(' + ')
    },
    monthText(l) {
      const parts = []
      if (l.monthScore) parts.push(this.$t('level.giftScore', { n: l.monthScore }))
      if (l.monthCoupons) parts.push(this.$t('level.giftCoupon', { n: l.monthCoupons }))
      return parts.join(' + ')
    },
    // 有效期：0 天 1 月 2 年 3 永久 4 固定期限
    validityText(l) {
      const u = l.validityUnit
      if (u === 4) return this.$t('level.range', { a: l.validityBegin, b: l.validityEnd })
      const n = l.validityDuration
      if (u === 0) return this.$t('level.dur0', { n })
      if (u === 1) return this.$t('level.dur1', { n })
      if (u === 2) return this.$t('level.dur2', { n })
      return this.$t('level.forever')
    },
    priceText(p) { return `¥${p.price} / ${p.duration}${p.unitStr}` },
    // 付费开通：多个收费项目时先选时长，再确认用余额支付
    buy(l) {
      const list = this.prices[l.id] || []
      if (!this.token) return uni.navigateTo({ url: '/pages/login/index' })
      const confirmBuy = p => {
        uni.showModal({
          content: this.$t('level.buyConfirm', { n: p.price, name: l.name }), confirmColor: '#E8843C',
          success: r => { if (r.confirm) this.doBuy(p) },
        })
      }
      if (list.length === 1) return confirmBuy(list[0])
      uni.showActionSheet({ itemList: list.map(p => this.priceText(p)), success: r => confirmBuy(list[r.tapIndex]) })
    },
    async doBuy(p) {
      if (this.buying) return
      this.buying = true
      uni.showLoading({ title: '', mask: true })
      try {
        const res = await buyLevel(p.id)
        uni.hideLoading()
        if (res.code === 0) {
          uni.showToast({ title: this.$t('level.buyOk'), icon: 'success' })
          this.load()
        } else if (res.code === 20000) {
          uni.showModal({
            content: this.$t('level.noBalance'), confirmColor: '#E8843C',
            success: r => { if (r.confirm) uni.navigateTo({ url: '/pages/member/recharge' }) },
          })
        } else {
          uni.showToast({ title: res.msg || this.$t('common.fail'), icon: 'none' })
        }
      } catch (e) {
        uni.hideLoading()
        uni.showToast({ title: this.$t('common.netError'), icon: 'none' })
      }
      this.buying = false
    },
  },
}
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg; }
.hero { margin: 16rpx 28rpx 0; padding: 40rpx 36rpx 34rpx; border-radius: 36rpx; background: $grad-dark; color: #FFE9D2; position: relative; overflow: hidden; display: flex; flex-direction: column; }
.hero::after { content: ''; position: absolute; right: -80rpx; top: -80rpx; width: 300rpx; height: 300rpx; border-radius: 50%; background: radial-gradient(circle, rgba(240, 151, 90, 0.45), transparent 70%); }
.hero-label { font-size: 24rpx; color: #D9C3AE; position: relative; z-index: 1; }
.hero-name { margin-top: 6rpx; font-size: 56rpx; font-weight: 800; position: relative; z-index: 1; }
.hero-rebate { margin-top: 6rpx; font-size: 24rpx; color: #E9C46A; position: relative; z-index: 1; }
.lv-bar { position: relative; margin-top: 28rpx; height: 48rpx; border-radius: 999rpx; background: rgba(255, 255, 255, 0.14); overflow: hidden; z-index: 1; }
.lv-fill { position: absolute; left: 0; top: 0; bottom: 0; background: linear-gradient(90deg, #F0975A, #E9C46A); border-radius: 999rpx; }
.lv-text { position: relative; line-height: 48rpx; text-align: center; font-size: 22rpx; color: #fff; display: block; }
.lv-top { margin-top: 24rpx; font-size: 24rpx; color: #E9C46A; position: relative; z-index: 1; }
.stats { display: flex; margin-top: 30rpx; position: relative; z-index: 1; }
.stat { flex: 1; display: flex; flex-direction: column; align-items: center; }
.stat-n { font-size: 36rpx; font-weight: 800; }
.stat-l { margin-top: 4rpx; font-size: 21rpx; color: #D9C3AE; }
.lv { margin: 22rpx 28rpx 0; padding: 28rpx 30rpx 14rpx; border: 3rpx solid transparent; &.cur { border-color: $primary; } &.got:not(.cur) { opacity: 0.8; } }
.lv-head { display: flex; align-items: center; margin-bottom: 8rpx; }
.lv-name { font-size: 34rpx; font-weight: 800; }
.lv-tag { margin-left: 16rpx; padding: 2rpx 16rpx; border-radius: 999rpx; background: $surface-2; color: $text-2; font-size: 21rpx; &.cur { background: $primary-light; color: $primary-dark; font-weight: 700; } }
.row { display: flex; justify-content: space-between; align-items: flex-start; padding: 16rpx 0; border-bottom: 2rpx solid $border; &:last-of-type { border-bottom: none; } }
.k { width: 160rpx; flex-shrink: 0; font-size: 25rpx; color: $text-2; }
.v { flex: 1; text-align: right; font-size: 25rpx; line-height: 1.5; &.hl { color: $price; font-weight: 700; } }
.buy { margin: 12rpx 0 14rpx; padding: 20rpx 0; text-align: center; border-radius: 999rpx; background: $grad-primary; color: #fff; font-size: 27rpx; font-weight: 700; }
</style>
