// 封装axios
import axios from "axios";
import { getToken, clearToken } from "@/utils/token";
import { Modal, message } from "antd";
import { tansParams, blobValidate } from "@/utils/ruoyi";
import JSONbig from "json-bigint";

const { confirm } = Modal;

// 是否显示重新登录
export let isRelogin = { show: false };

axios.defaults.headers["Content-Type"] = "application/json;charset=utf-8";

const service = axios.create({
  baseURL: process.env.REACT_APP_BASE_API,
  timeout: 30000,
  transformResponse: [
    (data) => {
      // 将返回对象进行重写,防止精度丢失
      const json = JSONbig({
        storeAsString: true,
      });
      return json.parse(data);
    },
  ],
});
// 添加请求拦截器
service.interceptors.request.use(
  async (config) => {
    // 是否需要设置 token
    const isToken = (config.headers || {}).isToken === false;
    // 是否需要防止数据重复提交
    const isRepeatSubmit = (config.headers || {}).repeatSubmit === false;
    const token = await getToken();
    if (token && !isToken) {
      // 每一个请求头都带上token
      config.headers["Authorization"] = "Bearer " + token; // 让每个请求携带自定义token 请根据实际情况自行修改
    }
    // get请求映射params参数
    if (config.method === "get" && config.params) {
      let url = config.url + "?" + tansParams(config.params);
      url = url.slice(0, -1);
      config.params = {};
      config.url = url;
    }
    if (
      !isRepeatSubmit &&
      (config.method === "post" || config.method === "put")
    ) {
      const requestObj = {
        url: config.url,
        data:
          typeof config.data === "object"
            ? JSON.stringify(config.data)
            : config.data,
        time: new Date().getTime(),
      };
      const requestSize = Object.keys(JSON.stringify(requestObj)).length; // 请求数据大小
      const limitSize = 5 * 1024 * 1024; // 限制存放数据5M
      if (requestSize >= limitSize) {
        console.warn(
          `[${config.url}]: ` +
            "请求数据大小超出允许的5M限制，无法进行防重复提交验证。",
        );
        return config;
      }
    }
    return config;
  },
  (error) => {
    console.log(error); // for debug
    return Promise.reject(error);
  },
);

// 添加响应拦截器
service.interceptors.response.use(
  (res) => {
    // const dispatch = useDispatch();
    // 未设置状态码则默认成功状态
    const code = res.data.code || 200;
    // 获取错误信息
    const msg = res.data.msg || "请求异常";
    // 二进制数据则直接返回
    if (
      res.request.responseType === "blob" ||
      res.request.responseType === "arraybuffer"
    ) {
      return res.data;
    }
    // tiken不存在未登录
    if (code === 401 || code === 601) {
      if (!isRelogin.show) {
        isRelogin.show = true;
        confirm({
          // icon: <ExclamationCircleOutlined />,
          content: "登录状态已过期，您可以继续留在该页面，或者重新登录",
          type: "warning",
          okText: "重新登录",
          cancelText: "取消",
          onOk() {
            isRelogin.show = false;
            clearToken();
            location.href = "/login";
          },
          onCancel() {
            isRelogin.show = false;
          },
        });
        return Promise.reject("无效的会话，或者会话已过期，请重新登录。");
      }
      return Promise.reject("无效的会话，或者会话已过期，请重新登录。");
    } else if (code !== 200) {
      message.error(msg);
      return Promise.reject("error");
    } else {
      return res.data;
    }
  },
  (error) => {
    console.log("err", error);
    let msg = error.message;
    if (msg == "Network Error") {
      msg = "后端接口连接异常";
    } else if (msg.includes("timeout")) {
      msg = "系统接口请求超时";
    } else if (msg.includes("Request failed with status code")) {
      msg = "系统接口" + msg.substr(msg.length - 3) + "异常";
    }
    message.error(msg);
    return Promise.reject(error);
  },
);

// 通用下载方法
export function download(url, params, filename, config) {
  message.loading({
    content: "正在下载数据，请稍候",
    duration: 2,
  });
  return service
    .post(url, params, {
      transformRequest: [
        (params) => {
          return tansParams(params);
        },
      ],
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      responseType: "blob",
      ...config,
    })
    .then(async (data) => {
      const isBlob = blobValidate(data);
      if (isBlob) {
        const blob = new Blob([data]);
        // saveAs(blob, filename);
      } else {
        const resText = await data.text();
        const rspObj = JSON.parse(resText);
        const errMsg = rspObj.msg || "下载失败";
        message.error(errMsg);
      }
      // downloadLoadingInstance.close();
    })
    .catch((r) => {
      console.error(r);
      message.error("下载文件出现错误，请联系管理员！");
      // downloadLoadingInstance.close();
    });
}

export default service;
