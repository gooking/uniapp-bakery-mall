import WXAPI from 'apifm-uniapp'
import store from '@/store'

// 收货地址管理（api工厂：用户收货地址 + 省市区行政区划）

const token = () => store.state.token

// 接口返回 → 页面使用的结构
function fromApi(a) {
  const region = [a.provinceStr, a.cityStr, a.areaStr].filter(Boolean).join('')
  return {
    id: a.id,
    linkMan: a.linkMan || '',
    mobile: a.mobile || '',
    provinceId: a.provinceId || '', cityId: a.cityId || '', districtId: a.districtId || '',
    provinceStr: a.provinceStr || '', cityStr: a.cityStr || '', areaStr: a.areaStr || '',
    region, // 省市区拼接
    address: a.address || '', // 详细地址
    full: region + (a.address || ''), // 完整地址（展示用）
    isDefault: !!a.isDefault,
  }
}

// 地址列表（默认地址排在最前）
export async function listAddress() {
  if (!token()) return []
  try {
    const res = await WXAPI.queryAddressV2({ token: token(), page: 1, pageSize: 50 })
    if (res.code === 0 && res.data && res.data.result) {
      return res.data.result.map(fromApi).sort((a, b) => Number(b.isDefault) - Number(a.isDefault))
    }
  } catch (e) { /* 忽略 */ }
  return []
}

// 默认地址（没有时返回 null）
export async function getDefaultAddress() {
  if (!token()) return null
  try {
    const res = await WXAPI.defaultAddress(token())
    if (res.code === 0 && res.data && res.data.info) return fromApi(res.data.info)
  } catch (e) { /* 忽略 */ }
  return null
}

export async function getAddress(id) {
  try {
    const res = await WXAPI.addressDetail(token(), id)
    if (res.code === 0 && res.data && res.data.info) return fromApi(res.data.info)
  } catch (e) { /* 忽略 */ }
  return null
}

// 新增 / 修改（form.id 有值为修改）。返回 { code, msg }
export async function saveAddress(form) {
  const data = {
    token: token(),
    linkMan: form.linkMan, mobile: form.mobile,
    provinceId: form.provinceId, cityId: form.cityId, districtId: form.districtId,
    address: form.address,
    isDefault: !!form.isDefault,
    code: '000000',
  }
  if (form.id) {
    data.id = form.id
    return WXAPI.updateAddress(data)
  }
  return WXAPI.addAddress(data)
}

// 设为默认（修改接口需带上完整字段）
export function setDefaultAddress(a) {
  return saveAddress({ ...a, isDefault: true })
}

export function removeAddress(id) {
  return WXAPI.deleteAddress(token(), id)
}

// ---------- 省市区 ----------
export async function getProvinces() {
  try {
    const res = await WXAPI.provinceV2()
    if (res.code === 0 && res.data) return res.data.map(r => ({ id: r.id, name: r.name }))
  } catch (e) { /* 忽略 */ }
  return []
}

// 下一级（省→市→区）
export async function getChildren(pid) {
  try {
    const res = await WXAPI.nextRegionV2(pid)
    if (res.code === 0 && res.data) return res.data.map(r => ({ id: r.id, name: r.name }))
  } catch (e) { /* 忽略 */ }
  return []
}
