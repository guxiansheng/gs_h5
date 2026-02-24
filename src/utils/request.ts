import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { ApiResponse, RefreshTokenRequest, RefreshTokenResponse } from '@/types';
import { StorageKeys } from '@/types';
import storage from './storage';
import showToast from '@/components/Toast';
import config from '@/config';

/**
 * 创建 Axios 实例
 */
const request: AxiosInstance = axios.create({
  baseURL: config.apiBaseUrl,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 是否正在刷新 token 的标志
let isRefreshing = false;
// 存储待重试的请求
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: unknown) => void;
  config: InternalAxiosRequestConfig;
}> = [];

/**
 * 处理队列中的请求
 */
const processQueue = (error: Error | null, token: string | null = null): void => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      if (token && prom.config.headers) {
        prom.config.headers.Authorization = `Bearer ${token}`;
      }
      prom.resolve(request(prom.config));
    }
  });

  failedQueue = [];
};

/**
 * 刷新 Token
 */
const refreshAccessToken = async (): Promise<string> => {
  const refreshToken = storage.getItem<string>(StorageKeys.REFRESH_TOKEN);
  
  if (!refreshToken) {
    throw new Error('没有刷新令牌');
  }

  try {
    const response = await axios.post<ApiResponse<RefreshTokenResponse>>(
      `${request.defaults.baseURL}/client/auth/refresh`,
      { refreshToken } as RefreshTokenRequest,
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (response.data.success && response.data.data) {
      const newToken = response.data.data.token;
      storage.setToken(newToken);
      return newToken;
    } else {
      throw new Error(response.data.message || '刷新令牌失败');
    }
  } catch (error) {
    // 刷新失败，清除所有认证信息
    storage.removeToken();
    storage.removeItem(StorageKeys.REFRESH_TOKEN);
    storage.removeItem(StorageKeys.USER_INFO);
    throw error;
  }
};

/**
 * 请求拦截器
 */
request.interceptors.request.use(
  (config) => {
    // 添加 JWT Token
    const token = storage.getToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => {
    console.error('请求错误:', error);
    return Promise.reject(error);
  }
);

/**
 * 响应拦截器
 */
request.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    const { data, config } = response;

    // 根据业务状态码处理
    if (data.success) {
      return response;
    }

    // 处理业务错误
    const errorMessage = data.message || '请求失败';
    
    // 登录接口的业务错误不在拦截器中显示 toast，让登录页面统一处理
    const isLoginRequest = config?.url?.includes('/client/auth/login');
    if (!isLoginRequest) {
      showToast.error(errorMessage);
    }
    
    return Promise.reject(new Error(errorMessage));
  },
  async (error: AxiosError<ApiResponse>) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // 处理 HTTP 错误
    if (error.response) {
      const { status, data } = error.response;

      // 特殊处理登录接口的错误，不在拦截器中显示 toast，让登录页面统一处理
      const isLoginRequest = originalRequest?.url?.includes('/client/auth/login');
      if (isLoginRequest) {
        const errorMessage = data?.message || '登录失败';
        return Promise.reject(new Error(errorMessage));
      }

      switch (status) {
        case 401:
          // Token 过期或无效，尝试刷新 token
          if (originalRequest && !originalRequest._retry) {
            if (isRefreshing) {
              // 如果正在刷新，将请求加入队列
              return new Promise((resolve, reject) => {
                failedQueue.push({ resolve, reject, config: originalRequest });
              });
            }

            originalRequest._retry = true;
            isRefreshing = true;

            try {
              const newToken = await refreshAccessToken();
              isRefreshing = false;
              processQueue(null, newToken);
              
              // 重试原始请求
              if (originalRequest.headers) {
                originalRequest.headers.Authorization = `Bearer ${newToken}`;
              }
              return request(originalRequest);
            } catch (refreshError) {
              isRefreshing = false;
              processQueue(refreshError as Error, null);
              
              // 刷新失败，跳转到登录页
              showToast.error('登录已过期，请重新登录');
              setTimeout(() => {
                window.location.href = '/login';
              }, 1000);
              
              return Promise.reject(refreshError);
            }
          } else {
            // 已经重试过了，跳转登录
            storage.removeToken();
            storage.removeItem(StorageKeys.REFRESH_TOKEN);
            storage.removeItem(StorageKeys.USER_INFO);
            showToast.error('登录已过期，请重新登录');
            setTimeout(() => {
              window.location.href = '/login';
            }, 1000);
          }
          break;
        case 403:
          showToast.error(data?.message || '没有权限访问该资源');
          break;
        case 404:
          showToast.error(data?.message || '请求的资源不存在');
          break;
        case 500:
          showToast.error(data?.message || '服务器错误，请稍后重试');
          break;
        default:
          showToast.error(data?.message || '请求失败');
      }
    } else if (error.request) {
      showToast.error('网络错误，请检查网络连接');
    } else {
      showToast.error('请求配置错误');
    }

    return Promise.reject(error);
  }
);

/**
 * 封装 GET 请求
 */
export const get = <T = unknown>(
  url: string,
  config?: AxiosRequestConfig
): Promise<T> => {
  return request.get<ApiResponse<T>>(url, config).then((res) => {
    if (res.data.data !== undefined) {
      return res.data.data as T;
    }
    throw new Error('响应数据格式错误');
  });
};

/**
 * 封装 POST 请求
 */
export const post = <T = unknown>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig
): Promise<T> => {
  return request.post<ApiResponse<T>>(url, data, config).then((res) => {
    if (res.data.data !== undefined) {
      return res.data.data as T;
    }
    throw new Error('响应数据格式错误');
  });
};

/**
 * 封装 PUT 请求
 */
export const put = <T = unknown>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig
): Promise<T> => {
  return request.put<ApiResponse<T>>(url, data, config).then((res) => {
    if (res.data.data !== undefined) {
      return res.data.data as T;
    }
    throw new Error('响应数据格式错误');
  });
};

/**
 * 封装 DELETE 请求
 */
export const del = <T = unknown>(
  url: string,
  config?: AxiosRequestConfig
): Promise<T> => {
  return request.delete<ApiResponse<T>>(url, config).then((res) => {
    if (res.data.data !== undefined) {
      return res.data.data as T;
    }
    throw new Error('响应数据格式错误');
  });
};

export default request;

