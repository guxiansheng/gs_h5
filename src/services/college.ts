import { get } from '@/utils/request';
import { Video, VideoListResponse, Broadcast, VideoCategory } from '@/types';

/**
 * 获取学习视频列表
 * @param params - 查询参数
 * @returns 视频列表响应
 */
export const getVideos = async (params?: {
  page?: number;
  pageSize?: number;
  category?: VideoCategory;
}): Promise<VideoListResponse> => {
  return get<VideoListResponse>('/client/college/videos', {
    params,
  });
};

/**
 * 获取视频详情
 * @param videoId - 视频ID
 * @returns 视频详情
 */
export const getVideoDetail = async (videoId: string): Promise<Video> => {
  return get<Video>(`/client/college/videos/${videoId}`);
};

/**
 * 获取最新的直播预告
 * @returns 直播预告信息，如果没有则返回null
 */
export const getLatestBroadcast = async (): Promise<Broadcast | null> => {
  return get<Broadcast | null>('/client/college/broadcasts/latest');
};

/**
 * 获取直播详情
 * @param broadcastId - 直播ID
 * @returns 直播详情
 */
export const getBroadcastDetail = async (broadcastId: string): Promise<Broadcast> => {
  return get<Broadcast>(`/client/college/broadcasts/${broadcastId}`);
};





