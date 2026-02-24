/**
 * 股票数据服务
 * 提供股票列表和详情的API调用
 */

import { get } from '@/utils/request';
import { StockData, StockDetailResponse, StockType } from '@/types';

/**
 * 获取股票列表（含1日K线数据）
 * @param stockType 股票类型（us_stock-美股, hk_stock-港股, crypto-数字货币）
 * @returns 股票列表
 */
export const getStockList = async (stockType: StockType): Promise<StockData[]> => {
  return await get<StockData[]>('/client/stock/list', {
    params: { stockType }
  });
};

/**
 * 获取股票详情（含图表数据）
 * @param configId 股票配置ID
 * @returns 股票详情
 */
export const getStockDetail = async (configId: string): Promise<StockDetailResponse> => {
  return await get<StockDetailResponse>(`/client/stock/detail/${configId}`);
};





