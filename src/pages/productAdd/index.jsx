import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  Form,
  Input,
  Button,
  Radio,
  Upload,
  message,
  Spin,
  InputNumber,
  Typography,
} from "antd";
import { LoadingOutlined, PlusOutlined } from "@ant-design/icons";
import { useSelector } from "react-redux";

// 引入你的 API 和 Token工具
import { addPcProduct } from "@/api/pc";
import { getToken } from "@/utils/token";

import "./index.scss";

const { Title, Text } = Typography;
const { TextArea } = Input;

const ProductAdd = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();

  // 从 Redux 获取当前登录用户信息
  const userInfo = useSelector((state) => state.user.userInfo);

  const [loading, setLoading] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState(""); // 用于页面展示的商品主图

  // ===================== 商品主图上传核心逻辑 =====================
  const beforeUpload = (file) => {
    const isJpgOrPng =
      file.type === "image/jpeg" ||
      file.type === "image/png" ||
      file.type === "image/jpg";
    if (!isJpgOrPng) {
      message.error("文件格式不正确, 请上传 jpg/png/jpeg 图片格式文件!");
      return Upload.LIST_IGNORE;
    }

    const isLt5M = file.size / 1024 / 1024 < 5;
    if (!isLt5M) {
      message.error("上传商品图片大小不能超过 5MB!");
      return Upload.LIST_IGNORE;
    }

    return true;
  };

  const handleUploadChange = (info) => {
    if (info.file.status === "uploading") {
      setUploadLoading(true);
      return;
    }
    if (info.file.status === "done") {
      const res = info.file.response;
      setUploadLoading(false);

      if (res && res.code === 200) {
        message.success("商品图片上传成功");

        // 将后端返回的路径存入 Form 中
        const serverFilePath = res.fileName || res.url;
        form.setFieldValue("mainImage", serverFilePath);

        // 更新本地显示的图片
        setImageUrl(res.url || serverFilePath);
      } else {
        message.error(res.msg || "上传失败，请重试");
      }
    } else if (info.file.status === "error") {
      setUploadLoading(false);
      message.error("上传请求失败");
    }
  };

  const uploadButton = (
    <div>
      {uploadLoading ? (
        <LoadingOutlined />
      ) : (
        <PlusOutlined style={{ fontSize: "24px", color: "#999" }} />
      )}
      <div style={{ marginTop: 8, color: "#666" }}>上传主图</div>
    </div>
  );

  // ===================== 表单提交逻辑 =====================
  const onFinish = async (values) => {
    if (!values.mainImage) {
      message.warning("请上传商品主图！");
      return;
    }

    setLoading(true);
    try {
      // 组装数据，带上当前登录人的 userId
      const submitData = {
        ...values,
        userId: userInfo?.userId,
      };

      await addPcProduct(submitData);
      message.success("商品发布成功！");
      navigate(-1); // 返回上一页 (主页)
    } catch (error) {
      console.error("发布商品失败", error);
      message.error("发布商品失败，请稍后重试");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="product-add-page">
      <div className="page-header">
        <Title level={3} className="header-title">
          发布新商品
        </Title>
        <Text type="secondary">上架您的优质商品，分享给更多人</Text>
      </div>

      <Card className="beautiful-card form-card" bordered={false}>
        <Spin spinning={loading} size="large">
          <Form
            form={form}
            layout="vertical"
            onFinish={onFinish}
            autoComplete="off"
            initialValues={{ status: 0 }} // 默认上架
            className="modern-form"
          >
            {/* 隐藏字段：商品主图URL */}
            <Form.Item name="mainImage" hidden>
              <Input />
            </Form.Item>

            {/* 商品主图上传区 - 严格居中对齐 */}
            <div className="product-image-upload-wrapper">
              <div className="upload-label">
                <span className="required-star">*</span> 商品主图
              </div>
              <Upload
                name="file"
                listType="picture-card"
                className="product-uploader"
                showUploadList={false}
                action={process.env.REACT_APP_BASE_API + "/common/upload"}
                headers={{ Authorization: "Bearer " + getToken() }}
                beforeUpload={beforeUpload}
                onChange={handleUploadChange}
              >
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt="product"
                    className="uploaded-image"
                  />
                ) : (
                  uploadButton
                )}
              </Upload>
              <div className="upload-tip">
                建议尺寸 800x800 像素，支持 jpg/png，不超过 5MB
              </div>
            </div>

            <div className="form-grid">
              <Form.Item
                label="商品名称"
                name="productName"
                rules={[{ required: true, message: "请输入商品名称!" }]}
                className="grid-item-full"
              >
                <Input
                  placeholder="例如：Apple MacBook Pro M3"
                  maxLength={100}
                  size="large"
                  className="c-input"
                />
              </Form.Item>

              <Form.Item label="商品编码 (SKU)" name="productCode">
                <Input
                  placeholder="请输入商品编码"
                  maxLength={50}
                  size="large"
                  className="c-input"
                />
              </Form.Item>

              <Form.Item
                label="所属分类"
                name="category"
                rules={[{ required: true, message: "请填写商品分类!" }]}
              >
                <Input
                  placeholder="例如：数码产品"
                  maxLength={30}
                  size="large"
                  className="c-input"
                />
              </Form.Item>

              <Form.Item
                label="售价 (元)"
                name="price"
                rules={[{ required: true, message: "请输入商品售价!" }]}
              >
                <InputNumber
                  placeholder="0.00"
                  min={0}
                  precision={2}
                  size="large"
                  style={{ width: "100%" }}
                  className="c-input"
                />
              </Form.Item>

              <Form.Item label="原价 (元) - 选填" name="originalPrice">
                <InputNumber
                  placeholder="0.00"
                  min={0}
                  precision={2}
                  size="large"
                  style={{ width: "100%" }}
                  className="c-input"
                />
              </Form.Item>

              <Form.Item
                label="库存数量"
                name="stock"
                rules={[{ required: true, message: "请输入库存数量!" }]}
              >
                <InputNumber
                  placeholder="请输入库存"
                  min={0}
                  size="large"
                  style={{ width: "100%" }}
                  className="c-input"
                />
              </Form.Item>

              <Form.Item
                label="商品单位"
                name="unit"
                rules={[{ required: true, message: "请输入单位!" }]}
              >
                <Input
                  placeholder="例如：件、台、个"
                  maxLength={10}
                  size="large"
                  className="c-input"
                />
              </Form.Item>

              <Form.Item label="上架状态" name="status">
                <Radio.Group size="large" className="custom-radio-group">
                  <Radio.Button value={0}>立即上架</Radio.Button>
                  <Radio.Button value={1}>暂不售卖(下架)</Radio.Button>
                </Radio.Group>
              </Form.Item>

              <div className="empty-placeholder"></div>

              <Form.Item
                label="商品详情描述"
                name="detail"
                className="grid-item-full"
              >
                <TextArea
                  placeholder="在这里详细描述您的商品特性、卖点等..."
                  rows={4}
                  maxLength={500}
                  showCount
                  size="large"
                  className="c-input"
                />
              </Form.Item>
            </div>

            <Form.Item className="submit-action">
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                className="publish-btn"
              >
                确认发布商品
              </Button>
            </Form.Item>
          </Form>
        </Spin>
      </Card>
    </div>
  );
};

export default ProductAdd;
