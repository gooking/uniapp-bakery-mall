<template>
  <view class="page">
    <nav-bar :title="$t('score.title')" />

    <!-- 积分概览 -->
    <view class="hero">
      <view class="hero-top">
        <text class="hero-label">{{ $t('score.mine') }}</text>
        <text class="hero-link" @tap="goLogs">{{ $t('score.logs') }} ›</text>
      </view>
      <text class="hero-num serif">{{ info.score }}</text>
      <view class="hero-sub">
        <text>{{ $t('score.total', { n: info.totalScore }) }}</text>
        <text class="hero-expire" v-if="expiring > 0">{{ $t('score.expiring', { n: expiring }) }}</text>
      </view>
    </view>

    <cc-empty v-if="!token" :title="$t('coupon.loginTip')" :btn="$t('mine.login')" @action="goLogin" />

    <template v-else>
      <!-- 每日签到 -->
      <view class="block cc-card">
        <view class="block-head">
          <text class="block-title">📅 {{ $t('score.sign') }}</text>
          <text class="block-sub">{{ $t('score.continuous', { n: sign.continuous }) }}</text>
        </view>
        <view class="days" v-if="days.length">
          <view class="day" :class="{ done: d.done, cur: d.cur }" v-for="d in days" :key="d.n">
            <text class="day-score">+{{ d.score }}</text>
            <view class="day-ico">{{ d.done ? '✓' : '🎁' }}</view>
            <text class="day-n">{{ $t('score.dayN', { n: d.n }) }}</text>
          </view>
        </view>
        <view class="cc-btn sign-btn" :class="{ disabled: sign.signed || signing }" @tap="doSignIn">
          {{ sign.signed ? $t('score.signed') : $t('score.signNow') }}
        </view>
      </view>

      <!-- 积分兑换 -->
      <view class="block cc-card">
        <text class="block-title">🔄 {{ $t('score.exchange') }}</text>
        <view class="ex-row">
          <input class="ex-input" type="number" v-model="cashScore" :placeholder="$t('score.cashPh')" placeholder-class="ph" />
          <view class="ex-btn" :class="{ disabled: busy }" @tap="toCash">{{ $t('score.toCash') }}</view>
        </view>
        <view class="ex-row">
          <input class="ex-input" v-model="codeNo" :placeholder="$t('score.codePh')" placeholder-class="ph" />
          <view class="ex-btn" :class="{ disabled: busy }" @tap="byCode">{{ $t('score.byCode') }}</view>
        </view>
        <view class="ex-link" @tap="goCoupons">🎫 {{ $t('score.toCoupon') }} ›</view>
      </view>

      <!-- 怎么赚积分 -->
      <view class="block cc-card" v-if="rules.length">
        <text class="block-title">💡 {{ $t('score.howTo') }}</text>
        <view class="rule" v-for="r in rules" :key="r.code">
          <text class="rule-name">{{ r.name }}</text>
          <text class="rule-desc">{{ ruleText(r) }}</text>
        </view>
      </view>
    </template>
    <view style="height: 60rpx"></view>
  </view>
</template>

<script>
import { getScoreInfo, getExpiringScore, getSignRules, getSignStatus, doSign, getScoreRules, exchangeToCash, exchangeByCode } from '@/services/score.js'

