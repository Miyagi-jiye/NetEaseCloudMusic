import axios from "axios";
import { showNotify, showConfirmDialog } from "vant"; // 引入vant的提示框
import { useLoginStore } from "@/stores/login.js";
import { storeToRefs } from "pinia";

const baseURL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? "/api" : "https://www.guowei.fun");

if (/^[a-z][a-z\d+.-]*:/i.test(baseURL) && new URL(baseURL).protocol !== "https:") {
  throw new Error("VITE_API_BASE_URL 必须使用 HTTPS");
}

const request = axios.create({
  baseURL,
});

// 添加请求拦截器
request.interceptors.request.use(
  function (config) {
    return config;
  },
  function (error) {
    console.log("请求错误", error);
    // 对请求错误做些什么
    return Promise.reject(error);
  }
);

// 添加响应拦截器
request.interceptors.response.use(
  function (response) {
    // 2xx 范围内的状态码都会触发该函数。
    // 对响应数据做点什么
    // 拦截响应成功返回的cookie，存入本地
    if (response.data.cookie) {
      console.log("拦截到响应头cookie===>", { cookie: response.data.cookie });
    }
    return response;
  },
  function (error) {
    // 超出 2xx 范围的状态码都会触发该函数。
    // 对响应错误做点什么
    const response = error.response;
    if (!response) {
      showNotify({
        type: "danger",
        message: "网络请求失败，请检查网络或 API 地址",
      });
      return Promise.reject(error);
    }

    const responseData = response.data || {};
    // 1. 匹配常见错误，错误提示
    switch (response.status) {
      case 400:
        if (responseData.code === -462) {
          const blockData = responseData.data || {};
          showConfirmDialog({
            title: "😭很抱歉，触发了网易云盾",
            message: blockData.blockText ?? "触发网易云盾，请先前往验证手机号",
            confirmButtonText: "前往验证",
            cancelButtonText: "不管它",
          })
            .then(() => {
              const verificationUrl = blockData.url;
              try {
                const safeUrl = new URL(verificationUrl);
                if (safeUrl.protocol !== "https:") throw new Error("Unsafe verification URL");
                window.open(safeUrl.href, "_blank", "noopener,noreferrer");
              } catch {
                showNotify({
                  type: "danger",
                  message: "验证链接无效或不安全",
                });
              }
            })
            .catch(() => {
              // on cancel 取消按钮
            });
        } else {
          showNotify({
            type: "danger",
            message:
              responseData.message ??
              responseData.msg ??
              "请求参数错误",
          });
        }
        break;
      case 401:
        showNotify({
          type: "danger",
          message:
            responseData.message ??
            responseData.msg ??
            "无访问权限",
        });
        break;
      case 403:
        showNotify({
          type: "danger",
          message:
            responseData.message ??
            responseData.msg ??
            "拒绝访问",
        });
        break;
      case 404:
        showNotify({
          type: "danger",
          message:
            responseData.message ??
            responseData.msg ??
            "请求地址出错",
        });
        const { isLogin, cookie } = storeToRefs(useLoginStore());
        isLogin.value = false;
        cookie.value = null;
        break;
      case 501:
        showNotify({
          type: "danger",
          message:
            responseData.message ??
            responseData.msg ??
            "账号错误",
        });
        break;
      case 503:
        showNotify({
          type: "danger",
          message:
            responseData.message ??
            responseData.msg ??
            "验证码错误",
        });
        break;
      default:
        showNotify({
          type: "danger",
          message:
            responseData.message ??
            responseData.msg ??
            `请求失败（${response.status}）`,
        });
        break;
    }
    return Promise.reject(error);
  }
);

export default request;
