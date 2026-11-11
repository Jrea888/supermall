import axios from "axios";

// 统一的请求封装：返回一个 Promise（axios 实例），响应拦截器里直接剥掉外层
export function request(config) {
  // 1.创建对象
  const instance = axios.create({
    baseURL: "http://123.207.32.32:7888/api/hy66",
    timeout: 10000,
  });

  // 2.请求拦截器
  instance.interceptors.request.use(config => {
    // 可在此处：改写 config、显示 loading、携带 token
    return config;
  }, error => {
    console.error("请求错误信息！", error);
    return Promise.reject(error);
  });

  // 3.响应拦截器：业务层拿到的是 res.data
  instance.interceptors.response.use(res => {
    return res.data
  }, error => {
    console.error("响应错误信息！", error);
    return Promise.reject(error);
  });

  // 4.发送真正的网络请求
  return instance(config);
}
