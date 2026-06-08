import request from "@/utils/request";

// 创建订单
export function createOrder(data) {
  return request({
    url: "/pc/common/create/order",
    method: "post",
    data: data,
  });
}

// 查询订单
export function getOrder(query) {
  return request({
    url: "/pc/common/get/order",
    method: "get",
    params: query,
  });
}
