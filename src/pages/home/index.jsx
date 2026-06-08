import React, { useState } from "react";
import {
  Layout,
  Menu,
  Typography,
  Tag,
  Table,
  Card,
  Space,
  Divider,
} from "antd";
import {
  ApiOutlined,
  CodeOutlined,
  BankOutlined,
  BookOutlined,
} from "@ant-design/icons";
import "./index.scss";

const { Sider, Content } = Layout;
const { Title, Text, Paragraph } = Typography;

const apiDocs = [
  {
    key: "apply-loan",
    icon: <CodeOutlined />,
    title: "Создание заявки на заказ / Уведомление об оплате",
    method: "POST",
    path: process.env.REACT_APP_BASE_API + "/pc/common/create/order",
    description:
      "Когда пользователь инициирует запрос на оплату на сторонней платформе, вызовите этот API, чтобы отправить заказ в нашу финансовую систему для обработки.",
    requestParams: [
      {
        key: "1",
        name: "appSecret",
        type: "String",
        required: "Да",
        desc: "Уникальный идентификатор сторонней платформы",
      },
      {
        key: "2",
        name: "productName",
        type: "String",
        required: "Да",
        desc: "Название товара",
      },
      {
        key: "3",
        name: "productType",
        type: "String",
        required: "Да",
        desc: "Тип товара",
      },
      {
        key: "4",
        name: "quantity",
        type: "Integer",
        required: "Да",
        desc: "Количество товара",
      },
      {
        key: "5",
        name: "payAmount",
        type: "Decimal",
        required: "Да",
        desc: "Сумма заказа",
      },
    ],
    responseParams: [
      {
        key: "1",
        name: "code",
        type: "Integer",
        desc: "Код состояния: 200 - Успешно, 500 - Ошибка",
      },
      { key: "2", name: "msg", type: "String", desc: "Сообщение ответа" },
      {
        key: "3",
        name: "data.orderNo",
        type: "String",
        desc: "Номер заказа (для последующей проверки статуса)",
      },
      {
        key: "4",
        name: "data.qrcode",
        type: "String",
        desc: "URL QR-кода для оплаты",
      },
    ],
    responseExample: `{
    "msg": "Успешная операция",
    "code": 200,
    "data": {
        "orderNo": "7ca2b48c449b41ec9ed24836481d8453",
        "qrcode": "http://127.0.0.1:8080/profile/qrcode/20260324231519.png"
    }
}`,
  },
  {
    key: "get-credit",
    icon: <BankOutlined />,
    title: "Проверка статуса заказа",
    method: "POST",
    path: process.env.REACT_APP_BASE_API + "/pc/common/get/order",
    description:
      "Сторонняя платформа вызывает этот API для проверки статуса оплаты заказа.",
    requestParams: [
      {
        key: "1",
        name: "appSecret",
        type: "String",
        required: "Да",
        desc: "Уникальный идентификатор сторонней платформы",
      },
      {
        key: "2",
        name: "orderNo",
        type: "String",
        required: "Да",
        desc: "Номер заказа",
      },
    ],
    responseParams: [
      {
        key: "1",
        name: "code",
        type: "Integer",
        desc: "Код состояния: 200 - Успешно, 500 - Ошибка",
      },
      { key: "2", name: "msg", type: "String", desc: "Сообщение ответа" },
      {
        key: "3",
        name: "data.orderId",
        type: "Long",
        desc: "ID заказа в системе",
      },
      { key: "4", name: "data.orderNo", type: "String", desc: "Номер заказа" },
      {
        key: "5",
        name: "data.productName",
        type: "String",
        required: "Да",
        desc: "Название товара",
      },
      {
        key: "6",
        name: "data.productType",
        type: "String",
        required: "Да",
        desc: "Тип товара",
      },
      {
        key: "7",
        name: "data.quantity",
        type: "Integer",
        required: "Да",
        desc: "Количество товара",
      },
      {
        key: "8",
        name: "data.payAmount",
        type: "Decimal",
        required: "Да",
        desc: "Сумма заказа",
      },
      {
        key: "9",
        name: "data.orderStatus",
        type: "String",
        desc: "Статус (Успешно, Ошибка, В обработке)",
      },
      { key: "10", name: "data.payTime", type: "Date", desc: "Время оплаты" },
      {
        key: "11",
        name: "data.createTime",
        type: "Date",
        desc: "Время создания заказа",
      },
    ],
    responseExample: `{
    "msg": "Успешная операция",
    "code": 200,
    "data": {
        "createTime": "2026-03-24 23:15:19",
        "orderId": 18,
        "orderNo": "7ca2b48c449b41ec9ed24836481d8453",
        "payAmount": 12.00,
        "productName": "Тестовый товар",
        "productType": "Электроника",
        "quantity": 3,
        "orderStatus": "В обработке",
        "payTime": null
    }
}`,
  },
];

