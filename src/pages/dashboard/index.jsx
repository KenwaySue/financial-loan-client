import React, { useState, useEffect, useRef } from "react";
import { Card, Row, Col, Typography, Spin } from "antd";
import {
  PayCircleOutlined,
  ShoppingCartOutlined,
  RiseOutlined,
  PercentageOutlined,
} from "@ant-design/icons";
import * as echarts from "echarts";

import {
  getDashboardSummary,
  getSalesTrend,
  getProductTypeDistribution,
} from "@/api/pc";

import "./index.scss";

const { Title, Text } = Typography;

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({});

  const trendChartRef = useRef(null);
  const pieChartRef = useRef(null);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [summaryRes, trendRes, pieRes] = await Promise.all([
        getDashboardSummary(),
        getSalesTrend(),
        getProductTypeDistribution(),
      ]);

      if (summaryRes.code === 200) setSummary(summaryRes.data);

      if (trendRes.code === 200) initTrendChart(trendRes.data);
      if (pieRes.code === 200) initPieChart(pieRes.data);
    } catch (error) {
      console.error("Ошибка загрузки данных панели управления", error);
    } finally {
      setLoading(false);
    }
  };

  const initTrendChart = (data) => {
    const chart = echarts.init(trendChartRef.current);
    const option = {
      tooltip: {
        trigger: "axis",
        axisPointer: { type: "cross" },
      },
      legend: {
        data: ["Сумма продаж", "Количество"],
        top: 0,
      },
      grid: { left: "3%", right: "4%", bottom: "3%", containLabel: true },
      xAxis: [
        {
          type: "category",
          data: data.dates,
          axisPointer: { type: "shadow" },
          axisLine: { lineStyle: { color: "#d9d9d9" } },
          axisLabel: { color: "#666" },
        },
      ],
      yAxis: [
        {
          type: "value",
          name: "Продажи (¥)",
          axisLabel: { formatter: "{value}" },
          splitLine: { lineStyle: { type: "dashed", color: "#f0f0f0" } },
        },
        {
          type: "value",
          name: "Заказы (шт.)",
          axisLabel: { formatter: "{value}" },
          splitLine: { show: false },
        },
      ],
      series: [
        {
          name: "Сумма продаж",
          type: "bar",
          barWidth: "30%",
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: "#4096ff" },
              { offset: 1, color: "#0958d9" },
            ]),
            borderRadius: [4, 4, 0, 0],
          },
          data: data.amounts,
        },
        {
          name: "Количество",
          type: "line",
          yAxisIndex: 1,
          smooth: true,
          itemStyle: { color: "#faad14" },
          lineStyle: {
            width: 3,
            shadowColor: "rgba(250,173,20,0.3)",
            shadowBlur: 10,
          },
          data: data.quantities,
        },
      ],
    };
    chart.setOption(option);
    window.addEventListener("resize", () => chart.resize());
  };

  const initPieChart = (data) => {
    const chart = echarts.init(pieChartRef.current);
    const option = {
      tooltip: { trigger: "item" },
      legend: { bottom: "0%", left: "center" },
      color: ["#1677ff", "#52c41a", "#faad14", "#f5222d", "#722ed1"],
      series: [
        {
          name: "Доля",
          type: "pie",
          radius: ["45%", "70%"],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 10,
            borderColor: "#fff",
            borderWidth: 2,
          },
          label: { show: false, position: "center" },
          emphasis: {
            label: { show: true, fontSize: 18, fontWeight: "bold" },
          },
          labelLine: { show: false },
          data: data,
        },
      ],
    };
    chart.setOption(option);
    window.addEventListener("resize", () => chart.resize());
  };

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <Title level={4} className="header-title">
          Обзор данных
        </Title>
        <Text type="secondary">
          Контролируйте ситуацию и анализируйте рост вашего бизнеса
        </Text>
      </div>

      <Spin spinning={loading} size="large">
        <div className="dashboard-content">
          <Row gutter={[24, 24]} className="stat-cards-wrapper">
            <Col xs={24} sm={12} lg={6}>
              <Card className="stat-card" bordered={false}>
                <div className="stat-icon-wrap bg-blue">
                  <PayCircleOutlined />
                </div>
                <div className="stat-info">
                  <Text type="secondary" title="Общая сумма продаж (¥)">
                    Общие продажи (¥)
                  </Text>
                  <Title
                    level={2}
                    className="stat-value"
                    title={summary.totalAmount?.toLocaleString()}
                  >
                    {summary.totalAmount?.toLocaleString()}
                  </Title>
                </div>
              </Card>
            </Col>

            <Col xs={24} sm={12} lg={6}>
              <Card className="stat-card" bordered={false}>
                <div className="stat-icon-wrap bg-orange">
                  <ShoppingCartOutlined />
                </div>
                <div className="stat-info">
                  <Text type="secondary" title="Общее количество заказов">
                    Всего заказов
                  </Text>
                  <Title
                    level={2}
                    className="stat-value"
                    title={summary.totalOrders?.toLocaleString()}
                  >
                    {summary.totalOrders?.toLocaleString()}
                  </Title>
                </div>
              </Card>
            </Col>

            <Col xs={24} sm={12} lg={6}>
              <Card className="stat-card" bordered={false}>
                <div className="stat-icon-wrap bg-cyan">
                  <RiseOutlined />
                </div>
                <div className="stat-info">
                  <Text type="secondary" title="Доход за сегодня (¥)">
                    Доход сегодня (¥)
                  </Text>
                  <Title
                    level={2}
                    className="stat-value"
                    title={summary.todayAmount?.toLocaleString()}
                  >
                    {summary.todayAmount?.toLocaleString()}
                  </Title>
                </div>
              </Card>
            </Col>

            <Col xs={24} sm={12} lg={6}>
              <Card className="stat-card" bordered={false}>
                <div className="stat-icon-wrap bg-green">
                  <PercentageOutlined />
                </div>
                <div className="stat-info">
                  <Text type="secondary" title="Процент успешных заказов">
                    Успешность (%)
                  </Text>
                  <Title
                    level={2}
                    className="stat-value"
                    title={`${summary.successRate}%`}
                  >
                    {summary.successRate}%
                  </Title>
                </div>
              </Card>
            </Col>
          </Row>

          <Row gutter={[24, 24]} className="charts-wrapper">
            <Col xs={24} lg={16}>
              <Card
                className="chart-card"
                bordered={false}
                title="Динамика за 7 дней"
              >
                <div
                  ref={trendChartRef}
                  className="chart-dom"
                  style={{ height: 350 }}
                ></div>
              </Card>
            </Col>

            <Col xs={24} lg={8}>
              <Card
                className="chart-card"
                bordered={false}
                title="Продажи по категориям"
              >
                <div
                  ref={pieChartRef}
                  className="chart-dom"
                  style={{ height: 350 }}
                ></div>
              </Card>
            </Col>
          </Row>
        </div>
      </Spin>
    </div>
  );
};

export default Dashboard;
