<template>
  <view class="page">
    <nav-bar :title="id ? $t('addr.editTitle') : $t('addr.addTitle')" />
    <view class="card cc-card">
      <view class="row">
        <text class="k">{{ $t('addr.name') }}</text>
        <input class="input" v-model="form.linkMan" maxlength="20" :placeholder="$t('addr.name')" placeholder-class="ph" />
      </view>
      <view class="row">
        <text class="k">{{ $t('addr.mobile') }}</text>
        <input class="input" type="number" v-model="form.mobile" maxlength="11" :placeholder="$t('addr.mobile')" placeholder-class="ph" />
      </view>
      <view class="row">
        <text class="k">{{ $t('addr.region') }}</text>
        <picker class="grow" mode="multiSelector" :range="range" range-key="name" :value="idx" @change="onRegionChange" @columnchange="onColumn">
          <view class="input pick" :class="{ empty: !regionText }">{{ regionText || $t('addr.regionPh') }}</view>
        </picker>
      </view>
      <view class="row">
        <text class="k">{{ $t('addr.detail') }}</text>
        <input class="input" v-model="form.address" maxlength="60" :placeholder="$t('addr.detailPh')" placeholder-class="ph" />
      </view>
      <view class="row">
        <text class="k">{{ $t('addr.setDefault') }}</text>
        <switch :checked="form.isDefault" color="#E8843C" style="transform: scale(0.8)" @change="onDefault" />
      </view>
    </view>
    <view style="height: 200rpx"></view>
    <view class="bar">
      <view class="cc-btn ghost del" v-if="id" @tap="remove">{{ $t('addr.delete') }}</view>
      <view class="cc-btn save" :class="{ disabled: saving }" @tap="save">{{ $t('addr.save') }}</view>
    </view>
  </view>
</template>

<script>
import { getAddress, saveAddress, removeAddress, getProvinces, getChildren } from '@/services/address.js'

export default {
  data() {
    return {
      id: '',
      saving: false,
      form: { linkMan: '', mobile: '', provinceId: '', cityId: '', districtId: '', address: '', isDefault: false },
      regionText: '',
      // 三列：省 / 市 / 区
      range: [[], [], []],
      idx: [0, 0, 0],
    }
  },
  async onLoad(opt) {
    this.id = (opt && opt.id) || ''
    if (!this.id) return this.initRegion()
    const a = await getAddress(this.id)
    if (!a) {
      uni.showToast({ title: this.$t('common.notFound'), icon: 'none' })
      return setTimeout(() => uni.navigateBack(), 800)
    }
    this.form = {
      linkMan: a.linkMan, mobile: a.mobile, provinceId: a.provinceId, cityId: a.cityId, districtId: a.districtId,
      address: a.address, isDefault: a.isDefault,
    }
    this.regionText = a.region
    await this.initRegion(a)
  },
  methods: {
    onDefault(e) { this.form.isDefault = e.detail.value },
    // 加载省市区三列；传入已有地址时定位到对应项
    async initRegion(a) {
      const provinces = await getProvinces()
      const pi = a ? Math.max(0, provinces.findIndex(r => r.id === a.provinceId)) : 0
      const cities = provinces.length ? await getChildren(provinces[pi].id) : []
      const ci = a ? Math.max(0, cities.findIndex(r => r.id === a.cityId)) : 0
      const districts = cities.length ? await getChildren(cities[ci].id) : []
      const di = a ? Math.max(0, districts.findIndex(r => r.id === a.districtId)) : 0
      this.range = [provinces, cities, districts]
      this.idx = [pi, ci, di]
    },
    // 滚动某一列时，联动刷新后面的列
    async onColumn(e) {
      const { column, value } = e.detail
      const idx = [...this.idx]
      idx[column] = value
      const range = [...this.range]
      if (column === 0) {
        range[1] = await getChildren(range[0][value].id)
        range[2] = range[1].length ? await getChildren(range[1][0].id) : []
        idx[1] = 0; idx[2] = 0
      } else if (column === 1) {
        range[2] = await getChildren(range[1][value].id)
        idx[2] = 0
      }
      this.range = range
      this.idx = idx
    },
    onRegionChange(e) {
      const v = e.detail.value
      const p = this.range[0][v[0]]
      const c = this.range[1][v[1]]
      const d = this.range[2][v[2]]
      if (!p || !c) return
      this.form.provinceId = p.id
      this.form.cityId = c.id
      this.form.districtId = d ? d.id : ''
      this.regionText = [p.name, c.name, d && d.name].filter(Boolean).join(' ')
      this.idx = v
    },
    async save() {
      if (this.saving) return
      const f = this.form
      if (!f.linkMan.trim()) return this.tip('addr.errName')
      if (!/^1\d{10}$/.test(f.mobile) && !/^\d{6,}$/.test(f.mobile)) return this.tip('addr.errMobile')
      if (!f.provinceId || !f.cityId) return this.tip('addr.regionPh')
      if (!f.address.trim()) return this.tip('addr.errDetail')
      this.saving = true
      uni.showLoading({ title: '', mask: true })
      try {
        const res = await saveAddress({ ...f, id: this.id, linkMan: f.linkMan.trim(), address: f.address.trim() })
        uni.hideLoading()
        this.saving = false
        if (res.code !== 0) return uni.showToast({ title: res.msg || this.$t('common.fail'), icon: 'none' })
        uni.showToast({ title: this.$t('birthday.saved'), icon: 'success' })
        setTimeout(() => uni.navigateBack(), 600)
      } catch (e) {
        uni.hideLoading()
        this.saving = false
        uni.showToast({ title: this.$t('common.netError'), icon: 'none' })
      }
    },
    remove() {
      uni.showModal({
        content: this.$t('addr.delConfirm'), confirmColor: '#E8843C',
        success: async r => {
          if (!r.confirm) return
          try {
            const res = await removeAddress(this.id)
            if (res.code !== 0) return uni.showToast({ title: res.msg || this.$t('common.fail'), icon: 'none' })
            uni.navigateBack()
          } catch (e) {
            uni.showToast({ title: this.$t('common.netError'), icon: 'none' })
          }
        },
      })
    },
    tip(key) { uni.showToast({ title: this.$t(key), icon: 'none' }) },
  },
}
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg; }
.card { margin: 12rpx 28rpx 0; padding: 8rpx 30rpx; }
.row { display: flex; align-items: center; min-height: 104rpx; border-bottom: 2rpx solid $border; &:last-child { border-bottom: none; } }
.k { width: 170rpx; flex-shrink: 0; font-size: 28rpx; color: $text-2; }
.grow { flex: 1; min-width: 0; }
.input { flex: 1; text-align: right; font-size: 27rpx; margin-left: 24rpx; }
.pick { height: 104rpx; line-height: 104rpx; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; &.empty { color: $text-3; } }
.ph { color: $text-3; }
.bar { position: fixed; left: 0; right: 0; bottom: 0; display: flex; gap: 20rpx; padding: 18rpx 28rpx calc(18rpx + env(safe-area-inset-bottom)); background: #fff; box-shadow: 0 -8rpx 28rpx rgba(61, 43, 31, 0.07); }
.bar .cc-btn { flex: 1; }
.bar .del { flex: 0 0 220rpx; }
</style>
