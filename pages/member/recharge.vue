<template>
  <view class="page">
    <nav-bar :title="$t('recharge.title')" />
    <view class="wallet">
      <text class="w-label">{{ $t('recharge.balance') }}</text>
      <view class="w-row"><text class="w-yen">¥</text><text class="w-num serif">{{ $money(wallet.balance) }}</text></view>
      <view class="w-sub"><text>{{ $t('mine.score') }} {{ wallet.score }}</text></view>
    </view>

    <view class="block">
      <text class="block-title serif">{{ $t('recharge.pick') }}</text>
      <cc-empty v-if="loaded && !rules.length" :title="$t('recharge.noRules')" />
      <view class="tiers" v-else>
        <view class="tier" :class="{ on: idx === i }" v-for="(r, i) in rules" :key="i" @tap="idx = i">
          <view class="tier-gift" v-if="r.gift">{{ $t('recharge.gift', { n: r.gift }) }}</view>
          <view class="tier-amt"><text class="tier-yen">¥</text><text class="tier-n serif">{{ r.amount }}</text></view>
          <text class="tier-get">{{ $t('recharge.get', { n: r.amount + r.gift }) }}</text>
        </view>
      </view>
      <view class="perks cc-card">
        <text class="perk">✓ {{ $t('recharge.perk1') }}</text>
        <text class="perk">✓ {{ $t('recharge.perk2') }}</text>
        <text class="perk">✓ {{ $t('recharge.perk3') }}</text>
      </view>
      <text class="rule" @tap="openRule">{{ $t('recharge.rule') }}</text>
    </view>

    <view style="height: 180rpx"></view>
    <view class="bar" v-if="rules.length"><view class="cc-btn" :class="{ disabled: paying }" @tap="pay">{{ $t('recharge.pay', { n: cur ? cur.amount : 0 }) }}</view></view>
  </view>
</template>

<script>
import { getWallet, getRechargeRules } from '@/services/user.js'
import { platform } from '@/utils/platform.js'
import PAY from '@/common/pay.js'

export default {
  data() { return { wallet: { balance: 0, score: 0 }, rules: [], loaded: false, idx: 1, paying: false } },
  computed: { cur() { return this.rules[this.idx] } },
  async onLoad() {
    this.rules = await getRechargeRules()
    this.loaded = true
    if (this.idx >= this.rules.length) this.idx = 0
    this.refresh()
  },
  methods: {
    async refresh() { this.wallet = await getWallet() },
    openRule() { uni.navigateTo({ url: '/pages/cms/page?key=rule_recharge' }) },
    pay() {
      if (!this.cur || this.paying) return
      const plat = platform()
      if (plat === 'tg') {
        return uni.showModal({ content: this.$t('pay.tgPopup'), confirmText: this.$t('pay.contact'), cancelText: this.$t('common.gotIt'), confirmColor: '#E8843C' })
      }
      const r = this.cur
      if (!this.token) return uni.navigateTo({ url: '/pages/login/index' })
      this.paying = true
      PAY.pay('wxpay', {}, r.amount, this.$t('recharge.title'), 'recharge', null,
        () => { this.paying = false; this.refresh(); uni.showToast({ title: this.$t('recharge.ok'), icon: 'success' }) },
        () => { this.paying = false; uni.showToast({ title: this.$t('pay.failed'), icon: 'none' }) })
    },
  },
}
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg; }
.wallet { margin: 16rpx 28rpx 0; padding: 48rpx 40rpx; border-radius: 36rpx; background: $grad-dark; color: #FFE9D2; position: relative; overflow: hidden; }
.wallet::after { content: ''; position: absolute; right: -80rpx; top: -80rpx; width: 320rpx; height: 320rpx; border-radius: 50%; background: radial-gradient(circle, rgba(240, 151, 90, 0.45), transparent 70%); }
.w-label { font-size: 24rpx; color: #D9C3AE; }
.w-row { display: flex; align-items: baseline; margin-top: 10rpx; }
.w-yen { font-size: 40rpx; }
.w-num { font-size: 84rpx; font-weight: 800; margin-left: 6rpx; }
.w-sub { margin-top: 12rpx; font-size: 24rpx; color: #D9C3AE; }
.block { margin: 36rpx 28rpx 0; }
.block-title { font-size: 34rpx; font-weight: 800; display: block; margin-bottom: 22rpx; }
.tiers { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20rpx; }
.tier { position: relative; padding: 46rpx 0 28rpx; border-radius: 28rpx; background: #fff; border: 4rpx solid transparent; box-shadow: $shadow; display: flex; flex-direction: column; align-items: center; &.on { border-color: $primary; background: $primary-light; } }
.tier-gift { position: absolute; top: -4rpx; left: -4rpx; padding: 4rpx 16rpx; border-radius: 28rpx 0 20rpx 0; background: $grad-primary; color: #fff; font-size: 20rpx; font-weight: 700; }
.tier-amt { display: flex; align-items: baseline; }
.tier-yen { font-size: 26rpx; color: $price; }
.tier-n { font-size: 56rpx; font-weight: 800; color: $price; margin-left: 4rpx; }
.tier-get { margin-top: 8rpx; font-size: 21rpx; color: $text-2; }
.perks { margin-top: 28rpx; padding: 26rpx 30rpx; display: flex; flex-direction: column; gap: 12rpx; }
.perk { font-size: 25rpx; color: $text-2; }
.rule { display: block; margin-top: 22rpx; font-size: 23rpx; color: $primary-dark; text-decoration: underline; text-align: center; }
.bar { position: fixed; left: 0; right: 0; bottom: 0; padding: 18rpx 28rpx calc(18rpx + env(safe-area-inset-bottom)); background: #fff; box-shadow: 0 -8rpx 28rpx rgba(61, 43, 31, 0.07); }
</style>
