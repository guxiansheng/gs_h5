/**
 * 应用配置
 * 统一管理服务端地址（API 和 WebSocket 共用）
 */

/**
 * 获取服务端基础地址
 */
const getServerUrl = (): string => {
  // 优先使用环境变量
  if (import.meta.env.VITE_SERVER_URL) {
    return import.meta.env.VITE_SERVER_URL;
  }
  
  // 根据环境返回对应地址
  return import.meta.env.PROD 
    ? 'https://api.apexhorizonai.com' 
    : 'http://localhost:3005';
};

/**
 * 应用配置对象
 */
export const config = {
  /** 服务端基础地址 */
  serverUrl: getServerUrl(),
  
  /** API 基础地址 */
  get apiBaseUrl(): string {
    return `${this.serverUrl}/api/v1`;
  },
  
  /** WebSocket 地址（生产环境自动转换为 wss） */
  get wsUrl(): string {
    const url = this.serverUrl;
    if (import.meta.env.PROD) {
      return url.replace('https://', 'wss://').replace('http://', 'ws://');
    }
    return url;
  },
};

export default config;
