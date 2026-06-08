import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getInfo } from "@/api/login";

// 创建一个异步 Thunk 用于获取用户信息
export const fetchUserInfo = createAsyncThunk(
  "user/fetchUserInfo",
  async (_, { dispatch }) => {
    try {
      // 发起真实请求：
      const res = await getInfo();
      const user = res.user;

      // 处理头像
      const avatar =
        user.avatar == "" || user.avatar == null
          ? ""
          : process.env.REACT_APP_BASE_API + user.avatar;

      // 拿到数据后，存入 Redux state
      dispatch(setUserInfo({ ...user, avatar }));
      dispatch(setUserRoles(res.roles));
      dispatch(setUserPermissions(res.permissions));

      return res.user;
    } catch (error) {
      console.error("获取用户信息失败", error);
      throw error;
    }
  },
);

const userSlice = createSlice({
  name: "user",
  initialState: {
    userInfo: null,
    roles: [],
    permissions: [],
  },
  reducers: {
    setUserInfo: (state, { payload: val }) => {
      state.userInfo = val;
    },
    setUserRoles: (state, { payload: val }) => {
      state.roles = val;
    },
    setUserPermissions: (state, { payload: val }) => {
      state.permissions = val;
    },
  },
});

export const { setUserInfo, setUserRoles, setUserPermissions } =
  userSlice.actions;
export default userSlice.reducer;
