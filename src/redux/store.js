// store.js
import { configureStore } from "@reduxjs/toolkit";
import { useSelector, useDispatch } from "react-redux";
import LoginReducer from "./slices/login";
import UserReducer from "./slices/user";

const store = configureStore({
  reducer: {
    login: LoginReducer,
    user: UserReducer,
  },
});

// 自定义 Hooks（移除类型注解）
export const useAppSelector = useSelector;
export const useAppDispatch = () => useDispatch();

export default store;
