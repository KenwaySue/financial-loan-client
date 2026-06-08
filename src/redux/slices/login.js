import { createSlice } from "@reduxjs/toolkit";
import { setToken, clearToken } from "@/utils/token";
import { login } from "@/api/login";

const loginSlice = createSlice({
  name: "login",
  initialState: {
    token: null,
  },
  reducers: {
    setTokenValue: (state, { payload: val }) => {
      state.token = val;
    },
  },
});

const { setTokenValue } = loginSlice.actions;

const Login = async (userInfo) => {
  const username = userInfo.username.trim();
  const password = userInfo.password;
  const response = await login(username, password, "", "");
  await setToken(response.token);
  setTokenValue(response.token);
};

const Logout = async () => {
  setTokenValue("");
  await clearToken();
};

export { Login, Logout };

export default loginSlice.reducer;
