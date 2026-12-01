<template>
  <view class="page">
    <nav-bar :title="$t('review.title')" />
    <view class="card cc-card" v-if="order">
      <view class="goods">
        <image class="g-img" :src="order.items[0].pic" mode="aspectFill" />
        <view class="g-info"><text class="g-name">{{ $gname(order.items[0]) }}</text><text class="g-sub">{{ $t('order.no') }} {{ order.orderNumber }}</text></view>
      </view>
      <view class="stars">
        <text class="star" :class="{ on: i <= stars }" v-for="i in 5" :key="i" @tap="setStars(i)">★</text>
      </view>
      <text class="star-label">{{ $t('review.level' + stars) }}</text>
      <view class="chips">
        <view class="chip" :class="{ on: tags.indexOf(t) >= 0 }" v-for="t in tagList" :key="t" @tap="toggleTag(t)">{{ $t('review.tag.' + t) }}</view>
      </view>
      <textarea class="area" v-model="text" maxlength="200" :placeholder="$t('review.ph')" placeholder-class="ph" />
      <text class="gift">🎁 {{ $t('review.gift') }}</text>
    </view>
    <view class="bar"><view class="cc-btn" :class="{ disabled: submitting }" @tap="submit">{{ $t('review.submit') }}</view></view>
  </view>
</template>

<script>
import { getOrder, reviewOrder } from '@/services/order.js'

export default {
  data() { return { id: '', isMock: false, order: null, stars: 5, tags: [], tagList: ['lettering', 'ontime', 'taste', 'look', 'package'], text: '', submitting: false } },
  async onLoad(opt) {
    this.id = opt.id
    this.isMock = opt.mock === '1'
    this.order = await getOrder(this.id, this.isMock)
  },
  methods: {
    setStars(i) { this.stars = i },
    toggleTag(t) {
      const i = this.tags.indexOf(t)
      if (i >= 0) this.tags.splice(i, 1)
      else this.tags.push(t)
    },
    async submit() {
      if (this.submitting) return
      this.submitting = true
      const res = await reviewOrder(this.order, { stars: this.stars, text: this.text, tags: this.tags })
      this.submitting = false
      if (res.code !== 0) return uni.showToast({ title: res.msg || this.$t('common.fail'), icon: 'none' })
      uni.showToast({ title: this.$t('review.done'), icon: 'success' })
      setTimeout(() => uni.navigateBack(), 1200)
    },
  },
}
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg; }
.card { margin: 20rpx 28rpx 0; padding: 36rpx 32rpx; }
.goods { display: flex; align-items: center; padding-bottom: 28rpx; border-bottom: 2rpx dashed $border; }
.g-img { width: 120rpx; height: 120rpx; border-radius: 22rpx; }
.g-info { margin-left: 22rpx; display: flex; flex-direction: column; }
.g-name { font-size: 29rpx; font-weight: 700; }
.g-sub { margin-top: 6rpx; font-size: 22rpx; color: $text-3; }
.stars { display: flex; justify-content: center; margin-top: 36rpx; }
.star { font-size: 80rpx; color: $border; margin: 0 8rpx; transition: all 0.15s; &.on { color: #F5A623; transform: scale(1.08); } }
.star-label { display: block; text-align: center; margin: 6rpx 0 28rpx; color: $primary-dark; font-weight: 700; font-size: 27rpx; }
.chips { display: flex; flex-wrap: wrap; gap: 16rpx; }
.area { margin-top: 28rpx; width: 100%; height: 220rpx; border-radius: 22rpx; background: $surface-2; padding: 22rpx 24rpx; box-sizing: border-box; font-size: 27rpx; }
.ph { color: $text-3; }
.gift { display: block; margin-top: 22rpx; font-size: 23rpx; color: $primary-dark; }
.bar { position: fixed; left: 0; right: 0; bottom: 0; padding: 18rpx 28rpx calc(18rpx + env(safe-area-inset-bottom)); background: #fff; box-shadow: 0 -8rpx 28rpx rgba(61, 43, 31, 0.07); }
</style>
