// src/App.js
import { RouterProvider } from "react-router-dom";
import { Suspense } from "react";
import { Spin } from "antd";
import router from "./router";

function App() {
  return (
    // 去掉了 className="App" 的 div，防止默认样式干扰布局
    <>
      {/* 懒加载路由兜底方法 */}
      <Suspense
        fallback={
          <div style={{ textAlign: "center", marginTop: "20vh" }}>
            <Spin tip="页面加载中..." size="large" />
          </div>
        }
      >
        {/* 注册路由组件 */}
        <RouterProvider router={router} />
      </Suspense>
    </>
  );
}

export default App;
