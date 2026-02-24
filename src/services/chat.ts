import { get, post, put } from '@/utils/request';

export interface ChatMessage {
  id: string;
  senderId: string;
  senderType: string;
  senderNickname: string;
  senderAvatar: string | null;
  messageType: 'text' | 'image';
  content: string;
  sendTimestamp: number | string;
  createdAt?: string; // Add optional createdAt field
}

export interface SendMessageRequest {
  messageType: 'text' | 'image';
  content: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answerType?: string;
  answerContent?: string;
  sort?: number;
}

export interface ChatGroup {
  id: string;
  name: string;
  description: string;
  avatar: string | null;
  inviteCode: string;
  creatorId: string;
  creatorNickname: string;
  memberCount: number;
  maxMembers: number;
  myRole: 'creator' | 'member';
  joinedAt: string;
  status: string;
  createdAt: string;
}

/**
 * 未读消息数量响应
 */
export interface UnreadCountResponse {
  unreadCount: number;  // 总未读数（向后兼容）
  general: number;      // 普通客服未读数
  finance: number;      // 财务客服未读数
}

/**
 * 获取未读消息数量
 */
export const getUnreadCount = (): Promise<UnreadCountResponse> => {
  return get<UnreadCountResponse>('/client/chat/service/unread-count');
};

/**
 * 获取我的群聊列表
 */
export const getMyGroups = (): Promise<ChatGroup[]> => {
  return get<{ list: ChatGroup[] }>('/client/chat-group/my-groups')
    .then(res => res.list || []);
};

/**
 * 获取群聊消息列表
 */
export const getGroupMessages = (groupId: string, lastTimestamp?: number): Promise<ChatMessage[]> => {
  const url = lastTimestamp 
    ? `/client/chat-group/${groupId}/messages?lastTimestamp=${lastTimestamp}`
    : `/client/chat-group/${groupId}/messages`;
  return get<ChatMessage[]>(url);
};

/**
 * 发送群聊消息
 */
export const sendGroupMessage = (groupId: string, data: SendMessageRequest): Promise<ChatMessage> => {
  return post<ChatMessage>(`/client/chat-group/${groupId}/send`, data);
};

// ================= 客服聊天 API =================

/**
 * 初始化客服会话响应
 */
export interface InitServiceChatResponse {
  sessionId: string;
  userId: string;
  userNickname: string;
  userAvatar: string | null;
  userUnreadCount: number;
  status: string;
  messages?: ChatMessage[];
}

/**
 * 初始化客服会话
 */
export const initServiceChat = (): Promise<InitServiceChatResponse> => {
  return get<InitServiceChatResponse>('/client/chat/service/init?type=general');
};

/**
 * 获取客服消息列表
 */
export const getServiceMessages = (): Promise<ChatMessage[]> => {
  return get<any>('/client/chat/service/messages?type=general').then(res => {
    if (Array.isArray(res)) return res;
    if (res && Array.isArray(res.list)) return res.list;
    return [];
  });
};

/**
 * 标记客服消息已读
 */
export const readServiceMessages = (): Promise<void> => {
  return put('/client/chat/service/read?type=general');
};

/**
 * 发送客服消息
 */
export const sendServiceMessage = (data: SendMessageRequest): Promise<ChatMessage> => {
  return post<ChatMessage>('/client/chat/service/send', { ...data, type: 'general' });
};

/**
 * 获取FAQ列表
 */
export const getFaqList = (): Promise<FaqItem[]> => {
  return get<{ list: FaqItem[] }>('/client/chat/faq/list').then(res => res.list || []);
};

/**
 * 点击FAQ
 */
export const clickFaq = (id: string): Promise<void> => {
  return post(`/client/chat/faq/click/${id}`, { type: 'general' });
};

// ================= 财务客服聊天 API =================

/**
 * 初始化财务客服会话
 */
export const initFinanceServiceChat = (): Promise<InitServiceChatResponse> => {
  return get<InitServiceChatResponse>('/client/chat/service/init?type=finance');
};

/**
 * 获取财务客服消息列表
 */
export const getFinanceServiceMessages = (): Promise<ChatMessage[]> => {
  return get<any>('/client/chat/service/messages?type=finance').then(res => {
    if (Array.isArray(res)) return res;
    if (res && Array.isArray(res.list)) return res.list;
    return [];
  });
};

/**
 * 标记财务客服消息已读
 */
export const readFinanceServiceMessages = (): Promise<void> => {
  return put('/client/chat/service/read?type=finance');
};

/**
 * 发送财务客服消息
 */
export const sendFinanceServiceMessage = (data: SendMessageRequest): Promise<ChatMessage> => {
  return post<ChatMessage>('/client/chat/service/send', { ...data, type: 'finance' });
};

/**
 * 点击财务客服FAQ
 */
export const clickFinanceFaq = (id: string): Promise<void> => {
  return post(`/client/chat/faq/click/${id}`, { type: 'finance' });
};

/**
 * 创建群组请求
 */
export interface CreateGroupRequest {
  name: string;
}

/**
 * 创建群组
 */
export const createGroup = (data: CreateGroupRequest): Promise<ChatGroup> => {
  return post<ChatGroup>('/client/chat-group/create', data);
};

/**
 * 加入群聊请求
 */
export interface JoinGroupRequest {
  inviteCode: string;
}

/**
 * 加入群聊
 */
export const joinGroup = (data: JoinGroupRequest): Promise<ChatGroup> => {
  return post<ChatGroup>('/client/chat-group/join', data);
};

/**
 * 上传图片
 */
export interface UploadImageResponse {
  url: string;
}

export const uploadImage = (
  file: File,
  onProgress?: (progress: number) => void
): Promise<UploadImageResponse> => {
  const formData = new FormData();
  formData.append('file', file);

  return post<UploadImageResponse>('/client/tool/upload-image', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: (progressEvent) => {
      if (progressEvent.total && onProgress) {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(progress);
      }
    },
  });
};

// ================= 群组管理 API =================

/**
 * 群组详情响应
 */
export interface GroupInfo {
  id: string;
  name: string;
  description: string;
  avatar: string | null;
  inviteCode: string;
  creatorId: string;
  creatorNickname: string;
  memberCount: number;
  maxMembers: number;
  status: string;
  isMuted: boolean;
  myRole: 'creator' | 'admin' | 'moderator' | 'member';
  joinedAt: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * 获取群组详情
 */
export const getGroupInfo = (groupId: string): Promise<GroupInfo> => {
  return get<GroupInfo>(`/client/chat-group/${groupId}/info`);
};

/**
 * 踢出群成员请求
 */
export interface KickMemberRequest {
  targetUserId: string;
}

/**
 * 踢出群成员响应
 */
export interface KickMemberResponse {
  groupId: string;
  kickedUserId: string;
  kickedUserNickname: string;
  message: string;
}

/**
 * 踢出群成员
 */
export const kickGroupMember = (groupId: string, data: KickMemberRequest): Promise<KickMemberResponse> => {
  return post<KickMemberResponse>(`/client/chat-group/${groupId}/kick`, data);
};

/**
 * 设置群组禁言状态请求
 */
export interface SetGroupMuteRequest {
  isMuted: boolean;
}

/**
 * 设置群组禁言状态响应
 */
export interface SetGroupMuteResponse {
  groupId: string;
  isMuted: boolean;
  message: string;
}

/**
 * 设置群组禁言状态
 */
export const setGroupMute = (groupId: string, data: SetGroupMuteRequest): Promise<SetGroupMuteResponse> => {
  return post<SetGroupMuteResponse>(`/client/chat-group/${groupId}/mute`, data);
};
