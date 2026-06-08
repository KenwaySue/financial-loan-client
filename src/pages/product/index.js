import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  Button,
  Spin,
  Row,
  Col,
  Typography,
  Modal,
  InputNumber,
  message,
  Tag,
  QRCode,
  Divider,
  Form,
  Input,
} from "antd";
import {
  EditOutlined,
  ShoppingCartOutlined,
  PayCircleOutlined,
  SafetyCertificateOutlined,
  SearchOutlined,
  BarcodeOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import { useSelector } from "react-redux";

// 引入你的真实 API 接口 (请根据实际路径调整)
import { listPcProduct } from "@/api/pc";

import "./index.scss";

const { Title, Text, Paragraph } = Typography;

const Home = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();

  // 从 Redux 获取当前登录用户信息
  const userInfo = useSelector((state) => state.user.userInfo);
  const currentUserId = userInfo?.userId;

  const [loading, setLoading] = useState(false);
  const [productList, setProductList] = useState([]);

  // 核心查询参数状态
  const [queryParams, setQueryParams] = useState({
    pageNum: 1,
    pageSize: 50,
    // status: 0, // 仅查询上架商品
    productName: undefined,
    productCode: undefined,
  });

  // 购买详情弹窗状态
  const [buyModalVisible, setBuyModalVisible] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [buyQuantity, setBuyQuantity] = useState(1);

  // 二维码弹窗状态
  const [qrModalVisible, setQrModalVisible] = useState(false);

  // 初始化获取商品列表 (依赖 queryParams 变化)
  useEffect(() => {
    fetchProducts(queryParams);
  }, [queryParams]);

  const fetchProducts = async (params) => {
    setLoading(true);
    try {
      const res = await listPcProduct(params);
      const list = res.rows || res.data || [];
      setProductList(list);
    } catch (error) {
      console.error("获取商品列表失败", error);
      message.error("获取商品列表失败，请稍后重试");
    } finally {
      setLoading(false);
    }
  };

  // 搜索事件
  const handleSearch = (values) => {
    setQueryParams({
      ...queryParams,
      pageNum: 1, // 每次搜索回到第一页
      productName: values.productName || undefined,
      productCode: values.productCode || undefined,
    });
  };

  // 重置事件
  const handleReset = () => {
    form.resetFields();
    setQueryParams({
      ...queryParams,
      pageNum: 1,
      productName: undefined,
      productCode: undefined,
    });
  };

  // 点击修改按钮
  const handleEdit = (productId) => {
    navigate(`/product/edit/${productId}`);
  };

  // 点击购买按钮 (打开详情弹窗)
  const handleBuyClick = (product) => {
    if (product.stock <= 0) {
      message.warning("该商品已售罄");
      return;
    }
    setSelectedProduct(product);
    setBuyQuantity(1);
    setBuyModalVisible(true);
  };

  // 确认购买详情 (打开二维码弹窗)
  const handleConfirmPurchase = () => {
    setBuyModalVisible(false);
    setQrModalVisible(true);
  };

  // 关闭所有弹窗
  const closeModals = () => {
    setBuyModalVisible(false);
    setQrModalVisible(false);
    setTimeout(() => {
      setSelectedProduct(null);
    }, 200);
  };

  // 模拟支付成功
  const handleMockPaySuccess = () => {
    message.success("支付成功！");
    closeModals();
    fetchProducts(queryParams); // 支付完刷新当前列表库存
  };

  const getQrData = () => {
    if (!selectedProduct) return "";
    const payAmount = selectedProduct.price * buyQuantity;
    const qrPayload = {
      productId: selectedProduct.productId,
      productName: selectedProduct.productName,
      unitPrice: selectedProduct.price,
      quantity: buyQuantity,
      totalAmount: payAmount, // 这里假设全额无折扣
      discountAmount: 0,
      payAmount: payAmount,
    };
    return JSON.stringify(qrPayload);
  };

  return (
    <div className="home-page">
      {/* 顶部 Banner 区域 */}
      <div className="home-banner">
        <Title level={2} className="banner-title">
          发现好物
        </Title>
        <Text type="secondary" className="banner-subtitle">
          探索优质商品，享受美好生活
        </Text>
      </div>

      {/* 悬浮搜索栏 (C端设计感) */}
      <div className="search-container">
        <Form
          form={form}
          layout="inline"
          onFinish={handleSearch}
          className="search-form"
        >
          <Form.Item name="productName" className="search-item">
            <Input
              placeholder="搜索商品名称 (如: 电脑)"
              prefix={<SearchOutlined style={{ color: "#bfbfbf" }} />}
              size="large"
              allowClear
              className="c-input"
            />
          </Form.Item>
          <Form.Item name="productCode" className="search-item">
            <Input
              placeholder="商品编码 / SKU精确查询"
              prefix={<BarcodeOutlined style={{ color: "#bfbfbf" }} />}
              size="large"
              allowClear
              className="c-input"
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

      {/* 商品列表区域 */}
      <Spin spinning={loading} size="large">
        <Row gutter={[24, 24]} className="product-grid">
          {productList.length === 0 && !loading && (
            <div className="empty-tips">未搜索到相关商品数据</div>
          )}

          {productList.map((product) => (
            <Col xs={24} sm={12} md={8} lg={6} xl={6} key={product.productId}>
              <Card
                hoverable
                className="product-card"
                cover={
                  <div className="img-wrapper">
                    <img
                      alt={product.productName}
                      src={process.env.REACT_APP_BASE_API + product.mainImage}
                      onError={(e) => {
                        e.target.src =
                          "https://gw.alipayobjects.com/zos/rmsportal/JiqGstEfoWAOHiTxclqi.png";
                      }}
                    />
                    {product.stock <= 10 && product.stock > 0 && (
                      <Tag color="volcano" className="stock-tag">
                        库存紧张
                      </Tag>
                    )}
                    {product.stock === 0 && (
                      <div className="sold-out-mask">已售罄</div>
                    )}
                  </div>
                }
                actions={[
                  <Button
                    type="primary"
                    icon={<ShoppingCartOutlined />}
                    onClick={() => handleBuyClick(product)}
                    disabled={product.stock === 0}
                    block
                    className="action-btn buy-btn"
                  >
                    立即购买
                  </Button>,
                  currentUserId === product.userId && (
                    <Button
                      icon={<EditOutlined />}
                      onClick={() => handleEdit(product.productId)}
                      block
                      className="action-btn edit-btn"
                    >
                      修改商品
                    </Button>
                  ),
                ].filter(Boolean)}
              >
                <div className="product-info">
                  <div className="info-header">
                    <Tag bordered={false} color="blue" className="category-tag">
                      {product.category || "默认分类"}
                    </Tag>
                  </div>
                  <Title
                    level={5}
                    ellipsis={{ rows: 2, tooltip: product.productName }}
                    className="product-name"
                  >
                    {product.productName}
                  </Title>
                  <div className="price-box">
                    <Text className="currency-symbol">¥</Text>
                    <Text className="current-price">
                      {product.price?.toFixed(2) || "0.00"}
                    </Text>
                    {product.originalPrice > product.price && (
                      <Text delete type="secondary" className="original-price">
                        ¥{product.originalPrice?.toFixed(2)}
                      </Text>
                    )}
                  </div>
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      </Spin>

      {/* ============== 下方的 Modal 弹窗代码保持不变 ============== */}
      <Modal
        title={null}
        open={buyModalVisible}
        onCancel={closeModals}
        className="beautiful-modal buy-modal"
        footer={null}
        width={700}
        centered
        destroyOnClose
      >
        {selectedProduct && (
          <div className="buy-modal-container">
            <div className="buy-modal-content">
              <div className="modal-img-box">
                <img
                  src={
                    process.env.REACT_APP_BASE_API + selectedProduct.mainImage
                  }
                  alt={selectedProduct.productName}
                />
              </div>
              <div className="modal-info-box">
                <Title level={4} className="m-product-name">
                  {selectedProduct.productName}
                </Title>
                <div className="m-price-row">
                  <span className="m-price-symbol">¥</span>
                  <span className="m-price-num">
                    {selectedProduct.price?.toFixed(2)}
                  </span>
                  <span className="m-price-unit">
                    / {selectedProduct.unit || "件"}
                  </span>
                </div>

                <Paragraph
                  className="product-detail"
                  ellipsis={{ rows: 3, expandable: true, symbol: "展开" }}
                >
                  {selectedProduct.detail || "该商品暂无详细描述信息。"}
                </Paragraph>

                <Divider style={{ margin: "16px 0" }} />

                <div className="quantity-section">
                  <div className="q-label">选择数量</div>
                  <div className="q-control">
                    <InputNumber
                      min={1}
                      max={selectedProduct.stock}
                      value={buyQuantity}
                      onChange={(val) => setBuyQuantity(val)}
                      size="large"
                    />
                    <Text type="secondary" className="stock-info">
                      剩余 {selectedProduct.stock}{" "}
                      {selectedProduct.unit || "件"}
                    </Text>
                  </div>
                </div>
              </div>
            </div>

            <div className="buy-modal-footer">
              <div className="total-price-box">
                <Text type="secondary">合计：</Text>
                <Text className="total-price">
                  ¥ {(selectedProduct.price * buyQuantity).toFixed(2)}
                </Text>
              </div>
              <div className="action-group">
                <Button
                  size="large"
                  onClick={closeModals}
                  className="cancel-btn"
                >
                  取消
                </Button>
                <Button
                  size="large"
                  type="primary"
                  icon={<PayCircleOutlined />}
                  onClick={handleConfirmPurchase}
                  className="submit-btn"
                >
                  去结算
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        title={null}
        open={qrModalVisible}
        onCancel={closeModals}
        footer={null}
        width={400}
        className="beautiful-modal qr-modal"
        centered
        destroyOnClose
      >
        <div className="qr-modal-container">
          <div className="qr-header">
            <SafetyCertificateOutlined className="safe-icon" />
            <Title level={4} className="qr-title">
              收银台支付
            </Title>
            <Text type="secondary" className="qr-subtitle">
              请使用微信/支付宝扫码
            </Text>
          </div>
          <div className="pay-amount-box">
            <span className="symbol">¥</span>
            <span className="amount">
              {(selectedProduct?.price * buyQuantity).toFixed(2)}
            </span>
          </div>
          <div className="qr-code-wrapper">
            <QRCode
              value={getQrData()}
              size={220}
              color="#1677ff"
              bordered={false}
              style={{ margin: "0 auto" }}
            />
            <div className="scan-tip">
              <div className="scan-icon"></div>
              <span>支持多平台扫码</span>
            </div>
          </div>
          {/* <Button
            type="primary"
            size="large"
            block
            className="mock-pay-btn"
            onClick={handleMockPaySuccess}
          >
            模拟支付完成
          </Button> */}
        </div>
      </Modal>
    </div>
  );
};

export default Home;
