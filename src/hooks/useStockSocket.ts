/**
 * useStockSocket - 股票实时数据 WebSocket Hook
 * 用于在 React 组件中订阅和管理股票实时数据
 */

import { useEffect, useState, useCallback, useRef } from 'react';
import { wsManager } from '@/services/websocket';
import { 
  StockRealtimeData, 
  StockType, 
  WebSocketConnectionStatus 
} from '@/types';

interface UseStockSocketOptions {
  /** 是否自动连接 WebSocket（默认 true） */
  autoConnect?: boolean;
  /** 要订阅的股票类型 */
  stockType?: StockType;
  /** 要订阅的股票代码列表 */
  symbols?: string[];
}

interface UseStockSocketReturn {
  /** 股票数据 Map，key 为 symbol */
  stockDataMap: Map<string, StockRealtimeData>;
  /** 连接状态 */
  connectionStatus: WebSocketConnectionStatus;
  /** 是否已连接 */
  isConnected: boolean;
  /** 手动连接 */
  connect: () => void;
  /** 手动断开 */
  disconnect: () => void;
  /** 订阅股票类型 */
  subscribeType: (type: StockType) => void;
  /** 取消订阅股票类型 */
  unsubscribeType: (type: StockType) => void;
  /** 订阅股票代码 */
  subscribeSymbols: (symbols: string[]) => void;
  /** 取消订阅股票代码 */
  unsubscribeSymbols: (symbols: string[]) => void;
  /** 获取股票价格变化方向（用于动画） */
  getPriceDirection: (symbol: string) => 'up' | 'down' | 'unchanged';
}

// 用于追踪价格变化方向
interface PriceChangeRecord {
  prevPrice: number;
  direction: 'up' | 'down' | 'unchanged';
  lastUpdateTime: number;
}

/**
 * 股票 WebSocket Hook
 */
export function useStockSocket(options: UseStockSocketOptions = {}): UseStockSocketReturn {
  const { 
    autoConnect = true, 
    stockType, 
    symbols 
  } = options;
  
  const [stockDataMap, setStockDataMap] = useState<Map<string, StockRealtimeData>>(new Map());
  const [connectionStatus, setConnectionStatus] = useState<WebSocketConnectionStatus>(
    wsManager.getConnectionStatus()
  );
  
  // 追踪价格变化方向
  const priceChangeMapRef = useRef<Map<string, PriceChangeRecord>>(new Map());
  
  // 更新单只股票数据
  const handleStockUpdate = useCallback((data: StockRealtimeData) => {
    setStockDataMap(prev => {
      const newMap = new Map(prev);
      const prevData = newMap.get(data.symbol);
      
      // 如果 priceChange 为 0，保留之前的涨跌幅数据
      let mergedData = data;
      if (data.priceChange === 0 && prevData && prevData.changePercent !== 0) {
        // 保留旧的涨跌幅，但使用新的价格和时间戳
        mergedData = {
          ...data,
          priceChange: prevData.priceChange,      // 保留旧值
          changePercent: prevData.changePercent   // 保留旧值
          // currentPrice 使用新值
          // updatedAt 使用新值
        };
      }
      
      // 记录价格变化方向（用于动画）
      if (prevData) {
        const direction = data.currentPrice > prevData.currentPrice 
          ? 'up' 
          : data.currentPrice < prevData.currentPrice 
            ? 'down' 
            : 'unchanged';
        
        priceChangeMapRef.current.set(data.symbol, {
          prevPrice: prevData.currentPrice,
          direction,
          lastUpdateTime: Date.now()
        });
      }
      
      newMap.set(data.symbol, mergedData);
      return newMap;
    });
  }, []);
  
  // 批量更新股票数据
  const handleStockBatch = useCallback((dataList: StockRealtimeData[]) => {
    setStockDataMap(prev => {
      const newMap = new Map(prev);
      
      dataList.forEach(data => {
        const prevData = newMap.get(data.symbol);
        
        // 如果 priceChange 为 0，保留之前的涨跌幅数据
        let mergedData = data;
        if (data.priceChange === 0 && prevData && prevData.changePercent !== 0) {
          // 保留旧的涨跌幅，但使用新的价格和时间戳
          mergedData = {
            ...data,
            priceChange: prevData.priceChange,      // 保留旧值
            changePercent: prevData.changePercent   // 保留旧值
          };
        }
        
        // 记录价格变化方向（用于动画）
        if (prevData) {
          const direction = data.currentPrice > prevData.currentPrice 
            ? 'up' 
            : data.currentPrice < prevData.currentPrice 
              ? 'down' 
              : 'unchanged';
          
          priceChangeMapRef.current.set(data.symbol, {
            prevPrice: prevData.currentPrice,
            direction,
            lastUpdateTime: Date.now()
          });
        }
        
        newMap.set(data.symbol, mergedData);
      });
      
      return newMap;
    });
  }, []);
  
  // 处理连接状态变化
  const handleConnectionChange = useCallback((status: WebSocketConnectionStatus) => {
    setConnectionStatus(status);
  }, []);
  
  // 获取价格变化方向（用于触发动画）
  const getPriceDirection = useCallback((symbol: string): 'up' | 'down' | 'unchanged' => {
    const record = priceChangeMapRef.current.get(symbol);
    if (!record) return 'unchanged';
    
    // 只在 2 秒内的变化有效（用于动画）
    const isRecent = Date.now() - record.lastUpdateTime < 2000;
    return isRecent ? record.direction : 'unchanged';
  }, []);
  
  // 连接
  const connect = useCallback(() => {
    wsManager.connect();
  }, []);
  
  // 断开
  const disconnect = useCallback(() => {
    wsManager.disconnect();
  }, []);
  
  // 订阅股票类型
  const subscribeType = useCallback((type: StockType) => {
    wsManager.subscribeStockType(type);
  }, []);
  
  // 取消订阅股票类型
  const unsubscribeType = useCallback((type: StockType) => {
    wsManager.unsubscribeStockType(type);
  }, []);
  
  // 订阅股票代码
  const subscribeSymbols = useCallback((symbolList: string[]) => {
    wsManager.subscribeStockSymbols(symbolList);
  }, []);
  
  // 取消订阅股票代码
  const unsubscribeSymbols = useCallback((symbolList: string[]) => {
    wsManager.unsubscribeStockSymbols(symbolList);
  }, []);
  
  // 初始化：设置事件监听器
  useEffect(() => {
    const unsubscribeUpdate = wsManager.onStockUpdate(handleStockUpdate);
    const unsubscribeBatch = wsManager.onStockBatch(handleStockBatch);
    const unsubscribeStatus = wsManager.onConnectionStatusChange(handleConnectionChange);
    
    // 自动连接
    if (autoConnect && !wsManager.isConnected()) {
      wsManager.connect();
    }
    
    return () => {
      unsubscribeUpdate();
      unsubscribeBatch();
      unsubscribeStatus();
    };
  }, [autoConnect, handleStockUpdate, handleStockBatch, handleConnectionChange]);
  
  // 处理股票类型订阅
  useEffect(() => {
    if (!stockType || connectionStatus !== 'connected') return;
    
    wsManager.subscribeStockType(stockType);
    
    return () => {
      wsManager.unsubscribeStockType(stockType);
    };
  }, [stockType, connectionStatus]);
  
  // 处理股票代码订阅
  useEffect(() => {
    if (!symbols || symbols.length === 0 || connectionStatus !== 'connected') return;
    
    wsManager.subscribeStockSymbols(symbols);
    
    return () => {
      wsManager.unsubscribeStockSymbols(symbols);
    };
  }, [symbols, connectionStatus]);
  
  return {
    stockDataMap,
    connectionStatus,
    isConnected: connectionStatus === 'connected',
    connect,
    disconnect,
    subscribeType,
    unsubscribeType,
    subscribeSymbols,
    unsubscribeSymbols,
    getPriceDirection
  };
}

