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
import { payOrderList } from "@/api/pc";

import "./index.scss";

const { Title, Text } = Typography;

const PayOrder = () => {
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
    if (queryParams.userId) fetchOrders(queryParams);
  }, [queryParams]);

  const fetchOrders = async (params) => {
    setLoading(true);
    try {
      const res = await payOrderList(params);
      if (res && res.code === 200) {
        setOrderList(res.rows || res.data || []);
        setTotal(res.total || 0);
      }
    } catch (error) {
      console.error("Ошибка загрузки списка заказов", error);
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
    setQueryParams({ ...queryParams, pageNum: page, pageSize: pageSize });
  };

  const renderStatusTag = (status) => {
    switch (status) {
      case "成功":
        return (
          <Tag color="success" bordered={false}>
            Успешно
          </Tag>
        );
      case "处理中":
        return (
          <Tag color="processing" bordered={false}>
            В обработке
          </Tag>
        );
      case "失败":
        return (
          <Tag color="error" bordered={false}>
            Ошибка
          </Tag>
        );
      default:
        return (
          <Tag color="default" bordered={false}>
            {status || "Неизвестно"}
          </Tag>
        );
    }
  };

  return (
    <div className="order-page">
      <div className="page-header">
        <Title level={2} className="header-title">
          Список заказов
        </Title>
        <Text type="secondary" className="header-subtitle">
          Просмотр и управление историей ваших транзакций и платежей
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
              placeholder="Точный номер заказа"
              size="large"
              allowClear
              className="c-input"
            />
          </Form.Item>
          <Form.Item name="productName" className="search-item">
            <Input
              placeholder="Название товара"
              size="large"
              allowClear
              className="c-input"
            />
          </Form.Item>
          <Form.Item name="receiverName" className="search-item">
            <Input
              placeholder="Имя получателя"
              size="large"
              allowClear
              className="c-input"
            />
          </Form.Item>
          <Form.Item name="orderStatus" className="search-item">
            <Select
              placeholder="Статус заказа"
              size="large"
              allowClear
              className="c-input"
              options={[
                { value: "成功", label: "Успешно" },
                { value: "处理中", label: "В обработке" },
                { value: "失败", label: "Ошибка" },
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
              Поиск
            </Button>
            <Button
              size="large"
              onClick={handleReset}
              icon={<ReloadOutlined />}
              className="reset-btn"
            >
              Сброс
            </Button>
          </Form.Item>
        </Form>
      </div>

      <div className="main-content-wrapper">
        <Spin spinning={loading} size="large">
          <div className="order-list-container">
            {orderList.length === 0 && !loading ? (
              <Card className="empty-card" bordered={false}>
                <Empty description="Заказы не найдены" />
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
                      <div className="order-header">
                        <div className="header-left">
                          <Text className="order-no">
                            <ProfileOutlined /> Заказ: {order.orderNo}
                          </Text>
                          <Text type="secondary" className="order-time">
                            <ClockCircleOutlined />{" "}
                            {order.payTime
                              ? `Оплачено: ${dayjs(order.payTime).format("YYYY-MM-DD")}`
                              : `Создан: ${dayjs(order.createTime).format("YYYY-MM-DD HH:mm:ss")}`}
                          </Text>
                        </div>
                        <div className="header-right">
                          {renderStatusTag(order.orderStatus)}
                        </div>
                      </div>

                      <Divider style={{ margin: "12px 0" }} />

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
                              {order.productName || "Неизвестный товар"}
                            </Title>
                            <Text type="secondary">
                              Тип:{" "}
                              {order.productType || "Категория по умолчанию"}
                            </Text>
                          </div>
                        </div>
                        <div className="price-info">
                          <Text className="unit-price">
                            Всего {order.quantity || 1} шт.
                          </Text>
                        </div>
                      </div>

                      <Divider style={{ margin: "12px 0" }} />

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
                          <div className="total-pay">
                            Сумма (¥):{" "}
                            <span className="pay-amount">
                              {order.payAmount
                                ? order.payAmount.toFixed(2)
                                : "0.00"}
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
                showTotal={(total) => `Всего записей: ${total}`}
              />
            </div>
          )}
        </Spin>
      </div>
    </div>
  );
};

export default PayOrder;
