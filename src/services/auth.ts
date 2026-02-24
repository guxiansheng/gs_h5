import { get, post } from '@/utils/request';
import { 
  AuthResponse, 
  LoginRequest, 
  RegisterRequest,
  UserInfo, 
  CaptchaResponse,
  RefreshTokenRequest,
  RefreshTokenResponse 
} from '@/types';
import storage from '@/utils/storage';
import { StorageKeys } from '@/types';

/**
 * 获取验证码
 */
export const getCaptcha = async (): Promise<CaptchaResponse> => {
  return await get<CaptchaResponse>('/client/auth/captcha');
};

/**
 * 用户注册
 */
export const register = async (data: RegisterRequest): Promise<AuthResponse> => {
  const response = await post<AuthResponse>('/client/auth/register', data);
  
  // 保存 Token 和用户信息
  if (response.token) {
    storage.setToken(response.token);
  }
  if (response.refreshToken) {
    storage.setItem(StorageKeys.REFRESH_TOKEN, response.refreshToken);
  }
  if (response.user) {
    storage.setItem(StorageKeys.USER_INFO, response.user);
  }
  
  return response;
};

/**
 * 用户登录
 */
export const login = async (data: LoginRequest): Promise<AuthResponse> => {
  const response = await post<AuthResponse>('/client/auth/login', data);
  
  // 保存 Token 和用户信息
  if (response.token) {
    storage.setToken(response.token);
  }
  if (response.refreshToken) {
    storage.setItem(StorageKeys.REFRESH_TOKEN, response.refreshToken);
  }
  if (response.user) {
    storage.setItem(StorageKeys.USER_INFO, response.user);
  }
  
  return response;
};

/**
 * 用户登出
 */
export const logout = (): void => {
  // 清除所有本地存储
  storage.clear();
};

/**
 * 获取当前用户信息
 */
export const getCurrentUser = async (): Promise<UserInfo> => {
  const userInfo = await get<UserInfo>('/client/user/me');
  
  // 更新本地存储的用户信息
  if (userInfo) {
    storage.setItem(StorageKeys.USER_INFO, userInfo);
  }
  
  return userInfo;
};

/**
 * 刷新 Token
 */
export const refreshToken = async (): Promise<string> => {
  const refreshToken = storage.getItem<string>(StorageKeys.REFRESH_TOKEN);
  if (!refreshToken) {
    throw new Error('没有刷新令牌');
  }
  
  const response = await post<RefreshTokenResponse>(
    '/client/auth/refresh', 
    { refreshToken } as RefreshTokenRequest
  );
  
  storage.setToken(response.token);
  return response.token;
};

/**
 * 检查是否已登录
 */
export const isAuthenticated = (): boolean => {
  return !!storage.getToken();
};

/**
 * 获取本地存储的用户信息
 */
export const getStoredUserInfo = (): UserInfo | null => {
  return storage.getItem<UserInfo>(StorageKeys.USER_INFO);
};

