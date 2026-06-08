import request from "@/utils/request";

// 查询配置详情
export function getPayConfigInfo(userId) {
  return request({
    url: "/pc/payConfig/" + userId,
    method: "get",
  });
}

// 保存配置信息
export function savePayConfig(data) {
  return request({
    url: "/pc/payConfig/save",
    method: "post",
    data: data,
  });
}

// 查询订单列表
export function payOrderList(query) {
  return request({
    url: "/pc/payOrder/list",
    method: "get",
    params: query,
  });
}

export function getDashboardSummary() {
  return request({
    url: "/pc/getDashboardSummary",
    method: "get",
  });
}

export function getSalesTrend() {
  return request({
    url: "/pc/getSalesTrend",
    method: "get",
  });
}

export function getProductTypeDistribution() {
  return request({
    url: "/pc/getProductTypeDistribution",
    method: "get",
  });
}

//=============================================================下面的暂时不用

// 查询商品列表
export function listPcProduct(query) {
  return request({
    url: "/pc/product/list",
    method: "get",
    params: query,
  });
}

// 查询商品详细
export function getPcProduct(productId) {
  return request({
    url: "/pc/product/" + productId,
    method: "get",
  });
}

// 新增商品
export function addPcProduct(data) {
  return request({
    url: "/pc/product/add",
    method: "post",
    data: data,
  });
}

// 修改商品
export function updatePcProduct(data) {
  return request({
    url: "/pc/product/edit",
    method: "put",
    data: data,
  });
}

// 删除商品
export function delPcProduct(productId) {
  return request({
    url: "/pc/product/" + productId,
    method: "delete",
  });
}

// 查询
export function listPcOrder(query) {
  return request({
    url: "/pc/order/list",
    method: "get",
    params: query,
  });
}
