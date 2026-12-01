<template>
  <view class="page">
    <nav-bar :title="$t('addr.title')" />
    <cc-empty v-if="!loading && !list.length" :title="$t('addr.empty')" :sub="$t('addr.emptySub')" />
    <view class="list">
      <view class="item cc-card" v-for="a in list" :key="a.id">
        <view class="item-main" @tap="onPick(a)">
          <view class="item-top">
            <text class="name">{{ a.linkMan }}</text>
            <text class="mobile">{{ a.mobile }}</text>
            <text class="tag" v-if="a.isDefault">{{ $t('addr.default') }}</text>
          </view>
          <text class="full">{{ a.full }}</text>
        </view>
        <view class="item-act">
          <view class="def" @tap="setDefault(a)">
            <view class="radio" :class="{ on: a.isDefault }"><view class="radio-in" v-if="a.isDefault"></view></view>
            <text class="def-t">{{ $t('addr.default') }}</text>
          </view>
          <view class="btns">
            <text class="btn" @tap="edit(a)">✎ {{ $t('addr.edit') }}</text>
            <text class="btn del" @tap="remove(a)">🗑 {{ $t('addr.delete') }}</text>
          </view>
        </view>
      </view>
    </view>
    <view style="height: 180rpx"></view>
    <view class="bar"><view class="cc-btn" @tap="add">＋ {{ $t('addr.add') }}</view></view>
  </view>
</template>

<script>
import { listAddress, setDefaultAddress, removeAddress } from '@/services/address.js'

export default {
  data() { return { list: [], loading: true, selectMode: false } },
  onLoad(opt) {
    this.selectMode = !!(opt && opt.select)
  },
  onShow() {
    if (!this.token) return uni.redirectTo({ url: '/pages/login/index' })
    this.load()
  },
  methods: {
    async load() {
      this.list = await listAddress()
      this.loading = false
    },
    // 选择模式：点击地址后回传并返回；普通模式：点击进入编辑
    onPick(a) {
      if (!this.selectMode) return this.edit(a)
      uni.$emit('addressSelected', a)
      uni.navigateBack()
    },
    add() { uni.navigateTo({ url: '/pages/address/edit' }) },
    edit(a) { uni.navigateTo({ url: '/pages/address/edit?id=' + a.id }) },
    async setDefault(a) {
      if (a.isDefault) return
      uni.showLoading({ title: '', mask: true })
      try {
        const res = await setDefaultAddress(a)
        uni.hideLoading()
        if (res.code !== 0) return uni.showToast({ title: res.msg || this.$t('common.fail'), icon: 'none' })
        this.load()
      } catch (e) {
        uni.hideLoading()
        uni.showToast({ title: this.$t('common.netError'), icon: 'none' })
      }
    },
    remove(a) {
      uni.showModal({
        content: this.$t('addr.delConfirm'), confirmColor: '#E8843C',
        success: async r => {
          if (!r.confirm) return
          try {
            const res = await removeAddress(a.id)
            if (res.code !== 0) return uni.showToast({ title: res.msg || this.$t('common.fail'), icon: 'none' })
            this.load()
          } catch (e) {
            uni.showToast({ title: this.$t('common.netError'), icon: 'none' })
          }
        },
      })
    },
  },
}
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg; }
.list { padding: 12rpx 28rpx 0; }
.item { padding: 28rpx 30rpx 8rpx; margin-bottom: 22rpx; }
.item-top { display: flex; align-items: center; }
.name { font-size: 31rpx; font-weight: 800; }
.mobile { margin-left: 20rpx; font-size: 26rpx; color: $text-2; }
.tag { margin-left: 16rpx; padding: 2rpx 16rpx; border-radius: 999rpx; background: $primary-light; color: $primary-dark; font-size: 21rpx; font-weight: 700; }
.full { display: block; margin-top: 14rpx; font-size: 26rpx; color: $text-2; line-height: 1.6; }
.item-act { display: flex; align-items: center; justify-content: space-between; margin-top: 20rpx; padding: 18rpx 0 20rpx; border-top: 2rpx solid $border; }
.def { display: flex; align-items: center; }
.radio { width: 34rpx; height: 34rpx; border-radius: 50%; border: 3rpx solid $border; display: flex; align-items: center; justify-content: center; box-sizing: border-box; &.on { border-color: $primary; } }
.radio-in { width: 18rpx; height: 18rpx; border-radius: 50%; background: $primary; }
.def-t { margin-left: 12rpx; font-size: 24rpx; color: $text-2; }
.btns { display: flex; gap: 28rpx; }
.btn { font-size: 24rpx; color: $text-2; &.del { color: $text-3; } }
.bar { position: fixed; left: 0; right: 0; bottom: 0; padding: 18rpx 28rpx calc(18rpx + env(safe-area-inset-bottom)); background: #fff; box-shadow: 0 -8rpx 28rpx rgba(61, 43, 31, 0.07); }
</style>