export default {
  data() {
    return {
      info: { score: 0, totalScore: 0 }, expiring: 0,
      sign: { signed: false, continuous: 0 }, signRules: [], signing: false,
      rules: [], cashScore: '', codeNo: '', busy: false,
    }
  },
  computed: {
    // 连续签到奖励条（最多 7 天）
    days() {
      const list = this.signRules.slice(0, 7)
      const next = this.sign.signed ? this.sign.continuous : this.sign.continuous + 1
      return list.map(r => ({ n: r.continuous, score: r.score, done: r.continuous <= this.sign.continuous, cur: !this.sign.signed && r.continuous === next }))
    },
  },
  onShow() { this.load() },
  onPullDownRefresh() { this.load().then(() => uni.stopPullDownRefresh()) },
  methods: {
    async load() {
      const [info, expiring, signRules, sign, rules] = await Promise.all([
        getScoreInfo(), getExpiringScore(), getSignRules(), getSignStatus(), getScoreRules(),
      ])
      this.info = info
      this.expiring = expiring
      this.signRules = signRules
      this.sign = sign
      this.rules = rules
    },
    goLogin() { uni.navigateTo({ url: '/pages/login/index' }) },
    goLogs() { uni.navigateTo({ url: '/pages/score/logs' }) },
    goCoupons() { uni.navigateTo({ url: '/pages/member/coupons?tab=center' }) },
    // 赠送规则说明
    ruleText(r) {
      const base = r.confine > 0 ? this.$t('score.ruleConfine', { c: r.confine, s: r.score }) : this.$t('score.ruleOnce', { s: r.score })
      return r.maxPerDay > 0 ? `${base}${this.$t('score.ruleMax', { n: r.maxPerDay })}` : base
    },
    // 本次签到可获得的积分：取连续天数对应的规则，超出规则范围取最后一档
    rewardOf(continuous) {
      const hit = this.signRules.filter(r => r.continuous <= continuous).pop()
      return hit ? hit.score : 0
    },
    async doSignIn() {
      if (this.sign.signed || this.signing) return
      this.signing = true
      try {
        const res = await doSign()
        if (res.code === 0) {
          const n = (res.data && res.data.continuous) || this.sign.continuous + 1
          const got = this.rewardOf(n)
          uni.showToast({ title: got ? this.$t('score.signOk', { n: got }) : this.$t('score.signedToast'), icon: 'none' })
          await this.load()
        } else {
          uni.showToast({ title: res.msg || this.$t('common.fail'), icon: 'none' })
        }
      } catch (e) {
        uni.showToast({ title: this.$t('common.netError'), icon: 'none' })
      }
      this.signing = false
    },
    async toCash() {
      const n = parseInt(this.cashScore, 10)
      if (!n || n <= 0) return uni.showToast({ title: this.$t('score.errScore'), icon: 'none' })
      if (n > this.info.score) return uni.showToast({ title: this.$t('score.errNotEnough'), icon: 'none' })
      await this.exchange(() => exchangeToCash(n), res => this.$t('score.cashOk', { n: res.data }), () => { this.cashScore = '' })
    },
    async byCode() {
      const no = this.codeNo.trim()
      if (!no) return uni.showToast({ title: this.$t('score.codePh'), icon: 'none' })
      await this.exchange(() => exchangeByCode(no), res => this.$t('score.codeOk', { n: (res.data && res.data.score) || 0 }), () => { this.codeNo = '' })
    },
    async exchange(call, okText, onOk) {
      if (this.busy) return
      this.busy = true
      try {
        const res = await call()
        if (res.code === 0) {
          uni.showToast({ title: okText(res), icon: 'none' })
          onOk()
          await this.load()
        } else {
          uni.showToast({ title: res.msg || this.$t('common.fail'), icon: 'none' })
        }
      } catch (e) {
        uni.showToast({ title: this.$t('common.netError'), icon: 'none' })
      }
      this.busy = false
    },
  },
}
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg; }
.hero { margin: 16rpx 28rpx 0; padding: 40rpx 40rpx 34rpx; border-radius: 36rpx; background: $grad-dark; color: #FFE9D2; position: relative; overflow: hidden; }
.hero::after { content: ''; position: absolute; right: -80rpx; top: -80rpx; width: 300rpx; height: 300rpx; border-radius: 50%; background: radial-gradient(circle, rgba(240, 151, 90, 0.45), transparent 70%); }
.hero-top { display: flex; justify-content: space-between; align-items: center; position: relative; z-index: 1; }
.hero-label { font-size: 24rpx; color: #D9C3AE; }
.hero-link { font-size: 24rpx; color: #FFE9D2; padding: 6rpx 8rpx; }
.hero-num { display: block; margin-top: 8rpx; font-size: 92rpx; font-weight: 800; line-height: 1.1; position: relative; z-index: 1; }
.hero-sub { margin-top: 10rpx; font-size: 22rpx; color: #D9C3AE; display: flex; gap: 24rpx; position: relative; z-index: 1; }
.hero-expire { color: #F9B6C8; }
.block { margin: 22rpx 28rpx 0; padding: 30rpx; }
.block-head { display: flex; justify-content: space-between; align-items: baseline; }
.block-title { font-size: 30rpx; font-weight: 800; display: block; }
.block-sub { font-size: 23rpx; color: $primary-dark; }
.days { display: flex; flex-wrap: wrap; gap: 14rpx; margin-top: 24rpx; }
.day { flex: 0 0 calc((100% - 42rpx) / 4); box-sizing: border-box; padding: 20rpx 0; border-radius: 20rpx; background: $surface-2; display: flex; flex-direction: column; align-items: center; border: 3rpx solid transparent; &.done { background: $primary-light; } &.cur { border-color: $primary; } }
.day:last-child { flex-grow: 1; }
.day-score { font-size: 22rpx; color: $primary-dark; font-weight: 700; }
.day-ico { margin: 8rpx 0; font-size: 34rpx; line-height: 1.2; }
.day-n { font-size: 20rpx; color: $text-3; }
.sign-btn { margin-top: 26rpx; }
.ex-row { display: flex; align-items: center; margin-top: 20rpx; gap: 16rpx; }
.ex-input { flex: 1; height: 80rpx; line-height: 80rpx; border-radius: 20rpx; background: $surface-2; padding: 0 24rpx; font-size: 26rpx; box-sizing: border-box; }
.ph { color: $text-3; }
.ex-btn { padding: 0 32rpx; height: 80rpx; line-height: 80rpx; border-radius: 999rpx; background: $grad-dark; color: #FFE9D2; font-size: 25rpx; white-space: nowrap; &.disabled { opacity: 0.5; } }
.ex-link { margin-top: 26rpx; font-size: 25rpx; color: $primary-dark; }
.rule { display: flex; justify-content: space-between; align-items: flex-start; padding: 18rpx 0; border-bottom: 2rpx solid $border; &:last-child { border-bottom: none; } }
.rule-name { font-size: 27rpx; font-weight: 700; }
.rule-desc { margin-left: 24rpx; font-size: 24rpx; color: $text-2; text-align: right; flex: 1; }
</style>
