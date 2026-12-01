// 内置演示数据 + 定制器选项字典
// 说明：定制器的选项在正式环境应由商品 extJson 提供（PRD 4.3.2），此处为默认模板，商家无配置时兜底使用。
// 所有名称均为 { 'zh-CN', 'zh-TW', en } 三语对象，用 pick() 读取。

// 演示模式下定制蛋糕的定金（真实环境读取后台定制商品标价）
export const DEMO_DEPOSIT = 50
// 演示模式下定制蛋糕 6 寸的基础价（真实环境读取后台定制商品标价）
export const DEMO_BASE_PRICE = 168

const P = n => `/static/images/cake/${n}.svg`
const L = (zh, tw, en) => ({ 'zh-CN': zh, 'zh-TW': tw, en })

// ---------- 分类 ----------
export const CATEGORIES = [
  { id: 'birthday', name: L('生日蛋糕', '生日蛋糕', 'Birthday') },
  { id: 'custom', name: L('定制蛋糕', '客製蛋糕', 'Custom') },
  { id: 'tea', name: L('下午茶', '下午茶', 'Tea Time') },
  { id: 'addon', name: L('配件周边', '配件周邊', 'Add-ons') },
]

// ---------- 商品 ----------
// cakeType: standard 标品 / custom 可定制 / addon 配件
const G = (id, cat, pic, zh, tw, en, dzh, dtw, den, price, orig, sales, extra = {}) => ({
  id: 'demo-' + id,
  demo: true,
  category: cat,
  pic: P(pic),
  pics: [P(pic), P(pic)],
  name: L(zh, tw, en),
  desc: L(dzh, dtw, den),
  price,
  originalPrice: orig,
  sales,
  cakeType: cat === 'addon' ? 'addon' : cat === 'custom' ? 'custom' : 'standard',
  leadTimeHours: cat === 'custom' ? 48 : cat === 'birthday' ? 24 : 0,
  tags: [],
  ...extra,
})

export const GOODS = [
  G(1, 'birthday', 'strawberry', '草莓奶油蛋糕', '草莓鮮奶油蛋糕', 'Strawberry Cream Cake', '当季红颜草莓 · 北海道奶油 · 轻盈戚风', '當季紅顏草莓 · 北海道鮮奶油 · 輕盈戚風', 'Seasonal strawberries, Hokkaido cream, airy chiffon', 168, 198, 1286, { hot: true, tags: ['hot'] }),
  G(2, 'birthday', 'chocolate', '黑森林巧克力', '黑森林巧克力', 'Black Forest', '72% 可可 · 酒渍樱桃 · 浓郁醇厚', '72% 可可 · 酒漬櫻桃 · 濃郁醇厚', '72% cocoa, kirsch cherries, rich and deep', 188, 0, 962, { tags: ['hot'] }),
  G(3, 'birthday', 'matcha', '抹茶红豆千层', '抹茶紅豆千層', 'Matcha Red Bean Mille-feuille', '宇治抹茶 · 蜜渍红豆 · 28 层手工薄饼', '宇治抹茶 · 蜜漬紅豆 · 28 層手工薄餅', 'Uji matcha, sweet red beans, 28 hand-made layers', 178, 0, 731, { tags: ['new'] }),
  G(4, 'birthday', 'mango', '芒果慕斯', '芒果慕斯', 'Mango Mousse', '台农芒果 · 酸甜丝滑 · 夏日限定', '台農芒果 · 酸甜絲滑 · 夏日限定', 'Taiwanese mango, silky and tangy, summer special', 198, 228, 654, { tags: ['new'] }),
  G(5, 'birthday', 'blueberry', '蓝莓酸奶蛋糕', '藍莓優格蛋糕', 'Blueberry Yogurt Cake', '新鲜蓝莓 · 希腊酸奶 · 清爽不腻', '新鮮藍莓 · 希臘優格 · 清爽不膩', 'Fresh blueberries, Greek yogurt, light and fresh', 188, 0, 508),
  G(6, 'birthday', 'velvet', '红丝绒', '紅絲絨', 'Red Velvet', '经典红丝绒 · 奶油奶酪霜 · 微酸回甘', '經典紅絲絨 · 奶油乳酪霜 · 微酸回甘', 'Classic red velvet with cream cheese frosting', 208, 0, 477),
  G(7, 'custom', 'wedding', '纯白婚礼双层', '純白婚禮雙層', 'White Wedding Tier', '双层造型 · 手工鲜花 · 婚礼纪念首选', '雙層造型 · 手工鮮花 · 婚禮紀念首選', 'Two tiers, hand-made flowers, made for weddings', 598, 0, 168, { tags: ['custom'] }),
  G(8, 'custom', 'kids', '儿童卡通造型', '兒童卡通造型', 'Kids Cartoon Cake', '可爱造型 · 安全色素 · 小朋友的生日派对', '可愛造型 · 安全色素 · 小朋友的生日派對', 'Cute shapes, safe colors, perfect for kids parties', 268, 0, 392, { tags: ['custom', 'hot'] }),
  G(9, 'tea', 'cheese', '焦糖海盐芝士', '焦糖海鹽起司', 'Salted Caramel Cheesecake', '重乳酪 · 焦糖海盐 · 冷藏更好吃', '重乳酪 · 焦糖海鹽 · 冷藏更好吃', 'Dense cheesecake with salted caramel, best chilled', 158, 0, 845),
  G(10, 'custom', 'naked', '水果裸蛋糕', '水果裸蛋糕', 'Fruit Naked Cake', '无糖霜外层 · 时令鲜果 · 颜值担当', '無糖霜外層 · 時令鮮果 · 顏值擔當', 'Frosting-free sides topped with seasonal fruit', 228, 0, 421, { tags: ['custom'] }),
  G(11, 'tea', 'strawberry', '草莓千层切块', '草莓千層切塊', 'Strawberry Slice', '单人份 · 午后治愈 · 当天现做', '單人份 · 午後療癒 · 當天現做', 'Single serve, made fresh daily', 38, 0, 2310, { cakeType: 'standard', leadTimeHours: 0 }),
  G(12, 'tea', 'mango', '双人下午茶套餐', '雙人下午茶套餐', 'Afternoon Tea for Two', '2 份切块 + 2 杯饮品 + 小点', '2 份切塊 + 2 杯飲品 + 小點', 'Two slices, two drinks and petit fours', 128, 158, 689, { cakeType: 'standard', leadTimeHours: 0 }),
  G(13, 'addon', 'cheese', '数字蜡烛', '數字蠟燭', 'Number Candle', '0-9 任选，生日必备', '0-9 任選，生日必備', 'Choose any digit 0-9', 12, 0, 3120, { cakeType: 'addon', leadTimeHours: 0 }),
  G(14, 'addon', 'wedding', '精致餐具套装', '精緻餐具套裝', 'Cutlery Set', '刀叉盘 × 8 套', '刀叉盤 × 8 套', 'Knife, forks and plates × 8', 8, 0, 2874, { cakeType: 'addon', leadTimeHours: 0 }),
]

