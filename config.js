// 商家配置（PRD 8.6：商家差异只走配置，不分叉代码）
const config = {
  subDomain: '190',
  merchantId: 190,

  // 以下参数均读取后台「系统参数」（App 启动时批量拉取）：
  //   mallName       商城名称
  //   slogan         口号
  //   servicePhone   客服电话
  //   serviceLink    客服链接（H5/TG 使用）
  //   customGoodsId  定制蛋糕对应的商品 ID，商品标价即定金（所有款式定金相同）
  //   leadTimeHours  定制蛋糕最小提前预订小时数
  //   slots          取货时段，逗号分隔，如 10:00-12:00,14:00-16:00,16:00-18:00
  //   dailyCutoff    每日截单时间，如 16:00（该时间之后，次日单截止）
  sysconfigkeys: 'mallName,slogan,servicePhone,serviceLink,customGoodsId,leadTimeHours,slots,dailyCutoff',

  // —— 演示模式 ——
  // true：当后台没有商品/门店数据时，自动使用内置演示数据，下单走本地模拟订单，便于前端独立演示与测试。
  // 未配置 customGoodsId 时，定制订单走本地模拟。
  demoMode: true,

  // —— 暂不使用（第一版：不校验库存，全场包邮），先保留 ——
  // slotLimit: 8, // 每个时段定制单上限（产能日历）
  // deliveryFee: 15, // 同城配送费
  // freeDeliveryOver: 200, // 满额免配送费
}

export default config
