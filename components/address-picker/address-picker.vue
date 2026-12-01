<template>
  <view class="ap">
    <view class="ap-card" v-if="selected" @tap="choose">
      <view class="ap-main">
        <view class="ap-top">
          <text class="ap-name">{{ modelValue.linkMan }}</text>
          <text class="ap-mobile">{{ modelValue.mobile }}</text>
          <text class="ap-tag" v-if="modelValue.isDefault">{{ $t('addr.default') }}</text>
        </view>
        <text class="ap-full">{{ modelValue.full || modelValue.address }}</text>
      </view>
      <text class="ap-arrow">›</text>
    </view>
    <view class="ap-add" v-else @tap="choose">＋ {{ token ? $t('addr.addFirst') : $t('addr.loginTip') }}</view>
  </view>
</template>

<script>
import { listAddress } from '@/services/address.js'

export default {
  name: 'AddressPicker',
  props: { modelValue: { type: Object, default: null } },
  emits: ['update:modelValue'],
  computed: {
    selected() { return !!(this.modelValue && this.modelValue.id) },
  },
  mounted() { this.refresh() },
  beforeUnmount() { uni.$off('addressSelected', this.onSelected) },
  methods: {
    onSelected(a) {
      this.$emit('update:modelValue', a)
      uni.$off('addressSelected', this.onSelected)
    },
    // 进入页面 / 从地址管理返回后调用：已选地址被改动或删除时同步，未选时默认选中默认地址
    async refresh() {
      if (!this.token) return
      const list = await listAddress()
      const cur = this.modelValue && this.modelValue.id ? list.find(a => a.id === this.modelValue.id) : null
      if (cur) return this.$emit('update:modelValue', cur)
      const def = list.find(a => a.isDefault) || list[0] || null
      this.$emit('update:modelValue', def)
    },
    choose() {
      if (!this.token) return uni.navigateTo({ url: '/pages/login/index' })
      uni.$off('addressSelected', this.onSelected)
      uni.$on('addressSelected', this.onSelected)
      uni.navigateTo({ url: '/pages/address/list?select=1' })
    },
  },
}
</script>

<style lang="scss" scoped>
.ap { margin-top: 18rpx; }
.ap-card { display: flex; align-items: center; padding: 26rpx 28rpx; border-radius: 24rpx; background: $surface-2; border: 3rpx solid $border; }
.ap-main { flex: 1; min-width: 0; }
.ap-top { display: flex; align-items: center; }
.ap-name { font-size: 30rpx; font-weight: 800; }
.ap-mobile { margin-left: 18rpx; font-size: 26rpx; color: $text-2; }
.ap-tag { margin-left: 14rpx; padding: 2rpx 14rpx; border-radius: 999rpx; background: $primary-light; color: $primary-dark; font-size: 20rpx; font-weight: 700; }
.ap-full { display: block; margin-top: 10rpx; font-size: 25rpx; color: $text-2; line-height: 1.6; }
.ap-arrow { margin-left: 16rpx; font-size: 40rpx; color: $text-3; }
.ap-add { padding: 30rpx 0; text-align: center; border-radius: 24rpx; border: 3rpx dashed $primary; color: $primary-dark; font-size: 28rpx; font-weight: 700; background: $primary-light; }
</style>
