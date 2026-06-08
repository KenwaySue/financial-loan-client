import React, { useEffect } from "react";
import { Outlet } from "react-router-dom";
import { Layout } from "antd";

import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";

import { useDispatch, useSelector } from "react-redux";
import { fetchUserInfo } from "@/redux/slices/user"; // 引入异步Thunk
import { getToken, clearToken } from "@/utils/token";

const { Content } = Layout;

const Main = () => {
  const dispatch = useDispatch();
  const userInfo = useSelector((state) => state.user.userInfo);
  const token = getToken();

  // 核心逻辑：解决刷新页面导致 Redux 数据丢失的问题
  useEffect(() => {
    // 如果本地有token（处于登录状态），但Redux里没有用户信息
    if (token && !userInfo) {
      // 重新拉取用户信息
      dispatch(fetchUserInfo())
        .unwrap()
        .catch((err) => {
          console.error("刷新获取用户信息失败，可能是Token过期", err);
          clearToken();
          window.location.href = "/home";
        });
    }
  }, [token, userInfo, dispatch]);

  return (
    <>
      {/* 设置 minHeight: '100vh' 确保页面内容较少时，Footer 依然能固定在屏幕底部 */}
      <Layout
        className="main-container"
        style={{ minHeight: "100vh", backgroundColor: "#f5f5f5" }}
      >
        {/* 1. 顶部导航栏 */}
        <NavBar />

        {/* 2. 页面主体内容区 */}
        <Content
          style={{
            width: "100%",
            maxWidth: "1200px", // 限制最大宽度，让网页在大屏下也能居中且美观
            margin: "24px auto", // 上下留白，左右居中
            padding: "0 24px", // 移动端/小屏时的内边距
            flex: 1, // 撑开剩余空间，把 Footer 挤到底部
          }}
        >
          {/* 这里的内容区域可以是白底的卡片样式 */}
          <div
            style={{
              backgroundColor: "#fff",
              padding: "24px",
              borderRadius: "8px",
              minHeight: "60vh",
              boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
            }}
          >
            {/* 子路由出口：/home, /about 等页面会在这里渲染 */}
            <Outlet />
          </div>
        </Content>

        {/* 3. 网页尾部 */}
        <Footer />
      </Layout>
    </>
  );
};

export default Main;
