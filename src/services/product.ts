/**
 * 产品理财服务
 * 提供产品列表、详情和购买的API调用
 */

import { get, post } from '@/utils/request';
import { 
  ProductListResponse, 
  ProductDetail, 
  ProductPurchaseRequest, 
  ProductOrder,
  MyOrdersListResponse,
  MyOrdersRequest
} from '@/types';

/**
 * 获取产品列表
 * @param page 页码
 * @param pageSize 每页数量
 * @returns 产品列表
 */
export const getProductList = async (
  page: number = 1, 
  pageSize: number = 20
): Promise<ProductListResponse> => {
  return await get<ProductListResponse>('/client/product/list', {
    params: { page, pageSize }
  });
};

/**
 * 获取产品详情
 * @param id 产品ID
 * @returns 产品详情
 */
export const getProductDetail = async (id: string): Promise<ProductDetail> => {
  return await get<ProductDetail>(`/client/product/${id}`);
};

/**
 * 购买产品
 * @param data 购买请求数据
 * @returns 订单信息
 */
export const purchaseProduct = async (
  data: ProductPurchaseRequest
): Promise<ProductOrder> => {
  return await post<ProductOrder>('/client/product/purchase', data);
};

/**
 * 获取我的产品订单列表
 * @param params 查询参数（分页、状态筛选）
 * @returns 我的订单列表
 */
export const getMyOrders = async (
  params?: MyOrdersRequest
): Promise<MyOrdersListResponse> => {
  return await get<MyOrdersListResponse>('/client/product/my-orders', {
    params: {
      page: params?.page || 1,
      pageSize: params?.pageSize || 20,
      status: params?.status
    }
  });
};

