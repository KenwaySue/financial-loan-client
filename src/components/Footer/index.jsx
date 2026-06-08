import React from "react";
import { Layout, Space } from "antd";
import {
  GithubOutlined,
  WechatOutlined,
  WeiboOutlined,
} from "@ant-design/icons";
import "./index.scss";

const { Footer } = Layout;

const AppFooter = () => {
  const currentYear = new Date().getFullYear();

  return (
    <Footer className="app-footer">
      <div className="footer-container">
        <div className="footer-links">
          <a href="/about">关于我们</a>
          <span className="divider">|</span>
          <a href="/contact">联系方式</a>
          <span className="divider">|</span>
          <a href="/privacy">隐私政策</a>
          <span className="divider">|</span>
          <a href="/terms">服务条款</a>
        </div>

        <div className="footer-social">
          <Space size="large">
            <GithubOutlined className="social-icon" />
            <WechatOutlined className="social-icon" />
            <WeiboOutlined className="social-icon" />
          </Space>
        </div>

        <div className="footer-copyright">
          Copyright © {currentYear} MyApp Inc. All Rights Reserved.
        </div>
      </div>
    </Footer>
  );
};

export default AppFooter;