// ---------- 场景标签（筛选）----------
export const SCENES = [
  { key: 'birthday', name: L('生日', '生日', 'Birthday') },
  { key: 'kids', name: L('儿童', '兒童', 'Kids') },
  { key: 'longevity', name: L('祝寿', '祝壽', 'Longevity') },
  { key: 'wedding', name: L('婚礼', '婚禮', 'Wedding') },
  { key: 'anniversary', name: L('纪念日', '紀念日', 'Anniversary') },
  { key: 'business', name: L('商务', '商務', 'Business') },
]
// 演示商品所属场景（真实商品用后台商品标签 tagsLike 匹配场景名称）
export const SCENE_OF = {
  'demo-1': ['birthday', 'anniversary'], 'demo-2': ['birthday', 'business'], 'demo-3': ['birthday', 'longevity'], 'demo-4': ['birthday', 'kids'],
  'demo-5': ['birthday', 'anniversary'], 'demo-6': ['birthday', 'anniversary', 'wedding'], 'demo-7': ['wedding', 'anniversary'], 'demo-8': ['kids', 'birthday'],
  'demo-9': ['business'], 'demo-10': ['birthday', 'wedding'], 'demo-11': ['business'], 'demo-12': ['business', 'anniversary'],
}

// ---------- 定制器选项字典 ----------
// 款式（Step 1）
export const STYLES = [
  { key: 'ins', pic: P('blueberry'), name: L('简约 ins 风', '簡約 ins 風', 'Minimal Ins'), base: 188, scene: 'birthday' },
  { key: 'kids', pic: P('kids'), name: L('卡通儿童', '卡通兒童', 'Cartoon Kids'), base: 238, scene: 'kids' },
  { key: 'retro', pic: P('strawberry'), name: L('复古裱花', '復古擠花', 'Retro Piping'), base: 218, scene: 'birthday' },
  { key: 'fondant', pic: P('wedding'), name: L('翻糖造型', '翻糖造型', 'Fondant Art'), base: 368, scene: 'wedding' },
  { key: 'fruit', pic: P('naked'), name: L('水果裸蛋糕', '水果裸蛋糕', 'Fruit Naked'), base: 208, scene: 'birthday' },
  { key: 'choco', pic: P('chocolate'), name: L('巧克力淋面', '巧克力淋面', 'Chocolate Drip'), base: 228, scene: 'birthday' },
]