/**
 * 用于单只股票详情页的 Hook
 * 订阅单只股票的实时数据
 */
export function useStockRealtimeData(symbol: string | undefined) {
  const { stockDataMap, isConnected, subscribeSymbols, unsubscribeSymbols, getPriceDirection } = useStockSocket({
    autoConnect: true
  });
  
  const [realtimeData, setRealtimeData] = useState<StockRealtimeData | null>(null);
  const [priceDirection, setPriceDirection] = useState<'up' | 'down' | 'unchanged'>('unchanged');
  const [animationKey, setAnimationKey] = useState(0);
  const prevPriceRef = useRef<number | null>(null);
  
  // 订阅股票
  useEffect(() => {
    if (!symbol || !isConnected) return;
    
    subscribeSymbols([symbol]);
    
    return () => {
      unsubscribeSymbols([symbol]);
    };
  }, [symbol, isConnected, subscribeSymbols, unsubscribeSymbols]);
  
  // 更新实时数据
  useEffect(() => {
    if (!symbol) return;
    
    const data = stockDataMap.get(symbol);
    if (data) {
      const prevPrice = prevPriceRef.current;
      
      // 检测价格变化
      if (prevPrice !== null && prevPrice !== data.currentPrice) {
        // 价格有变化，更新方向和动画 key
        const direction = data.currentPrice > prevPrice ? 'up' : 'down';
        setPriceDirection(direction);
        setAnimationKey(prev => prev + 1);
        
        // 0.5秒后重置方向（动画结束）
        const timer = setTimeout(() => {
          setPriceDirection('unchanged');
        }, 500);
        
        // 保存清理函数
        prevPriceRef.current = data.currentPrice;
        setRealtimeData(data);
        return () => clearTimeout(timer);
      }
      
      prevPriceRef.current = data.currentPrice;
      setRealtimeData(data);
    }
  }, [symbol, stockDataMap, getPriceDirection]);
  
  return {
    realtimeData,
    priceDirection,
    animationKey,
    isConnected
  };
}

export default useStockSocket;
