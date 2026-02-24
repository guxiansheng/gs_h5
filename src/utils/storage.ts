import { StorageKeys } from '@/types';

/**
 * LocalStorage 工具类
 */
class Storage {
  /**
   * 设置存储项
   */
  setItem<T>(key: StorageKeys, value: T): void {
    try {
      const serializedValue = JSON.stringify(value);
      localStorage.setItem(key, serializedValue);
    } catch (error) {
      console.error('Failed to set item in localStorage:', error);
    }
  }

  /**
   * 获取存储项
   */
  getItem<T>(key: StorageKeys): T | null {
    try {
      const item = localStorage.getItem(key);
      if (item === null) {
        return null;
      }
      return JSON.parse(item) as T;
    } catch (error) {
      console.error('Failed to get item from localStorage:', error);
      return null;
    }
  }

  /**
   * 移除存储项
   */
  removeItem(key: StorageKeys): void {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error('Failed to remove item from localStorage:', error);
    }
  }

  /**
   * 清空所有存储
   */
  clear(): void {
    try {
      localStorage.clear();
    } catch (error) {
      console.error('Failed to clear localStorage:', error);
    }
  }

  /**
   * 获取 Token
   */
  getToken(): string | null {
    return this.getItem<string>(StorageKeys.TOKEN);
  }

  /**
   * 设置 Token
   */
  setToken(token: string): void {
    this.setItem(StorageKeys.TOKEN, token);
  }

  /**
   * 移除 Token
   */
  removeToken(): void {
    this.removeItem(StorageKeys.TOKEN);
    this.removeItem(StorageKeys.REFRESH_TOKEN);
  }
}

export default new Storage();