// 尺寸（以 6 寸为基准价）
export const SIZES = [
  { key: '4', inch: 4, cm: 12, serve: '1-2', factor: 0.62 },
  { key: '6', inch: 6, cm: 15, serve: '2-4', factor: 1, maxLen: 8 },
  { key: '8', inch: 8, cm: 20, serve: '5-8', factor: 1.55, maxLen: 12 },
  { key: '10', inch: 10, cm: 25, serve: '8-12', factor: 2.1, maxLen: 16 },
  { key: '12', inch: 12, cm: 30, serve: '12-18', factor: 2.8, maxLen: 20 },
  { key: '14', inch: 14, cm: 35, serve: '18-25', factor: 3.6, maxLen: 24 },
]
SIZES[0].maxLen = 6

export const BASES = [
  { key: 'chiffon', name: L('原味戚风', '原味戚風', 'Vanilla Chiffon'), delta: 0 },
  { key: 'choco', name: L('巧克力', '巧克力', 'Chocolate'), delta: 0 },
  { key: 'matcha', name: L('抹茶', '抹茶', 'Matcha'), delta: 6 },
  { key: 'velvet', name: L('红丝绒', '紅絲絨', 'Red Velvet'), delta: 10 },
  { key: 'earlgrey', name: L('伯爵茶', '伯爵茶', 'Earl Grey'), delta: 8 },
]
export const FILLINGS = [
  { key: 'strawberry', name: L('草莓', '草莓', 'Strawberry'), delta: 0 },
  { key: 'mango', name: L('芒果', '芒果', 'Mango'), delta: 0 },
  { key: 'oreo', name: L('奥利奥', '奧利奧', 'Oreo'), delta: 0 },
  { key: 'taro', name: L('芋泥', '芋泥', 'Taro'), delta: 8 },
  { key: 'durian', name: L('榴莲', '榴槤', 'Durian'), delta: 30 },
]
export const CREAMS = [
  { key: 'animal', name: L('动物奶油', '動物性鮮奶油', 'Whipped Cream'), delta: 0 },
  { key: 'mixed', name: L('混合奶油', '混合鮮奶油', 'Mixed Cream'), delta: -10 },
]
export const SUGARS = [
  { key: 'normal', name: L('正常', '正常', 'Regular'), delta: 0 },
  { key: 'less', name: L('少糖', '少糖', 'Less Sugar'), delta: 0 },
  { key: 'zero', name: L('代糖', '代糖', 'Sugar-free'), delta: 20 },
]
export const SURFACES = [
  { key: 'smooth', name: L('光面', '光面', 'Smooth') },
  { key: 'texture', name: L('纹理', '紋理', 'Textured') },
  { key: 'naked', name: L('裸蛋糕', '裸蛋糕', 'Naked') },
]
// 奶油主色（同时作为顶面预览底色）
export const CREAM_COLORS = [
  { key: 'white', hex: '#FFF8EE', name: L('奶白', '奶白', 'Ivory') },
  { key: 'pink', hex: '#F8C8D4', name: L('草莓粉', '草莓粉', 'Strawberry Pink') },
  { key: 'matcha', hex: '#CFE3B8', name: L('抹茶绿', '抹茶綠', 'Matcha') },
  { key: 'blue', hex: '#C6DDF2', name: L('天空蓝', '天空藍', 'Sky Blue') },
  { key: 'choco', hex: '#8A5A42', name: L('可可棕', '可可棕', 'Cocoa') },
  { key: 'yellow', hex: '#FBE5A0', name: L('柠檬黄', '檸檬黃', 'Lemon') },
]
export const DECOS = [
  { key: 'flower', name: L('鲜花装饰', '鮮花裝飾', 'Fresh Flowers'), delta: 38 },
  { key: 'choco-plate', name: L('巧克力牌', '巧克力牌', 'Chocolate Plaque'), delta: 12 },
  { key: 'figure', name: L('卡通摆件', '卡通擺件', 'Cartoon Figure'), delta: 25 },
  { key: 'macaron', name: L('马卡龙点缀', '馬卡龍點綴', 'Macarons'), delta: 30 },
  { key: 'fruit', name: L('时令鲜果', '時令鮮果', 'Seasonal Fruit'), delta: 28 },
]
export const CANDLES = [
  { key: 'none', name: L('不需要', '不需要', 'None'), delta: 0 },
  { key: 'digit', name: L('数字蜡烛', '數字蠟燭', 'Number Candle'), delta: 12 },
  { key: 'normal', name: L('普通蜡烛一包', '普通蠟燭一包', 'Candle Pack'), delta: 5 },
  { key: 'spark', name: L('烟花蜡烛', '煙火蠟燭', 'Sparkler'), delta: 15 },
]
export const CARDS = [
  { key: 'bd', name: L('生日贺卡', '生日賀卡', 'Birthday Card'), delta: 0, text: L('生日快乐', '生日快樂', 'Happy Birthday') },
  { key: 'love', name: L('爱心贺卡', '愛心賀卡', 'Love Card'), delta: 0, text: L('我爱你', '我愛你', 'I love you') },
  { key: 'thanks', name: L('感谢卡', '感謝卡', 'Thank-you Card'), delta: 0, text: L('谢谢你', '謝謝你', 'Thank you') },
]