const paramColumns = [
  { title: "Параметр", dataIndex: "name", key: "name", width: "25%" },
  {
    title: "Тип данных",
    dataIndex: "type",
    key: "type",
    width: "20%",
    render: (text) => <Text code>{text}</Text>,
  },
  {
    title: "Обязательно",
    dataIndex: "required",
    key: "required",
    width: "15%",
    render: (text) =>
      text === "Да" ? (
        <Text type="danger">{text}</Text>
      ) : (
        <Text type="secondary">{text || "-"}</Text>
      ),
  },
  { title: "Описание", dataIndex: "desc", key: "desc" },
];

const responseColumns = [
  { title: "Параметр", dataIndex: "name", key: "name", width: "30%" },
  {
    title: "Тип данных",
    dataIndex: "type",
    key: "type",
    width: "20%",
    render: (text) => <Text code>{text}</Text>,
  },
  { title: "Описание", dataIndex: "desc", key: "desc" },
];

const ApiDocHome = () => {
  const [activeMenu, setActiveMenu] = useState(apiDocs[0].key);
  const currentDoc =
    apiDocs.find((doc) => doc.key === activeMenu) || apiDocs[0];

  const menuItems = [
    {
      key: "group1",
      label: "Основной API платежей",
      type: "group",
      children: apiDocs.map((doc) => ({
        key: doc.key,
        icon: doc.icon,
        label: doc.title,
      })),
    },
  ];

  const getMethodColor = (method) => {
    switch (method.toUpperCase()) {
      case "GET":
        return "#52c41a";
      case "POST":
        return "#1677ff";
      case "PUT":
        return "#faad14";
      case "DELETE":
        return "#f5222d";
      default:
        return "#d9d9d9";
    }
  };

  return (
    <div className="api-home-page">
      <div className="api-banner">
        <Title level={2} className="banner-title">
          <ApiOutlined /> Документация API для разработчиков
        </Title>
        <Text className="banner-subtitle">
          Добро пожаловать на открытую финансовую платформу. Мы предоставляем
          безопасные, стабильные и удобные сервисы вызова API.
        </Text>
      </div>

      <Layout className="api-layout">
        <Sider width={260} className="api-sider" theme="light">
          <Menu
            mode="inline"
            selectedKeys={[activeMenu]}
            onClick={(e) => setActiveMenu(e.key)}
            items={menuItems}
            className="api-menu"
          />
        </Sider>

        <Content className="api-content">
          <Card bordered={false} className="api-card">
            <div className="api-header">
              <Title level={3} className="api-title">
                {currentDoc.title}
              </Title>
              <Paragraph type="secondary" className="api-desc">
                {currentDoc.description}
              </Paragraph>
            </div>

            <div className="api-info-box">
              <Space size="middle" className="api-path-row">
                <Tag
                  color={getMethodColor(currentDoc.method)}
                  className="method-tag"
                >
                  {currentDoc.method}
                </Tag>
                <Text copyable className="api-path-text">
                  {currentDoc.path}
                </Text>
              </Space>
            </div>

            <Divider orientation="left">
              <BookOutlined /> Параметры запроса (Request)
            </Divider>
            <Table
              columns={paramColumns}
              dataSource={currentDoc.requestParams}
              pagination={false}
              size="middle"
              bordered
              className="api-table"
            />

            <Divider orientation="left">
              <CodeOutlined /> Параметры ответа (Response)
            </Divider>
            <Table
              columns={responseColumns}
              dataSource={currentDoc.responseParams}
              pagination={false}
              size="middle"
              bordered
              className="api-table"
            />

            <Divider orientation="left">Пример ответа (JSON)</Divider>
            <div className="code-snippet">
              <pre>
                <code>{currentDoc.responseExample}</code>
              </pre>
            </div>
          </Card>
        </Content>
      </Layout>
    </div>
  );
};

export default ApiDocHome;
