import WXAPI from 'apifm-uniapp'
import store from '@/store'

// 生日档案：存放在 api工厂「Json 数据」里，type = birthday，content = { name, relation, date }
// 接口：jsonListV3（列表）、jsonSetV2（添加/修改）、jsonDeleteV2（删除）

const TYPE = 'birthday'
const token = () => store.state.token

function parseContent(c) {
  if (!c) return {}
  if (typeof c === 'object') return c
  try { return JSON.parse(c) } catch (e) { return {} }
}

// 我的生日档案
export async function listBirthdays() {
  if (!token()) return []
  try {
    const res = await WXAPI.jsonListV3({ token: token(), type: TYPE, page: 1, pageSize: 50 })
    if (res.code === 0 && res.data && res.data.result) {
      return res.data.result.map(r => {
        const c = parseContent(r.content)
        return { id: r.id, name: c.name || '', relation: c.relation || 'friend', date: c.date || '' }
      }).filter(b => b.date)
    }
  } catch (e) { /* 忽略 */ }
  return []
}

// 添加（不带 id）/ 修改（带 id）。返回接口原始结果，data 为记录 ID
export function saveBirthday({ id, name, relation, date }) {
  const data = { token: token(), type: TYPE, content: JSON.stringify({ name, relation, date }) }
  if (id) data.id = id
  return WXAPI.jsonSetV2(data)
}

export function removeBirthday(id) {
  return WXAPI.jsonDeleteV2({ token: token(), id })
}