// 写字
export const FONTS = [
  { key: 'hand', name: L('手写风', '手寫風', 'Handwriting'), css: "'Segoe Script','Brush Script MT','STKaiti','KaiTi',cursive", style: 'italic', weight: 400, lang: 'all' },
  { key: 'round', name: L('圆体', '圓體', 'Rounded'), css: "'Yuanti SC','Arial Rounded MT Bold','PingFang SC',sans-serif", style: 'normal', weight: 700, lang: 'all' },
  { key: 'kai', name: L('楷体', '楷體', 'Kai'), css: "'Kaiti SC','STKaiti','KaiTi',serif", style: 'normal', weight: 400, lang: 'zh' },
  { key: 'serif', name: L('衬线', '襯線', 'Serif'), css: "'Playfair Display','Times New Roman','Songti SC',serif", style: 'italic', weight: 600, lang: 'all' },
  { key: 'cartoon', name: L('卡通体', '卡通體', 'Cartoon'), css: "'Comic Sans MS','Chalkboard SE','Hannotate SC',sans-serif", style: 'normal', weight: 800, lang: 'all' },
]
export const TEXT_COLORS = [
  { key: 'cocoa', hex: '#6B4130', name: L('巧克力棕', '巧克力棕', 'Cocoa Brown') },
  { key: 'pink', hex: '#E96D8E', name: L('草莓粉', '草莓粉', 'Strawberry') },
  { key: 'matcha', hex: '#6FA86B', name: L('抹茶绿', '抹茶綠', 'Matcha') },
  { key: 'sky', hex: '#5B9BD5', name: L('天空蓝', '天空藍', 'Sky') },
  { key: 'red', hex: '#D9333F', name: L('正红', '正紅', 'Red') },
  { key: 'gold', hex: '#D9A520', name: L('金黄', '金黃', 'Gold') },
  { key: 'white', hex: '#FFFFFF', name: L('纯白', '純白', 'White') },
  { key: 'purple', hex: '#8E6BBF', name: L('葡萄紫', '葡萄紫', 'Grape') },
]
export const POSITIONS = [
  { key: 'top-center', name: L('顶面居中', '頂面居中', 'Top Center') },
  { key: 'top-up', name: L('顶面偏上', '頂面偏上', 'Top Upper') },
  { key: 'side', name: L('侧面围边', '側面圍邊', 'Side Border') },
]
export const WRITING_PRESETS = [
  L('生日快乐', '生日快樂', 'Happy Birthday'),
  L('暴富暴瘦', '暴富暴瘦', 'Make a Wish'),
  L('永远18岁', '永遠18歲', 'Forever 18'),
  L('我爱你', '我愛你', 'I Love You'),
]

// ---------- 评价 / 作品相册 ----------
export const REVIEWS = [
  { id: 1, name: 'Lily', stars: 5, text: L('字写得特别好看，和预览一模一样，朋友都夸！', '字寫得特別好看，和預覽一模一樣，朋友都誇！', 'The lettering matched the preview perfectly!'), tag: L('字写得好看', '字寫得好看', 'Lovely lettering'), pic: P('strawberry') },
  { id: 2, name: 'Kevin', stars: 5, text: L('准时送达，奶油不腻，孩子很喜欢。', '準時送達，鮮奶油不膩，孩子很喜歡。', 'On time, not too sweet. My kid loved it.'), tag: L('准时', '準時', 'On time'), pic: P('kids') },
  { id: 3, name: 'Mia', stars: 5, text: L('婚礼纪念日订的，还原度很高。', '婚禮紀念日訂的，還原度很高。', 'Ordered for our anniversary. Beautiful.'), tag: L('还原度高', '還原度高', 'True to design'), pic: P('wedding') },
]
export const GALLERY = ['strawberry', 'chocolate', 'matcha', 'mango', 'blueberry', 'velvet', 'wedding', 'kids', 'cheese', 'naked'].map((n, i) => ({ id: i + 1, pic: P(n), style: STYLES[i % STYLES.length].key }))

// 取多语言值
export function pick(obj, lang) {
  if (!obj) return ''
  if (typeof obj === 'string') return obj
  return obj[lang] || obj['zh-CN'] || obj.en || ''
}
