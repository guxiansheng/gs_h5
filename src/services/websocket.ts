/**
 * WebSocket 服务管理器
 * 全局单例模式，支持股票实时数据、客服消息、群聊等多种场景
 * 使用 Socket.IO 客户端
 */

import { io, Socket } from 'socket.io-client';
import { 
  StockRealtimeData, 
  StockType, 
  WebSocketConnectionStatus,
  WebSocketError 
} from '@/types';
import config from '@/config';

// WebSocket 服务端地址（使用统一配置）
const WS_URL = config.wsUrl;

// 事件监听器类型定义
type StockUpdateListener = (data: StockRealtimeData) => void;
type StockBatchListener = (data: StockRealtimeData[]) => void;
type StockErrorListener = (error: WebSocketError) => void;
type ConnectionStatusListener = (status: WebSocketConnectionStatus) => void;

// 群聊和客服消息监听器类型
type GroupMessageListener = (data: GroupMessage) => void;
type GroupDeletedListener = (data: GroupDeletedData) => void;
type ServiceMessageListener = (data: ServiceMessage) => void;
type ServiceUnreadListener = (data: ServiceUnreadData) => void;

// 群聊消息数据结构
export interface GroupMessage {
  id: string;
  groupId: string;
  senderId: string;
  senderType: 'user' | 'admin';
  senderNickname: string;
  senderAvatar: string | null;
  messageType: 'text' | 'image';
  content: string;
  sendTimestamp: number;
}

// 群组删除通知数据结构
export interface GroupDeletedData {
  groupId: string;
  timestamp: number;
}

// 客服消息数据结构
export interface ServiceMessage {
  id: string;
  sessionId: string;
  senderId: string;
  senderType: 'user' | 'admin' | 'system';
  senderNickname: string;
  messageType: 'text' | 'image';
  content: string;
  sendTimestamp: number;
}

// 未读消息数据结构
export interface ServiceUnreadData {
  unreadCount: number;
  general?: number;      // 普通客服未读数
  finance?: number;      // 财务客服未读数
}

/**
 * WebSocket 管理器类
 * 单例模式，整个应用只维护一个 WebSocket 连接
 */
class WebSocketManager {
  private static instance: WebSocketManager | null = null;
  private socket: Socket | null = null;
  private connectionStatus: WebSocketConnectionStatus = 'disconnected';
  
  // 当前订阅的股票类型集合
  private stockSubscriptions: Set<StockType> = new Set();
  // 当前订阅的股票代码集合
  private stockSymbolSubscriptions: Set<string> = new Set();
  
  // 事件监听器
  private stockUpdateListeners: Set<StockUpdateListener> = new Set();
  private stockBatchListeners: Set<StockBatchListener> = new Set();
  private stockErrorListeners: Set<StockErrorListener> = new Set();
  private connectionStatusListeners: Set<ConnectionStatusListener> = new Set();
  
  // 群聊和客服消息监听器集合
  private groupMessageListeners: Set<GroupMessageListener> = new Set();
  private groupDeletedListeners: Set<GroupDeletedListener> = new Set();
  private serviceMessageListeners: Set<ServiceMessageListener> = new Set();
  private serviceUnreadListeners: Set<ServiceUnreadListener> = new Set();
  
  // 当前加入的房间
  private currentGroupId: string | null = null;
  private currentUserId: string | null = null;
  private isInServiceRoom: boolean = false;
  
  // 重连相关
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  
  private constructor() {
    // 私有构造函数，确保单例
  }
  
  /**
   * 获取 WebSocket 管理器单例
   */
  public static getInstance(): WebSocketManager {
    if (!WebSocketManager.instance) {
      WebSocketManager.instance = new WebSocketManager();
    }
    return WebSocketManager.instance;
  }
  
  /**
   * 连接 WebSocket 服务器
   */
  public connect(): void {
    if (this.socket?.connected) {
      console.log('[WebSocket] 已经连接，无需重复连接');
      return;
    }
    
    this.updateConnectionStatus('connecting');
    
    this.socket = io(WS_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: this.maxReconnectAttempts,
      reconnectionDelay: this.reconnectDelay,
      timeout: 10000,
    });
    
