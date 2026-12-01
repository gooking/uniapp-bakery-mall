<template>
  <view class="page">
    <nav-bar :title="$t('gallery.title')" />
    <text class="sub">{{ $t('gallery.sub') }}</text>
    <view class="cols">
      <view class="col" v-for="c in 2" :key="c">
        <view class="item" v-for="g in columns[c - 1]" :key="g.id" @tap="open(g)">
          <image class="img" :style="{ height: g.h + 'rpx' }" :src="g.pic" mode="aspectFill" />
          <view class="info"><text class="style-name">{{ g.name }}</text><text class="same" @tap.stop="sameStyle(g)">{{ $t('gallery.same') }} ›</text></view>
        </view>
      </view>
    </view>
    <view style="height: 60rpx"></view>
  </view>
</template>

<script>
import { getGallery } from '@/services/goods.js'

export default {
  data() {
    return { list: [] }
  },
  computed: {
    columns() {
      const cols = [[], []]
      this.list.forEach((g, i) => cols[i % 2].push({ ...g, h: i % 4 < 2 ? 380 : 320 }))
      return cols
    },
  },
  async onLoad() {
    this.list = await getGallery()
  },
  methods: {
    // 同款：带着该款式（图库记录）进入定制页第 2 步
    sameStyle(g) {
      uni.setStorageSync('customStyle', { id: g.id, name: g.name, pic: g.pic })
      uni.switchTab({ url: '/pages/custom/index' })
    },
    open(g) {
      uni.previewImage({ urls: this.list.map(x => x.pic), current: g.pic })
    },
  },
}
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg; }
.sub { display: block; margin: 8rpx 32rpx 20rpx; font-size: 24rpx; color: $text-2; }
.cols { display: flex; gap: 20rpx; padding: 0 28rpx; }
.col { flex: 1; display: flex; flex-direction: column; gap: 20rpx; }
.item { background: #fff; border-radius: 28rpx; overflow: hidden; box-shadow: $shadow; }
.img { width: 100%; display: block; }
.info { padding: 16rpx 20rpx; display: flex; justify-content: space-between; align-items: center; }
.style-name { font-size: 25rpx; font-weight: 700; }
.same { font-size: 21rpx; color: $primary-dark; }
</style>
