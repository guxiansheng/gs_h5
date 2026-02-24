import { get, post } from '@/utils/request';
import { 
  AssetInfo, 
  AssetDetailListRequest, 
  AssetDetailListResponse,
  Blockchain,
  CreateRechargeOrderRequest,
  RechargeOrder,
  RechargeOrderDetail,
  PendingRechargeOrder,
  RechargeOrderListRequest,
  RechargeOrderListResponse,
  CreateCashRechargeRequest,
  CashRechargeOrder,
  CashRechargeListRequest,
  CashRechargeListResponse,
  WithdrawFeeRequest,
  WithdrawFeeResponse,
  CreateWithdrawOrderRequest,
  WithdrawOrder,
  WithdrawOrderListRequest,
  WithdrawOrderListResponse,
  CashWithdrawFeeRequest,
  CashWithdrawFeeResponse,
  CreateCashWithdrawRequest,
  CashWithdrawOrder,
  CashWithdrawListRequest,
  CashWithdrawListResponse
} from '@/types';

/**
 * 获取用户资产信息
 * GET /client/asset/info
 */
export const getAssetInfo = async (): Promise<AssetInfo> => {
  return get<AssetInfo>('/client/asset/info');
};

/**
 * 获取资产明细列表
 * GET /client/asset-detail/list
 */
export const getAssetDetailList = async (params?: AssetDetailListRequest): Promise<AssetDetailListResponse> => {
  return get<AssetDetailListResponse>('/client/asset-detail/list', { params });
};

/**
 * 获取收款区块链列表（仅活跃）
 * GET /client/asset/blockchains
 */
export const getBlockchainList = async (): Promise<Blockchain[]> => {
  return get<Blockchain[]>('/client/asset/blockchains');
};

/**
 * 创建充值订单
 * POST /client/asset/recharge
 */
export const createRechargeOrder = async (data: CreateRechargeOrderRequest): Promise<RechargeOrder> => {
  return post<RechargeOrder>('/client/asset/recharge', data);
};

/**
 * 获取未完成的充值订单
 * GET /client/asset/recharge/pending
 */
export const getPendingRechargeOrder = async (): Promise<PendingRechargeOrder | null> => {
  return get<PendingRechargeOrder | null>('/client/asset/recharge/pending');
};

/**
 * 获取充值订单详情
 * GET /client/asset/recharge/{id}
 */
export const getRechargeOrderDetail = async (id: string): Promise<RechargeOrderDetail> => {
  return get<RechargeOrderDetail>(`/client/asset/recharge/${id}`);
};

/**
 * 获取充值订单记录列表
 * GET /client/asset/recharge/list
 */
export const getRechargeOrderList = async (params?: RechargeOrderListRequest): Promise<RechargeOrderListResponse> => {
  return get<RechargeOrderListResponse>('/client/asset/recharge/list', { params });
};

/**
 * 创建现金充值订单
 * POST /client/asset/cash-recharge
 */
export const createCashRechargeOrder = async (data: CreateCashRechargeRequest): Promise<CashRechargeOrder> => {
  return post<CashRechargeOrder>('/client/asset/cash-recharge', data);
};

/**
 * 获取现金充值记录列表
 * GET /client/asset/cash-recharge/list
 */
export const getCashRechargeList = async (params?: CashRechargeListRequest): Promise<CashRechargeListResponse> => {
  return get<CashRechargeListResponse>('/client/asset/cash-recharge/list', { params });
};

/**
 * 查询提现手续费
 * GET /client/asset/withdraw/fee
 */
export const getWithdrawFee = async (params: WithdrawFeeRequest): Promise<WithdrawFeeResponse> => {
  return get<WithdrawFeeResponse>('/client/asset/withdraw/fee', { params });
};

/**
 * 创建提现订单
 * POST /client/asset/withdraw
 */
export const createWithdrawOrder = async (data: CreateWithdrawOrderRequest): Promise<WithdrawOrder> => {
  return post<WithdrawOrder>('/client/asset/withdraw', data);
};

/**
 * 获取提现订单记录列表
 * GET /client/asset/withdraw/list
 */
export const getWithdrawOrderList = async (params?: WithdrawOrderListRequest): Promise<WithdrawOrderListResponse> => {
  return get<WithdrawOrderListResponse>('/client/asset/withdraw/list', { params });
};

/**
 * 获取现金提现手续费配置
 * GET /client/asset/cash-withdrawal/fee
 */
export const getCashWithdrawFee = async (params?: CashWithdrawFeeRequest): Promise<CashWithdrawFeeResponse> => {
  return get<CashWithdrawFeeResponse>('/client/asset/cash-withdrawal/fee', { params });
};

/**
 * 创建现金提现订单
 * POST /client/asset/cash-withdrawal
 */
export const createCashWithdrawOrder = async (data: CreateCashWithdrawRequest): Promise<CashWithdrawOrder> => {
  return post<CashWithdrawOrder>('/client/asset/cash-withdrawal', data);
};

/**
 * 获取现金提现记录列表
 * GET /client/asset/cash-withdrawal/list
 */
export const getCashWithdrawList = async (params?: CashWithdrawListRequest): Promise<CashWithdrawListResponse> => {
  return get<CashWithdrawListResponse>('/client/asset/cash-withdrawal/list', { params });
};
