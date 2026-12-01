// 敏感词前端初筛（PRD 4.4.4：商家后台仍需人工复核；词库后续可迁移到 CMS 维护）
const WORDS = [
  '操', '妈的', '傻逼', '傻b', '他妈', '去死', '滚蛋', '贱人', '婊', '色情', '黄色', '赌博', '毒品', '枪支', '法轮', '习近平', '共产党',
  'fuck', 'shit', 'bitch', 'asshole', 'porn', 'sex',
]

// 返回命中的敏感词，没有则返回空字符串
export function findSensitive(text) {
  const s = String(text || '').toLowerCase().replace(/[\s·.,，。!！_\-]/g, '')
  if (!s) return ''
  for (const w of WORDS) {
    if (s.indexOf(w.toLowerCase()) >= 0) return w
  }
  return ''
}
