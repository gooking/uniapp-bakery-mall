<template>
  <view class="gc" @tap="$emit('select', goods)">
    <view class="gc-img-wrap">
      <image class="gc-img" :src="goods.pic" mode="aspectFill" />
      <view class="gc-tag" v-if="tagText">{{ tagText }}</view>
    </view>
    <view class="gc-body">
      <text class="gc-name">{{ $gname(goods) }}</text>
      <text class="gc-desc">{{ $gdesc(goods) }}</text>
      <view class="gc-foot">
        <view class="gc-price-row">
          <text class="gc-yen price">¥</text>
          <text class="gc-price price">{{ $money(goods.price) }}</text>
          <text class="gc-up" v-if="goods.cakeType !== 'addon'">{{ $t('common.from') }}</text>
          <text class="gc-orig" v-if="goods.originalPrice > goods.price">¥{{ $money(goods.originalPrice) }}</text>
        </view>
        <view class="gc-add" @tap.stop="$emit('add', goods)"><text class="gc-plus">+</text></view>
      </view>
      <text class="gc-sales">{{ $t('common.sold', { n: goods.sales }) }}</text>
    </view>
  </view>
</template>

<script>
export default {
  name: 'GoodsCard',
  props: { goods: { type: Object, required: true } },
  emits: ['select', 'add'],
  computed: {
    tagText() {
      const g = this.goods
      if (g.cakeType === 'custom') return this.$t('goods.tag.custom')
      if (g.tags && g.tags.indexOf('new') >= 0) return this.$t('goods.tag.new')
      if (g.hot || (g.tags && g.tags.indexOf('hot') >= 0)) return this.$t('goods.tag.hot')
      return ''
    },
  },
}
</script>

<style lang="scss" scoped>
.gc { background: #fff; border-radius: 28rpx; overflow: hidden; box-shadow: 0 8rpx 28rpx rgba(61, 43, 31, 0.07); }
.gc-img-wrap { position: relative; width: 100%; padding-bottom: 100%; height: 0; }
.gc-img { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
.gc-tag {
  position: absolute; left: 16rpx; top: 16rpx; padding: 4rpx 16rpx; border-radius: 999rpx;
  background: rgba(61, 43, 31, 0.78); color: #FFE9D2; font-size: 20rpx; letter-spacing: 2rpx;
}
.gc-body { padding: 20rpx 22rpx 22rpx; display: flex; flex-direction: column; }
.gc-name { font-size: 29rpx; font-weight: 700; color: #3D2B1F; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.gc-desc { margin-top: 6rpx; font-size: 22rpx; color: #8A7563; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.gc-foot { margin-top: 14rpx; display: flex; align-items: center; justify-content: space-between; }
.gc-price-row { display: flex; align-items: baseline; }
.gc-yen { font-size: 22rpx; }
.gc-price { font-size: 38rpx; line-height: 1; margin: 0 4rpx; }
.gc-up { font-size: 20rpx; color: #8A7563; }
.gc-orig { margin-left: 10rpx; font-size: 20rpx; color: #BBA894; text-decoration: line-through; }
.gc-add { width: 52rpx; height: 52rpx; border-radius: 50%; background: linear-gradient(135deg, #F0975A, #E8843C); display: flex; align-items: center; justify-content: center; box-shadow: 0 6rpx 14rpx rgba(232, 132, 60, 0.4); }
.gc-plus { color: #fff; font-size: 38rpx; line-height: 1; margin-top: -4rpx; }
.gc-sales { margin-top: 8rpx; font-size: 20rpx; color: #BBA894; }
</style>
