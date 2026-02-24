import { get, post } from '@/utils/request';
import { UserInfo, ChangePasswordRequest, BindPhoneRequest, UpdateNicknameRequest } from '@/types';

/**
 * 获取当前用户信息
 * GET /client/user/me
 */
export const getCurrentUser = async (): Promise<UserInfo> => {
  return get<UserInfo>('/client/user/me');
};

/**
 * 修改密码
 * POST /client/user/change-password
 */
export const changePassword = async (data: ChangePasswordRequest): Promise<null> => {
  return post<null>('/client/user/change-password', data);
};

/**
 * 绑定手机号
 * POST /client/user/bind-phone
 */
export const bindPhone = async (data: BindPhoneRequest): Promise<null> => {
  return post<null>('/client/user/bind-phone', data);
};

/**
 * 修改昵称
 * POST /client/user/update-nickname
 */
export const updateNickname = async (data: UpdateNicknameRequest): Promise<null> => {
  return post<null>('/client/user/update-nickname', data);
};