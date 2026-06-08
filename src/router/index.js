import { createBrowserRouter, Navigate } from "react-router-dom";
import { lazy } from "react";
import NotFound from "@/pages/notFound";
import LoginPage from "@/pages/login";
import Main from "@/pages/main";

export const diyRouers = [
  {
    path: "/home",
    Component: lazy(() => import("@/pages/home")),
    name: "home",
    label: "Главная страница",
    icon: "HomeOutlined",
  },
  {
    path: "/dashboard",
    Component: lazy(() => import("@/pages/dashboard")),
    name: "dashboard",
    label: "приборная панель",
    icon: "ShopOutlined",
  },
  {
    path: "/order",
    Component: lazy(() => import("@/pages/payOrder")),
    name: "order",
    label: "Просмотр заказа",
    icon: "SettingOutlined",
  },
  // {
  //   path: "/home",
  //   Component: lazy(() => import("@/pages/product")),
  //   name: "home",
  //   label: "首页",
  //   icon: "HomeOutlined",
  // },
  // {
  //   path: "/product",
  //   Component: lazy(() => import("@/pages/productAdd")),
  //   name: "product",
  //   label: "商品管理",
  //   icon: "ShopOutlined",
  // },
  // {
  //   path: "/order",
  //   Component: lazy(() => import("@/pages/order")),
  //   name: "order",
  //   label: "订单查看",
  //   icon: "SettingOutlined",
  // },
];

const routes = [
  {
    path: "*",
    element: <NotFound></NotFound>,
  },
  {
    path: "/login",
    Component: LoginPage,
  },
  {
    path: "/",
    Component: Main,
    children: [
      ...diyRouers,
      {
        path: "/profile",
        Component: lazy(() => import("@/pages/profile")),
        name: "profile",
        label: "个人信息",
      },
      {
        path: "/payConfig",
        Component: lazy(() => import("@/pages/payConfig")),
        name: "profile",
        label: "支付配置",
      },
      {
        path: "/product/edit/:id",
        Component: lazy(() => import("@/pages/productEdit")),
        name: "productEdit",
      },
    ],
  },
];

export default createBrowserRouter(routes);
