<template>
  <view class="page">
    <nav-bar :title="$t('refund.title')" />
    <view class="card cc-card" v-if="order">
      <view class="amount">
        <text class="amount-l">{{ $t('refund.amount') }}</text>
        <view class="amount-r"><text class="price yen">¥</text><text class="price num serif">{{ $money(paid) }}</text></view>
      </view>
      <text class="rule">{{ $t('refund.rule') }}<text class="link" @tap="openRule">{{ $t('custom.rule') }}</text></text>

      <text class="block-title">{{ $t('refund.reason') }}</text>
      <view class="chips">
        <view class="chip" :class="{ on: reasonKey === r }" v-for="r in reasons" :key="r" @tap="pick(r)">{{ $t('refund.r.' + r) }}</view>
      </view>
      <textarea class="area" v-model="remark" maxlength="200" :placeholder="$t('refund.remarkPh')" placeholder-class="ph" />
    </view>
    <view class="bar"><view class="cc-btn" :class="{ disabled: submitting }" @tap="submit">{{ $t('refund.submit') }}</view></view>
  </view>
</template>

<script>
import { getOrder, applyRefund, canRefund } from '@/services/order.js'

export default {
  data() { return { id: '', isMock: false, order: null, reasons: ['wrong', 'time', 'change', 'other'], reasonKey: 'change', remark: '', submitting: false } },
  computed: {
    paid() {
      const o = this.order
      if (!o || !o.depositPaid) return 0
      return o.balancePaid ? o.total : o.deposit
    },
  },
  async onLoad(opt) {
    this.id = opt.id
    this.isMock = opt.mock === '1'
    this.order = await getOrder(this.id, this.isMock)
    if (!this.order || !canRefund(this.order)) {
      uni.showToast({ title: this.$t('refund.cannot'), icon: 'none' })
      setTimeout(() => uni.navigateBack(), 1200)
    }
  },
  methods: {
    pick(r) { this.reasonKey = r },
    openRule() { uni.navigateTo({ url: '/pages/cms/page?key=rule_deposit' }) },
    async submit() {
      if (this.submitting) return
      this.submitting = true
      try {
        const res = await applyRefund(this.order, { reason: this.$t('refund.r.' + this.reasonKey), remark: this.remark })
        this.submitting = false
        if (res.code !== 0) return uni.showToast({ title: res.msg || this.$t('common.fail'), icon: 'none' })
        uni.showToast({ title: this.$t('refund.done'), icon: 'success' })
        setTimeout(() => uni.navigateBack(), 1200)
      } catch (e) {
        this.submitting = false
        uni.showToast({ title: this.$t('common.netError'), icon: 'none' })
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg; }
.card { margin: 16rpx 28rpx 0; padding: 34rpx 32rpx; }
.amount { display: flex; justify-content: space-between; align-items: baseline; padding-bottom: 22rpx; border-bottom: 2rpx dashed $border; }
.amount-l { font-size: 27rpx; color: $text-2; }
.amount-r { display: flex; align-items: baseline; }
.yen { font-size: 28rpx; }
.num { font-size: 56rpx; font-weight: 800; margin-left: 6rpx; }
.rule { display: block; margin: 20rpx 0 28rpx; font-size: 23rpx; color: $text-2; line-height: 1.7; }
.link { color: $primary-dark; text-decoration: underline; }
.block-title { display: block; font-size: 29rpx; font-weight: 700; margin-bottom: 18rpx; }
.chips { display: flex; flex-wrap: wrap; gap: 16rpx; }
.area { margin-top: 26rpx; width: 100%; height: 200rpx; border-radius: 22rpx; background: $surface-2; padding: 22rpx 24rpx; box-sizing: border-box; font-size: 27rpx; }
.ph { color: $text-3; }
.bar { position: fixed; left: 0; right: 0; bottom: 0; padding: 18rpx 28rpx calc(18rpx + env(safe-area-inset-bottom)); background: #fff; box-shadow: 0 -8rpx 28rpx rgba(61, 43, 31, 0.07); }
</style>
