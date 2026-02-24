import { get } from '@/utils/request';
import { 
  InviteInfoResponse, 
  PromotionDataResponse,
  InviteMemberListResponse,
  InviteMemberListRequest,
  UserTeamStats
} from '@/types';

/**
 * 获取我的邀请信息
 * GET /client/invite/info
 */
export const getInviteInfo = async (): Promise<InviteInfoResponse> => {
  return get<InviteInfoResponse>('/client/invite/info');
};

/**
 * 获取我的推广数据
 * GET /client/invite/promotion-data
 */
export const getPromotionData = async (): Promise<PromotionDataResponse> => {
  return get<PromotionDataResponse>('/client/invite/promotion-data');
};

/**
 * 获取直推用户列表
 * GET /client/invite/direct-list
 */
export const getDirectList = async (params?: InviteMemberListRequest): Promise<InviteMemberListResponse> => {
  return get<InviteMemberListResponse>('/client/invite/direct-list', { params });
};

/**
 * 获取团队用户列表
 * GET /client/invite/team-list
 */
export const getTeamList = async (params?: InviteMemberListRequest): Promise<InviteMemberListResponse> => {
  return get<InviteMemberListResponse>('/client/invite/team-list', { params });
};

/**
 * 获取指定用户的团队统计数据
 * GET /client/invite/user-team-stats/{userId}
 */
export const getUserTeamStats = async (userId: string): Promise<UserTeamStats> => {
  return get<UserTeamStats>(`/client/invite/user-team-stats/${userId}`);
};

