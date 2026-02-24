import { get } from '@/utils/request';
import { AnnouncementListResponse } from '@/types';

/**
 * 获取公告列表
 * GET /client/announcement/list
 */
export const getAnnouncementList = async (): Promise<AnnouncementListResponse> => {
  return get<AnnouncementListResponse>('/client/announcement/list');
};