    this.setupEventListeners();
  }
  
  /**
   * 断开 WebSocket 连接
   */
  public disconnect(): void {
    if (this.socket) {
      // 取消所有订阅
      this.unsubscribeAllStocks();
      
      this.socket.disconnect();
      this.socket = null;
      this.updateConnectionStatus('disconnected');
      console.log('[WebSocket] 已断开连接');
    }
  }
  
  /**
   * 设置 Socket.IO 事件监听
   */
  private setupEventListeners(): void {
    if (!this.socket) return;
    
    // 连接成功
    this.socket.on('connect', () => {
      console.log('[WebSocket] 连接成功, ID:', this.socket?.id);
      this.reconnectAttempts = 0;
      this.updateConnectionStatus('connected');
      
      // 重新订阅之前的订阅内容
      this.resubscribeAll();
    });
    
    // 连接断开
    this.socket.on('disconnect', (reason) => {
      console.log('[WebSocket] 连接断开, 原因:', reason);
      this.updateConnectionStatus('disconnected');
      
      // 如果是服务器主动断开，尝试重连
      if (reason === 'io server disconnect') {
        this.socket?.connect();
      }
    });
    
    // 连接错误
    this.socket.on('connect_error', (error) => {
      console.error('[WebSocket] 连接错误:', error.message);
      this.updateConnectionStatus('error');
      this.reconnectAttempts++;
    });
    
    // 重连尝试
    this.socket.on('reconnect_attempt', (attemptNumber) => {
      console.log(`[WebSocket] 尝试重连 #${attemptNumber}`);
      this.updateConnectionStatus('connecting');
    });
    
    // 重连成功
    this.socket.on('reconnect', () => {
      console.log('[WebSocket] 重连成功');
      this.updateConnectionStatus('connected');
      this.resubscribeAll();
    });
    
    // 重连失败
    this.socket.on('reconnect_failed', () => {
      console.error('[WebSocket] 重连失败');
      this.updateConnectionStatus('error');
    });
    
    // ========== 股票相关事件 ==========
    
    // 单只股票更新
    this.socket.on('stock:update', (data: StockRealtimeData) => {
      this.stockUpdateListeners.forEach(listener => {
        try {
          listener(data);
        } catch (e) {
          console.error('[WebSocket] stock:update 监听器错误:', e);
        }
      });
    });
    
    // 批量股票更新
    this.socket.on('stocks:batch', (dataList: StockRealtimeData[]) => {
      this.stockBatchListeners.forEach(listener => {
        try {
          listener(dataList);
        } catch (e) {
          console.error('[WebSocket] stocks:batch 监听器错误:', e);
        }
      });
    });
    
    // 股票服务错误
    this.socket.on('stock:error', (error: WebSocketError) => {
      console.error('[WebSocket] 股票服务错误:', error.message);
      this.stockErrorListeners.forEach(listener => {
        try {
          listener(error);
        } catch (e) {
          console.error('[WebSocket] stock:error 监听器错误:', e);
        }
      });
    });
    
    // ========== 群聊相关事件 ==========
    
    // 接收群聊消息
    this.socket.on('group:message', (data: GroupMessage) => {
      console.log('[WebSocket] 收到群聊消息:', data);
      this.groupMessageListeners.forEach(listener => {
        try {
          listener(data);
        } catch (e) {
          console.error('[WebSocket] group:message 监听器错误:', e);
        }
      });
    });
    
    // 监听群组删除
    this.socket.on('group:deleted', (data: GroupDeletedData) => {
      console.log('[WebSocket] 群组已删除:', data);
      this.groupDeletedListeners.forEach(listener => {
        try {
          listener(data);
        } catch (e) {
          console.error('[WebSocket] group:deleted 监听器错误:', e);
        }
      });
    });
    
    // ========== 客服消息相关事件 ==========
    
    // 接收客服消息
    this.socket.on('service:message', (data: ServiceMessage) => {
      console.log('[WebSocket] 收到客服消息:', data);
      this.serviceMessageListeners.forEach(listener => {
        try {
          listener(data);
        } catch (e) {
          console.error('[WebSocket] service:message 监听器错误:', e);
        }
      });
    });
    
    // 接收未读消息数
    this.socket.on('service:unread', (data: ServiceUnreadData) => {
      console.log('[WebSocket] 未读消息数更新:', data);
      this.serviceUnreadListeners.forEach(listener => {
        try {
          listener(data);
        } catch (e) {
          console.error('[WebSocket] service:unread 监听器错误:', e);
        }
      });
    });
  }
  
  /**
   * 重新订阅所有内容（重连后调用）
   */
  private resubscribeAll(): void {
    // 重新订阅股票类型
    this.stockSubscriptions.forEach(type => {
      this.socket?.emit('subscribe:stocks', { type });
    });
    
    // 重新订阅具体股票代码
    if (this.stockSymbolSubscriptions.size > 0) {
      this.socket?.emit('subscribe:stocks', Array.from(this.stockSymbolSubscriptions));
    }
    
    // 重新加入群聊房间
    if (this.currentGroupId && this.currentUserId) {
      console.log('[WebSocket] 重连后重新加入群聊房间');
      this.socket?.emit('join:group', { 
        userId: this.currentUserId, 
        groupId: this.currentGroupId 
      });
    }
    
    // 重新加入客服会话房间
    if (this.isInServiceRoom && this.currentUserId) {
      console.log('[WebSocket] 重连后重新加入客服房间');
      this.socket?.emit('join:service', { userId: this.currentUserId });
    }
  }
  
  /**
   * 更新连接状态并通知监听器
   */
  private updateConnectionStatus(status: WebSocketConnectionStatus): void {
    this.connectionStatus = status;
    this.connectionStatusListeners.forEach(listener => {
      try {
        listener(status);
      } catch (e) {
        console.error('[WebSocket] 连接状态监听器错误:', e);
      }
    });
  }
  
  /**
   * 获取当前连接状态
   */
  public getConnectionStatus(): WebSocketConnectionStatus {
    return this.connectionStatus;
  }
  
  /**
   * 检查是否已连接
   */
  public isConnected(): boolean {
    return this.socket?.connected ?? false;
  }
  
  // ========== 股票订阅相关方法 ==========
  
  /**
   * 订阅股票类型（如 crypto、us_stock、hk_stock）
   */
  public subscribeStockType(type: StockType): void {
    if (!this.socket?.connected) {
      console.warn('[WebSocket] 未连接，无法订阅股票类型');
      return;
    }
    
    if (this.stockSubscriptions.has(type)) {
      console.log(`[WebSocket] 已订阅 ${type}，跳过`);
      return;
    }
    
    console.log(`[WebSocket] 订阅股票类型: ${type}`);
    this.socket.emit('subscribe:stocks', { type });
    this.stockSubscriptions.add(type);
  }
  
  /**
   * 取消订阅股票类型
   */
  public unsubscribeStockType(type: StockType): void {
    if (!this.socket?.connected) {
      return;
    }
    
    if (!this.stockSubscriptions.has(type)) {
      return;
    }
    
    console.log(`[WebSocket] 取消订阅股票类型: ${type}`);
    this.socket.emit('unsubscribe:stocks', { type });
    this.stockSubscriptions.delete(type);
  }
  
  /**
   * 订阅指定股票代码
   */
  public subscribeStockSymbols(symbols: string[]): void {
    if (!this.socket?.connected) {
      console.warn('[WebSocket] 未连接，无法订阅股票');
      return;
    }
    
    const newSymbols = symbols.filter(s => !this.stockSymbolSubscriptions.has(s));
    if (newSymbols.length === 0) {
      return;
    }
    
    console.log(`[WebSocket] 订阅股票代码: ${newSymbols.join(', ')}`);
    this.socket.emit('subscribe:stocks', newSymbols);
    newSymbols.forEach(s => this.stockSymbolSubscriptions.add(s));
  }
  
  /**
   * 取消订阅指定股票代码
   */
  public unsubscribeStockSymbols(symbols: string[]): void {
    if (!this.socket?.connected) {
      return;
    }
    
    const existingSymbols = symbols.filter(s => this.stockSymbolSubscriptions.has(s));
    if (existingSymbols.length === 0) {
      return;
    }
    
    console.log(`[WebSocket] 取消订阅股票代码: ${existingSymbols.join(', ')}`);
    this.socket.emit('unsubscribe:stocks', existingSymbols);
    existingSymbols.forEach(s => this.stockSymbolSubscriptions.delete(s));
  }
  
  /**
   * 取消所有股票订阅
   */
  public unsubscribeAllStocks(): void {
    // 取消类型订阅
    this.stockSubscriptions.forEach(type => {
      this.socket?.emit('unsubscribe:stocks', { type });
    });
    this.stockSubscriptions.clear();
    
    // 取消代码订阅
    if (this.stockSymbolSubscriptions.size > 0) {
      this.socket?.emit('unsubscribe:stocks', Array.from(this.stockSymbolSubscriptions));
      this.stockSymbolSubscriptions.clear();
    }
  }
  
  // ========== 事件监听器管理 ==========
  
  /**
   * 添加股票更新监听器
   */
  public onStockUpdate(listener: StockUpdateListener): () => void {
    this.stockUpdateListeners.add(listener);
    return () => this.stockUpdateListeners.delete(listener);
  }
  
  /**
   * 添加批量股票更新监听器
   */
  public onStockBatch(listener: StockBatchListener): () => void {
    this.stockBatchListeners.add(listener);
    return () => this.stockBatchListeners.delete(listener);
  }
  
  /**
   * 添加股票错误监听器
   */
  public onStockError(listener: StockErrorListener): () => void {
    this.stockErrorListeners.add(listener);
    return () => this.stockErrorListeners.delete(listener);
  }
  
  /**
   * 添加连接状态监听器
   */
  public onConnectionStatusChange(listener: ConnectionStatusListener): () => void {
    this.connectionStatusListeners.add(listener);
    return () => this.connectionStatusListeners.delete(listener);
  }
  
  // ========== 群聊相关方法 ==========
  
  /**
   * 加入群聊房间
   */
  public joinGroup(userId: string, groupId: string): void {
    if (!this.socket?.connected) {
      console.warn('[WebSocket] 未连接，无法加入群聊房间');
      return;
    }
    
    // 如果已经在其他群聊中，先离开
    if (this.currentGroupId && this.currentGroupId !== groupId) {
      this.leaveGroup(userId, this.currentGroupId);
    }
    
    console.log(`[WebSocket] 加入群聊房间: ${groupId}`);
    this.socket.emit('join:group', { userId, groupId });
    this.currentGroupId = groupId;
    this.currentUserId = userId;
  }
  
  /**
   * 离开群聊房间
   */
  public leaveGroup(userId: string, groupId: string): void {
    if (!this.socket?.connected) {
      return;
    }
    
    console.log(`[WebSocket] 离开群聊房间: ${groupId}`);
    this.socket.emit('leave:group', { userId, groupId });
    
    if (this.currentGroupId === groupId) {
      this.currentGroupId = null;
    }
  }
  
  /**
   * 添加群聊消息监听器
   */
  public onGroupMessage(listener: GroupMessageListener): () => void {
    this.groupMessageListeners.add(listener);
    return () => this.groupMessageListeners.delete(listener);
  }
  
  /**
   * 添加群组删除监听器
   */
  public onGroupDeleted(listener: GroupDeletedListener): () => void {
    this.groupDeletedListeners.add(listener);
    return () => this.groupDeletedListeners.delete(listener);
  }
  
  // ========== 客服消息相关方法 ==========
  
  /**
   * 加入客服会话房间
   */
  public joinService(userId: string): void {
    if (!this.socket?.connected) {
      console.warn('[WebSocket] 未连接，无法加入客服房间');
      return;
    }
    
    console.log(`[WebSocket] 加入客服会话房间: ${userId}`);
    this.socket.emit('join:service', { userId });
    this.currentUserId = userId;
    this.isInServiceRoom = true;
  }
  
  /**
   * 离开客服会话房间
   */
  public leaveService(userId: string): void {
    if (!this.socket?.connected) {
      return;
    }
    
    console.log(`[WebSocket] 离开客服会话房间: ${userId}`);
    this.socket.emit('leave:service', { userId });
    this.isInServiceRoom = false;
  }
  
  /**
   * 添加客服消息监听器
   */
  public onServiceMessage(listener: ServiceMessageListener): () => void {
    this.serviceMessageListeners.add(listener);
    return () => this.serviceMessageListeners.delete(listener);
  }
  
  /**
   * 添加客服未读消息监听器
   */
  public onServiceUnread(listener: ServiceUnreadListener): () => void {
    this.serviceUnreadListeners.add(listener);
    return () => this.serviceUnreadListeners.delete(listener);
  }
}

// 导出单例实例
export const wsManager = WebSocketManager.getInstance();

export default wsManager;
