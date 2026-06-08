import React, { useState, useEffect } from "react";
import {
  Card,
  Form,
  Input,
  Button,
  Spin,
  Typography,
  Tag,
  Pagination,
  Empty,
  Select,
  Divider,
  Row,
  Col,
} from "antd";
import {
  SearchOutlined,
  ReloadOutlined,
  ProfileOutlined,
  EnvironmentOutlined,
  ClockCircleOutlined,
  ShopOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import { useSelector } from "react-redux";

// 引入你的真实 API 接口 (请根据实际路径调整)
import { listPcOrder } from "@/api/pc";

import "./index.scss";

const { Title, Text } = Typography;

const Order = () => {
  const [form] = Form.useForm();
  const userInfo = useSelector((state) => state.user.userInfo);

  const [loading, setLoading] = useState(false);
  const [orderList, setOrderList] = useState([]);
  const [total, setTotal] = useState(0);

  const [queryParams, setQueryParams] = useState({
    pageNum: 1,
    pageSize: 10,
    userId: userInfo?.userId,
    orderNo: undefined,
    productName: undefined,
    receiverName: undefined,
    orderStatus: undefined,
  });

  useEffect(() => {
    fetchOrders(queryParams);
  }, [queryParams]);

  const fetchOrders = async (params) => {
    setLoading(true);
    try {
      const res = await listPcOrder(params);
      setOrderList(res.rows || res.data || []);
      setTotal(res.total || 0);
    } catch (error) {
      console.error("获取订单列表失败", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (values) => {
    setQueryParams({
      ...queryParams,
      pageNum: 1,
      orderNo: values.orderNo || undefined,
      productName: values.productName || undefined,
      receiverName: values.receiverName || undefined,
      orderStatus: values.orderStatus || undefined,
    });
  };

  const handleReset = () => {
    form.resetFields();
    setQueryParams({
      ...queryParams,
      pageNum: 1,
      orderNo: undefined,
      productName: undefined,
      receiverName: undefined,
      orderStatus: undefined,
    });
  };

  const handlePageChange = (page, pageSize) => {
    setQueryParams({
      ...queryParams,
      pageNum: page,
      pageSize: pageSize,
    });
  };

  const renderStatusTag = (status) => {
    switch (status) {
      case "成功":
        return (
          <Tag color="success" bordered={false}>
            交易成功
          </Tag>
        );
      case "处理中":
        return (
          <Tag color="processing" bordered={false}>
            处理中
          </Tag>
        );
      case "失败":
        return (
          <Tag color="error" bordered={false}>
            交易失败
          </Tag>
        );
      default:
        return (
          <Tag color="default" bordered={false}>
            {status || "未知状态"}
          </Tag>
        );
    }
  };

  return (
    <div className="order-page">
      <div className="page-header">
        <Title level={2} className="header-title">
          我的订单
        </Title>
        <Text type="secondary" className="header-subtitle">
          查看并管理您的历史交易记录
        </Text>
      </div>

      <div className="search-container">
        <Form
          form={form}
          layout="inline"
          onFinish={handleSearch}
          className="search-form"
        >
          <Form.Item name="orderNo" className="search-item">
            <Input
              placeholder="订单号精确查询"
              size="large"
              allowClear
              className="c-input"
            />
          </Form.Item>
          <Form.Item name="productName" className="search-item">
            <Input
              placeholder="商品名称"
              size="large"
              allowClear
              className="c-input"
            />
          </Form.Item>
          <Form.Item name="receiverName" className="search-item">
            <Input
              placeholder="收货人姓名"
              size="large"
              allowClear
              className="c-input"
            />
          </Form.Item>
          <Form.Item name="orderStatus" className="search-item">
            <Select
              placeholder="订单状态"
              size="large"
              allowClear
              className="c-input"
              options={[
                { value: "成功", label: "成功" },
                { value: "处理中", label: "处理中" },
                { value: "失败", label: "失败" },
              ]}
            />
          </Form.Item>
          <Form.Item className="search-action">
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              icon={<SearchOutlined />}
              className="search-btn"
            >
              搜索
            </Button>
            <Button
              size="large"
              onClick={handleReset}
              icon={<ReloadOutlined />}
              className="reset-btn"
            >
              重置
            </Button>
          </Form.Item>
        </Form>
      </div>

      {/* 修改点 1：在这里增加一个占满宽度的外层包裹容器 main-content-wrapper */}
      <div className="main-content-wrapper">
        <Spin spinning={loading} size="large">
          <div className="order-list-container">
            {orderList.length === 0 && !loading ? (
              <Card className="empty-card" bordered={false}>
                <Empty description="暂无符合条件的订单" />
              </Card>
            ) : (
              <Row gutter={[24, 24]}>
                {orderList.map((order) => (
                  <Col
                    xs={24}
                    sm={24}
                    md={12}
                    lg={12}
                    xl={12}
                    key={order.orderId || Math.random()}
                  >
                    <Card className="order-card" bordered={false} hoverable>
                      {/* Header */}
                      <div className="order-header">
                        <div className="header-left">
                          <Text className="order-no">
                            <ProfileOutlined /> 订单号：{order.orderNo}
                          </Text>
                          {order.createTime && (
                            <Text type="secondary" className="order-time">
                              <ClockCircleOutlined />{" "}
                              {dayjs(order.createTime).format(
                                "YYYY-MM-DD HH:mm:ss",
                              )}
                            </Text>
                          )}
                        </div>
                        <div className="header-right">
                          {renderStatusTag(order.orderStatus)}
                        </div>
                      </div>

                      <Divider style={{ margin: "12px 0" }} />

                      {/* Body */}
                      <div className="order-body">
                        <div className="product-info-wrap">
                          <div className="product-icon">
                            <ShopOutlined />
                          </div>
                          <div className="product-details">
                            <Title
                              level={5}
                              className="product-name"
                              ellipsis={{ rows: 1, tooltip: order.productName }}
                            >
                              {order.productName || "未知商品"}
                            </Title>
                            <Text type="secondary">
                              商品编号：{order.productId}
                            </Text>
                          </div>
                        </div>
                        <div className="price-info">
                          <Text className="unit-price">
                            ¥{order.unitPrice?.toFixed(2)}
                          </Text>
                          <Text type="secondary">x {order.quantity}</Text>
                        </div>
                      </div>

                      <Divider style={{ margin: "12px 0" }} />

                      {/* Footer */}
                      <div className="order-footer">
                        <div className="receiver-info">
                          <EnvironmentOutlined className="env-icon" />
                          <div className="r-text">
                            <div style={{ wordBreak: "break-all" }}>
                              <Text strong>{order.receiverName}</Text>
                              <Text type="secondary" style={{ marginLeft: 8 }}>
                                {order.receiverPhone}
                              </Text>
                            </div>
                            <div
                              className="r-address"
                              title={order.receiverAddress}
                            >
                              {order.receiverAddress}
                            </div>
                          </div>
                        </div>

                        <div className="settlement-info">
                          {order.discountAmount > 0 && (
                            <Text type="secondary" className="discount-text">
                              已优惠: ¥{order.discountAmount?.toFixed(2)}
                            </Text>
                          )}
                          <div className="total-pay">
                            实付款：
                            <span className="pay-amount">
                              ¥{order.payAmount?.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </Card>
                  </Col>
                ))}
              </Row>
            )}
          </div>

          {total > 0 && (
            <div className="pagination-wrapper">
              <Pagination
                current={queryParams.pageNum}
                pageSize={queryParams.pageSize}
                total={total}
                onChange={handlePageChange}
                showSizeChanger
                showTotal={(total) => `共 ${total} 条订单记录`}
              />
            </div>
          )}
        </Spin>
      </div>
    </div>
  );
};

export default Order;
