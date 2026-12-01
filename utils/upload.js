import WXAPI from 'apifm-uniapp'
import config from '@/config.js'

const isRemote = p => /^https?:\/\//.test(p)

// ---------- H5 ----------
// H5 没有 uni.compressImage / 也无法让 uni.uploadFile 给 blob 地址带上文件后缀，
// 所以 H5 下用 canvas 压缩成 jpg，并以带 .jpg 文件名的 File 直接提交。
// #ifdef H5
function compressToFile(src, maxWidth = 1280, quality = 0.7) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, maxWidth / img.width)
      const w = Math.round(img.width * scale)
      const h = Math.round(img.height * scale)
      const cv = document.createElement('canvas')
      cv.width = w; cv.height = h
      const ctx = cv.getContext('2d')
      ctx.fillStyle = '#fff' // png 透明底转 jpg 时避免变黑
      ctx.fillRect(0, 0, w, h)
      ctx.drawImage(img, 0, 0, w, h)
      cv.toBlob(b => {
        if (!b) return reject(new Error('compress fail'))
        resolve(new File([b], 'img_' + Date.now() + '.jpg', { type: 'image/jpeg' }))
      }, 'image/jpeg', quality)
    }
    img.onerror = () => reject(new Error('image load fail'))
    img.src = src
  })
}

async function uploadH5(token, path) {
  const file = await compressToFile(path)
  const fd = new FormData()
  fd.append('token', token)
  fd.append('subDomain', config.subDomain)
  fd.append('upfile', file, file.name)
  const resp = await fetch('https://oss.apifm.com/upload2', { method: 'POST', body: fd })
  return resp.json()
}
// #endif

// ---------- 小程序 / App ----------
// #ifndef H5
function compressNative(src, quality = 70, width = 1280) {
  return new Promise(resolve => {
    uni.compressImage({
      src, quality, compressedWidth: width,
      success: r => resolve((r && r.tempFilePath) || src),
      fail: () => resolve(src),
    })
  })
}

async function uploadNative(token, path) {
  const tempFilePath = await compressNative(path)
  return WXAPI.uploadFileV3({ token, tempFilePath })
}
// #endif

// 压缩 + 上传到服务器，返回可访问的图片 URL；失败时抛错（不会回退为本地路径 / base64）
export async function uploadImage(token, path) {
  if (!path || isRemote(path)) return path
  let res
  // #ifdef H5
  res = await uploadH5(token, path)
  // #endif
  // #ifndef H5
  res = await uploadNative(token, path)
  // #endif
  if (!res || res.code !== 0 || !res.data || !res.data.url) throw new Error((res && res.msg) || 'upload fail')
  return res.data.url
}
