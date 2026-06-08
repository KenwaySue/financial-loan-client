// 假设路径为 src/api/pc/dashboard.js
// 这里的代码后续可以直接替换为 import request from '@/utils/request' 等真实请求逻辑

// 1. 获取顶部统计数据
export function getDashboardSummary() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 200,
        data: {
          totalAmount: 1258600.5, // 累计销售额
          totalOrders: 3560, // 累计订单量
          todayAmount: 23560.0, // 今日销售额
          successRate: 98.5, // 订单成功率(%)
        },
      });
    }, 500);
  });
}

// 2. 获取销售走势趋势数据 (7天/30天等)
export function getSalesTrend(params) {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 200,
        data: {
          dates: [
            "03-18",
            "03-19",
            "03-20",
            "03-21",
            "03-22",
            "03-23",
            "03-24",
          ],
          amounts: [15000, 23000, 18000, 28000, 35000, 42000, 23560], // 销售额
          quantities: [45, 68, 55, 82, 110, 135, 76], // 销售数量
        },
      });
    }, 600);
  });
}

// 3. 获取商品类型销售占比数据
export function getProductTypeDistribution() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 200,
        data: [
          { value: 1048, name: "数码3C" },
          { value: 735, name: "家用电器" },
          { value: 580, name: "日用百货" },
          { value: 300, name: "服装鞋包" },
          { value: 250, name: "其他" },
        ],
      });
    }, 700);
  });
}
