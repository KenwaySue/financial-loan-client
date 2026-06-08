import React from "react";
import { Layout, Menu, Dropdown, Avatar, Space, Button } from "antd";
import {
  UserOutlined,
  LogoutOutlined,
  SettingOutlined,
  HomeOutlined,
  ShopOutlined,
} from "@ant-design/icons";
import { useNavigate, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { Logout } from "@/redux/slices/login";
import {
  setUserInfo,
  setUserPermissions,
  setUserRoles,
} from "@/redux/slices/user"; // 引入清空用户信息的方法
import { getToken } from "@/utils/token";
import { diyRouers } from "@/router";
import "./index.scss";

const { Header } = Layout;

const iconMap = {
  HomeOutlined: <HomeOutlined />,
  ShopOutlined: <ShopOutlined />,
  UserOutlined: <UserOutlined />,
  SettingOutlined: <SettingOutlined />,
};

const NavBar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const userInfo = useSelector((state) => state.user.userInfo);

  // 模拟用户登录状态 (实际开发中请替换为 Redux 的 useSelector 或 Context)
  const isLoggedIn = getToken() && userInfo != null;

  // 定义导航菜单
  const generateMenuItems = (routes) => {
    return routes.map((route) => {
      // 未登录(不显示菜单)
      if (!isLoggedIn) {
        if (route.name == "dashboard") return {};
        if (route.name == "order") return {};
      }
      const item = {
        key: route.path,
        label: route.label,
        icon: iconMap[route.icon], // 根据字符串匹配真实的图标组件
      };

      // 如果有子路由，递归处理 children (对应你路由文件里 /other 的情况)
      if (route.children && route.children.length > 0) {
        item.children = generateMenuItems(route.children);
      }

      return item;
    });
  };

  // 调用函数生成 Antd 需要的 items
  const menuItems = generateMenuItems(diyRouers);

  // 菜单点击事件：跳转路由
  const handleMenuClick = ({ key }) => {
    navigate(key);
  };

  // 用户下拉菜单
  const userDropdownItems = [
    {
      key: "profile",
      icon: <UserOutlined />,
      label: "Личный кабинет",
      onClick: () => navigate("/profile"),
    },
    {
      key: "payConfig",
      icon: <SettingOutlined />,
      label: "Конфигурация платежа",
      onClick: () => navigate("/payConfig"),
    },
    { type: "divider" },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      danger: true,
      label: "Выйти из системы",
      onClick: () => {
        Logout(); // 清除本地 token
        dispatch(setUserInfo(null)); // 清空 Redux 数据
        dispatch(setUserRoles([])); // 清空 Redux 数据
        dispatch(setUserPermissions([])); // 清空 Redux 数据
        navigate("/home");
      },
    },
  ];

  return (
    <Header className="custom-navbar">
      <div className="navbar-container">
        <div className="navbar-logo" onClick={() => navigate("/home")}>
          <div className="logo-text">Bank</div>
        </div>

        <div className="navbar-menu">
          <Menu
            mode="horizontal"
            selectedKeys={[location.pathname]}
            items={menuItems}
            onClick={handleMenuClick}
          />
        </div>

        <div className="navbar-user">
          {isLoggedIn ? (
            <Dropdown
              menu={{ items: userDropdownItems }}
              placement="bottomRight"
              arrow
            >
              <Space className="user-dropdown-trigger">
                {/* 使用 userInfo?.avatar 避免报错，如果为 null 则显示默认图标 */}
                <Avatar src={userInfo?.avatar} icon={<UserOutlined />} />
                {/* 优先展示昵称 nickName，如果没有展示 userName，再没有就显示'用户' */}
                <span className="user-name">
                  {userInfo?.userName || userInfo?.nickName || "用户"}
                </span>
              </Space>
            </Dropdown>
          ) : (
            <Space onClick={() => navigate("/login")} className="login-trigger">
              <Avatar icon={<UserOutlined />} />
              <span className="login-text">登录 / 注册</span>
            </Space>
          )}
        </div>
      </div>
    </Header>
  );
};

export default NavBar;
