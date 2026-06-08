import React, { useState, useEffect } from "react";
import { Card, Form, Input, Button, message, Spin, Space, Tooltip } from "antd";
import {
  KeyOutlined,
  SyncOutlined,
  BankOutlined,
  IdcardOutlined,
  UserOutlined,
  SafetyCertificateOutlined,
} from "@ant-design/icons";
import { useSelector } from "react-redux";

import { getPayConfigInfo, savePayConfig } from "@/api/pc";
import "./index.scss";

const PayConfig = () => {
  const [form] = Form.useForm();
  const userInfo = useSelector((state) => state.user.userInfo);
  const currentUserId = userInfo?.userId;

  const [loading, setLoading] = useState(false);
  const [configId, setConfigId] = useState(null);

  useEffect(() => {
    if (currentUserId) fetchConfigInfo(currentUserId);
  }, [currentUserId]);

  const fetchConfigInfo = async (userId) => {
    setLoading(true);
    try {
      const res = await getPayConfigInfo(userId);
      if (res && res.code === 200 && res.data) {
        const data = res.data;
        setConfigId(data.configId);
        form.setFieldsValue({
          realName: data.realName,
          idCard: data.idCard,
          bankAccount: data.bankAccount,
          bankName: data.bankName,
          bankBranch: data.bankBranch,
          appSecret: data.appSecret,
        });
      }
    } catch (error) {
      console.error("Ошибка загрузки конфигурации", error);
      message.error("Ошибка получения данных конфигурации. Попробуйте позже.");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateSecret = () => {
    const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
    let newSecret = "";
    for (let i = 0; i < 32; i++) {
      newSecret += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    form.setFieldsValue({ appSecret: newSecret });
    message.success(
      "Ключ успешно сгенерирован, не забудьте сохранить изменения!",
    );
  };

  const onFinish = async (values) => {
    if (!values.appSecret) {
      message.warning(
        "Пожалуйста, сначала сгенерируйте секретный ключ (AppSecret)!",
      );
      return;
    }

    setLoading(true);
    try {
      const payload = { ...values, userId: currentUserId, configId: configId };
      const res = await savePayConfig(payload);
      if (res && res.code === 200) {
        message.success("Конфигурация приема платежей сохранена!");
        fetchConfigInfo(currentUserId);
      } else {
        message.error(res.msg || "Ошибка сохранения");
      }
    } catch (error) {
      console.error("Ошибка сохранения конфигурации", error);
      message.error("Не удалось сохранить конфигурацию. Попробуйте снова.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pay-config-page">
      <Card
        title={
          <>
            <SafetyCertificateOutlined className="card-icon" /> Настройки приема
            платежей
          </>
        }
        className="config-card"
        bordered={false}
      >
        <Spin spinning={loading} tip="Загрузка...">
          <Form
            form={form}
            layout="vertical"
            onFinish={onFinish}
            autoComplete="off"
            className="config-form"
          >
            <div className="section-title">
              Секретный ключ авторизации для API
            </div>

            <Form.Item
              label="Секретный ключ приложения (AppSecret)"
              required
              tooltip="Этот ключ будет использоваться для подписи ваших API-запросов. Не передавайте его 3-им лицам."
              className="full-width-item"
            >
              <Space.Compact style={{ width: "100%" }}>
                <Form.Item
                  name="appSecret"
                  noStyle
                  rules={[{ required: true, message: "Необходим AppSecret!" }]}
                >
                  <Input
                    prefix={<KeyOutlined className="text-gray-400" />}
                    placeholder="Используйте кнопку справа для генерации ключа"
                    size="large"
                    readOnly
                    style={{
                      backgroundColor: "#fafafa",
                      color: "#1677ff",
                      fontWeight: 500,
                    }}
                  />
                </Form.Item>
                <Tooltip title="Сгенерировать случайный 32-значный ключ безопасности">
                  <Button
                    type="primary"
                    size="large"
                    icon={<SyncOutlined />}
                    onClick={handleGenerateSecret}
                  >
                    Сгенерировать
                  </Button>
                </Tooltip>
              </Space.Compact>
            </Form.Item>

            <div className="section-title">
              Платежные реквизиты (Информация о получателе)
            </div>
            <div className="form-grid">
              <Form.Item
                label="Полное имя владельца"
                name="realName"
                rules={[{ required: true, message: "Укажите имя получателя" }]}
              >
                <Input
                  prefix={<UserOutlined className="text-gray-400" />}
                  placeholder="Настоящее имя / ФИО"
                  size="large"
                  maxLength={20}
                />
              </Form.Item>

              <Form.Item
                label="Номер документа (ID/Паспорт)"
                name="idCard"
                rules={[
                  { required: true, message: "Поле не может быть пустым" },
                  {
                    pattern: /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/,
                    message: "Неправильный формат документа",
                  },
                ]}
              >
                <Input
                  prefix={<IdcardOutlined className="text-gray-400" />}
                  placeholder="Введите номер документа"
                  size="large"
                  maxLength={18}
                />
              </Form.Item>
            </div>

            <div className="form-grid">
              <Form.Item
                label="Номер банковского счета (Карты)"
                name="bankAccount"
                rules={[
                  {
                    required: true,
                    message: "Введите номер банковского счета!",
                  },
                  {
                    pattern: /^\d{16,19}$/,
                    message: "Номер карты обычно содержит 16-19 цифр!",
                  },
                ]}
              >
                <Input
                  prefix={<BankOutlined className="text-gray-400" />}
                  placeholder="Введите номер карты / счета"
                  size="large"
                  maxLength={25}
                />
              </Form.Item>

              <Form.Item
                label="Название Банка"
                name="bankName"
                rules={[{ required: true, message: "Укажите название банка!" }]}
              >
                <Input
                  placeholder="Например: Сбербанк или Тинькофф"
                  size="large"
                  maxLength={30}
                />
              </Form.Item>

              <Form.Item
                label="Филиал/Отделение банка (Необязательно)"
                name="bankBranch"
                className="full-width-item"
              >
                <Input
                  placeholder="Например: Отделение в Москве"
                  size="large"
                  maxLength={50}
                />
              </Form.Item>
            </div>

            <Form.Item className="submit-action">
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                className="save-btn"
              >
                Сохранить конфигурацию
              </Button>
            </Form.Item>
          </Form>
        </Spin>
      </Card>
    </div>
  );
};

export default PayConfig;
