// 用户信息类型
export interface UserInfo {
  id: string;
  username: string;
  nickname: string;
  email: string | null;
  phone: string | null;
  avatar: string | null;
  role: string;
  status: string;
  vipLevel: number;
  tempVipLevel: number;
  tempVipExpiresAt: string | null;
  effectiveVipLevel: number;
  inviteCode: string;
  inviterId: string | null;
  inviteLevel: number;
  directInvitesCount: number;
  totalInvitesCount: number;
  contributionValue: number;
  lastLoginAt: string | null;
  lastLoginIp: string | null;
  createdAt: string;
  updatedAt: string;
}

// JWT Token 响应
export interface AuthResponse {
  user: UserInfo;
  token: string;
  refreshToken: string;
}

// API 响应基础类型
export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: string[];
}

// 验证码响应
export interface CaptchaResponse {
  id: string;
  svg: string;
  image: string;
}

// 登录请求
export interface LoginRequest {
  username: string;
  password: string;
  captchaId: string;
  captchaCode: string;
}

// 注册请求
export interface RegisterRequest {
  username: string;
  password: string;
  inviteCode: string;
  captchaId: string;
  captchaCode: string;
}

// Token 刷新请求
export interface RefreshTokenRequest {
  refreshToken: string;
}

// Token 刷新响应
export interface RefreshTokenResponse {
  token: string;
}

// 路由配置类型
export interface RouteConfig {
  path: string;
  name: string;
  icon: string;
  showInTabbar: boolean;
}

// 资产信息类型
export interface AssetInfo {
  id: string;
  userId: string;
  totalAsset: number;
  availableAsset: number;
  frozenAsset: number;
  totalFinancialIncome: number;
  yesterdayFinancialIncome: number;
  totalPromotionIncome: number;
  yesterdayPromotionIncome: number;
  createdAt: string;
  updatedAt: string;
}

// LocalStorage 键名
export enum StorageKeys {
  TOKEN = 'gs_token',
  REFRESH_TOKEN = 'gs_refresh_token',
  USER_INFO = 'gs_user_info',
  IS_PRIVACY_MODE = 'gs_is_privacy_mode',
}

// 股票类型枚举
export type StockType = 'us_stock' | 'hk_stock' | 'crypto';

// K线图表数据点
export interface ChartDataPoint {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

// 图表数据
export interface ChartData {
  id: string;
  configId: string;
  stockCode: string;
  timePeriod: string;
  chartData: ChartDataPoint[];
  startTime: string;
  endTime: string;
  dataPoints: number;
}

// 股票数据
export interface StockData {
  id: string;
  configId: string;
  stockCode: string;
  stockName: string;
  symbol: string;
  currentPrice: number;
  priceChange: number;
  changePercent: number;
  high24h: number;
  low24h: number;
  volume: number;
  marketCap: number;
  amplitude: number;
  chart1D: ChartData;
}

// 股票配置
export interface StockConfig {
  id: string;
  stockCode: string;
  stockName: string;
  stockType: StockType;
}

// 股票最新数据
export interface StockLatestData {
  currentPrice: number;
  priceChange: number;
  changePercent: number;
}

// 股票详情响应
export interface StockDetailResponse {
  config: StockConfig;
  latestData: StockLatestData;
  charts: {
    '1H': ChartData;
    '1D': ChartData;
    '1W': ChartData;
    '1M': ChartData;
    '1Y': ChartData;
  };
}

// 产品信息
export interface Product {
  id: string;
  productName: string;
  slogan: string;
  dailyRate: number;
  displayDailyRate: string; // 显示收益率（前端展示用，如"0.8%-1.2%"）
  cycleDays: number;
  estimatedReturnRate: number;
  displayEstimatedEarnings: string; // 显示预估收益（前端展示用，如"24.50"）
  price: number;
  purchaseLimit: number;
  tags: string[];
  soldCount: number;
  status: string;
  createdAt: string;
}

// 产品详情
export interface ProductDetail extends Product {
  productDetail: string;
  productRights: string;
  displayEstimatedEarnings: string; // 显示预估收益（前端展示用，如"24.50"）
  sort: number;
}

// 产品列表响应
export interface ProductListResponse {
  list: Product[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// 购买产品请求
export interface ProductPurchaseRequest {
  productId: string;
  quantity: number;
  password: string;
}

// 产品订单
export interface ProductOrder {
  id: string;
  orderNo: string;
  userId: string;
  productId: string;
  quantity: number;
  purchaseAmount: number;
  purchaseCycleDays: number;
  totalIncome: number;
  settlementCount: number;
  expireAt: string;
  status: string;
  createdAt: string;
  product: {
    id: string;
    productName: string;
    price: number;
    dailyRate: number;
  };
}

// 我的订单项（含产品信息）
export interface MyOrderItem {
  id: string;
  orderNo: string;
  product: {
    id: string;
    productName: string;
    slogan: string;
    dailyRate: number;
    tags: string[];
  };
  quantity: number;
  purchaseAmount: number;
  totalIncome: number;
  settlementCount: number;
  purchaseCycleDays: number;
  expireAt: string;
  status: 'active' | 'completed';
  createdAt: string;
}

// 我的订单列表请求参数
export interface MyOrdersRequest {
  page?: number;
  pageSize?: number;
  status?: 'active' | 'completed';
}

// 我的订单列表响应
export interface MyOrdersListResponse {
  list: MyOrderItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// 视频分类枚举
export type VideoCategory = 'recommended' | 'market_outlook' | 'trading_tutorial';

// 视频课程
export interface Video {
  id: string;
  title: string;
  coverUrl: string;
  description: string;
  duration: number; // 秒
  videoUrl: string;
  category: VideoCategory;
  playCount: number;
  createdAt: string;
}

// 视频列表响应
export interface VideoListResponse {
  list: Video[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// 直播状态枚举
export type BroadcastStatus = 'not_started' | 'in_progress' | 'ended';

// 直播预告
export interface Broadcast {
  id: string;
  title: string;
  coverUrl: string;
  description: string;
  liveTime: string;
  status: BroadcastStatus;
  rtmpUrl: string;
  playUrl: string;
  viewerCount: number;
  createdAt: string;
}

// 推广数据 - VIP薪资
export interface VipSalaryData {
  totalIncome: number;
  vipLevel: number;            // VIP等级
  effectiveVipLevel: number;   // 有效VIP等级
}

// 推广数据 - 直推奖励
export interface DirectRewardData {
  totalIncome: number;
  invitesCount: number;
  effectiveCount: number;      // 直推有效人数
  totalProductValue: number;   // 直推总持仓
}

// 推广数据 - 团队奖励
export interface TeamRewardData {
  totalIncome: number;
  invitesCount: number;
  effectiveCount: number;      // 团队有效人数
  totalProductValue: number;   // 团队总持仓
}

// 推广数据响应
export interface PromotionDataResponse {
  vipSalary: VipSalaryData;
  directReward: DirectRewardData;
  teamReward: TeamRewardData;
}

// 邀请信息响应
export interface InviteInfoResponse {
  inviteCode: string;
  vipLevel: number;
  effectiveVipLevel: number;
  totalPromotionIncome: number;
  yesterdayPromotionIncome: number;
}

// 邀请成员信息
export interface InviteMember {
  userId: string;
  avatar: string;
  nickname: string;
  vipLevel: number;
  effectiveVipLevel: number;
  level: number;
  registeredAt: string;
  contribution: number;
  personalHoldings: number;
  personalDayCount: number;
  personalWeekCount: number;
  personalMonthCount: number;
}

// 邀请成员列表响应
export interface InviteMemberListResponse {
  list: InviteMember[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// 邀请成员列表请求参数
export interface InviteMemberListRequest {
  page?: number;
  pageSize?: number;
}

// 用户团队统计数据
export interface UserTeamStats {
  userId: string;
  directInvitesCount: number;
  teamInvitesCount: number;
  directEffectiveCount: number;
  teamEffectiveCount: number;
  personalProductValue: number;
  directProductCounts: {
    day: number;
    week: number;
    month: number;
  };
  teamProductCounts: {
    day: number;
    week: number;
    month: number;
  };
  directProductValue: number;
  teamProductValue: number;
}

// 资产明细类型枚举
export type AssetDetailType = 
  | 'recharge'           // 充值
  | 'withdraw'           // 提现
  | 'product_purchase'   // 产品购买
  | 'product_expiry'     // 产品到期
  | 'product_income'     // 产品收益
  | 'vip_salary'         // VIP薪资
  | 'direct_reward'      // 直推奖励
  | 'indirect_reward';   // 间接奖励

// 资产明细状态枚举
export type AssetDetailStatus = 'completed' | 'processing';

// 资产明细
export interface AssetDetail {
  id: string;
  userId: string;
  title: string;
  type: AssetDetailType;
  amount: number;
  status: AssetDetailStatus;
  remark: string;
  createdAt: string;
}

// 资产明细列表请求参数
export interface AssetDetailListRequest {
  page?: number;
  pageSize?: number;
  type?: AssetDetailType;
  status?: AssetDetailStatus;
  startDate?: string;  // YYYY-MM-DD
  endDate?: string;    // YYYY-MM-DD
}

// 资产明细列表响应
export interface AssetDetailListResponse {
  list: AssetDetail[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// 修改密码请求
export interface ChangePasswordRequest {
  oldPassword: string;
  newPassword: string;
}

// 绑定手机号请求
export interface BindPhoneRequest {
  phone: string;
  password: string;
}

// 修改昵称请求
export interface UpdateNicknameRequest {
  nickname: string;
}

// ============== 充值相关类型 ==============

// 区块链网络信息
export interface Blockchain {
  id: string;
  name: string;
  network: string;
  currency: string;
  contractAddress: string;
  decimals: number;
  withdrawalFeeRate: number;
  minWithdrawalFee: number;
  description: string;
}

// 钱包地址信息
export interface WalletAddress {
  address: string;
}

// 充值订单状态
export type RechargeOrderStatus = 'pending' | 'completed' | 'failed' | 'expired';

// 创建充值订单请求
export interface CreateRechargeOrderRequest {
  blockchainId: string;
  amount: number;
}

// 充值订单基本信息
export interface RechargeOrder {
  id: string;
  orderNo: string;
  userId: string;
  blockchainId: string;
  amount: number;
  actualAmount?: number;
  status: RechargeOrderStatus;
  txHash?: string;
  expireAt: string;
  completedAt?: string;
  createdAt: string;
}

// 充值订单详情（含关联信息）
export interface RechargeOrderDetail extends RechargeOrder {
  blockchain: {
    id: string;
    name: string;
    network: string;
    currency: string;
  };
  walletAddress: {
    address: string;
  };
}

// 未完成的充值订单
export interface PendingRechargeOrder {
  id: string;
  orderNo: string;
  amount: number;
  status: RechargeOrderStatus;
  blockchain: {
    name: string;
    network: string;
  };
  walletAddress: {
    address: string;
  };
  expireAt: string;
  createdAt: string;
}

// 充值订单列表项
export interface RechargeOrderListItem {
  id: string;
  orderNo: string;
  amount: number;
  actualAmount: number;
  status: RechargeOrderStatus;
  blockchain: {
    name: string;
    network: string;
  };
  txHash?: string;
  createdAt: string;
  completedAt?: string;
}

// 充值订单列表请求参数
export interface RechargeOrderListRequest {
  page?: number;
  pageSize?: number;
}


// 充值订单列表响应
export interface RechargeOrderListResponse {
  list: RechargeOrderListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ============== 现金充值相关类型 ==============

// 创建现金充值订单请求
export interface CreateCashRechargeRequest {
  amount: number;
}

// 现金充值订单
export interface CashRechargeOrder {
  id: string;
  orderNo: string;
  userId: string;
  method: string;
  amount: number;
  status: 'pending' | 'completed' | 'failed' | 'expired';
  remark?: string;
  expiresAt?: string;
  completedAt?: string;
  createdAt: string;
}

// 现金充值订单列表请求参数
export interface CashRechargeListRequest {
  page?: number;
  pageSize?: number;
}

// 现金充值订单列表响应
export interface CashRechargeListResponse {
  list: CashRechargeOrder[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ============== 提现相关类型 ==============

// 查询提现手续费请求
export interface WithdrawFeeRequest {
  blockchainId: string;
  amount?: number;
}

// 提现手续费响应
export interface WithdrawFeeResponse {
  blockchain: {
    id: string;
    name: string;
    network: string;
    currency: string;
  };
  feeConfig: {
    feeRate: number;
    feeRatePercent: string;
    minFee: number;
  };
  calculated?: {
    amount: number;
    fee: number;
    actualAmount: number;
  };
}

// 创建提现订单请求
export interface CreateWithdrawOrderRequest {
  blockchainId: string;
  withdrawAddress: string;
  amount: number;
  password?: string;
}

// 提现订单状态
export type WithdrawOrderStatus = 'processing' | 'completed' | 'rejected';

// 提现订单
export interface WithdrawOrder {
  id: string;
  orderNo: string;
  blockchainId: string;
  withdrawAddress: string;
  amount: number;
  fee: number;
  actualAmount: number;
  status: WithdrawOrderStatus;
  createdAt: string;
}

// 提现订单列表项
export interface WithdrawOrderListItem {
  id: string;
  orderNo: string;
  blockchain: {
    id: string;
    name: string;
    network: string;
    currency: string;
  };
  withdrawAddress: string;
  amount: number;
  fee: number;
  actualAmount: number;
  status: WithdrawOrderStatus;
  remark: string;
  txHash: string;
  createdAt: string;
  completedAt?: string;
}

// 提现订单列表请求
export interface WithdrawOrderListRequest {
  page?: number;
  pageSize?: number;
}

// 提现订单列表响应
export interface WithdrawOrderListResponse {
  list: WithdrawOrderListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ============== 现金提现相关类型 ==============

// 查询现金提现手续费请求
export interface CashWithdrawFeeRequest {
  amount?: number;
}

// 现金提现手续费响应
export interface CashWithdrawFeeResponse {
  feeConfig: {
    feeRate: number;
    feeRatePercent: string;
    minFee: number;
  };
  calculated?: {
    amount: number;
    fee: number;
    actualAmount: number;
  };
}

// 创建现金提现订单请求
export interface CreateCashWithdrawRequest {
  realName: string;
  alipayAccount: string;
  amount: number;
  password?: string;
}

// 现金提现订单
export interface CashWithdrawOrder {
  id: string;
  orderNo: string;
  method: string;
  realName: string;
  alipayAccount: string;
  amount: number;
  fee: number;
  actualAmount: number;
  status: 'processing' | 'completed' | 'rejected';
  createdAt: string;
}

// 现金提现订单列表项
export interface CashWithdrawListItem {
  id: string;
  orderNo: string;
  method: string;
  methodText: string;
  realName: string;
  alipayAccount: string;
  amount: number;
  fee: number;
  actualAmount: number;
  status: 'processing' | 'completed' | 'rejected';
  statusText: string;
  remark: string;
  createdAt: string;
  completedAt?: string;
}

// 现金提现订单列表请求
export interface CashWithdrawListRequest {
  page?: number;
  pageSize?: number;
}

// 现金提现订单列表响应
export interface CashWithdrawListResponse {
  list: CashWithdrawListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ============== WebSocket 相关类型 ==============

// WebSocket 股票实时数据（字段名与服务端返回一致）
export interface StockRealtimeData {
  symbol: string;
  currentPrice: number;      // 当前价格
  priceChange: number;       // 价格变动
  changePercent: number;     // 涨跌幅百分比
  high24h?: number;          // 24小时最高价
  low24h?: number;           // 24小时最低价
  volume?: number;           // 成交量
  previousClose?: number;    // 昨收价
  openPrice?: number;        // 开盘价
  marketCap?: number;        // 市值（加密货币）
  updatedAt: number;         // 更新时间戳
}

// WebSocket 订阅类型
export type WebSocketSubscriptionType = 'stocks' | 'chat' | 'notification';

// WebSocket 股票订阅参数
export interface StockSubscription {
  type: StockType;  // 订阅某类型所有股票
}

// WebSocket 连接状态
export type WebSocketConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'error';

// WebSocket 事件类型
export type WebSocketEventType = 
  | 'stock:update'      // 单只股票更新
  | 'stocks:batch'      // 批量股票更新
  | 'stock:error'       // 股票服务错误
  | 'chat:message'      // 聊天消息（预留）
  | 'chat:typing'       // 输入状态（预留）
  | 'notification:new'  // 新通知（预留）

// WebSocket 错误消息
export interface WebSocketError {
  message: string;
  timestamp: number;
}

// ============== 公告相关类型 ==============

// 公告信息
export interface Announcement {
  id: string;
  title: string;
  content: string;
  createdAt: string;
}

// 公告列表响应
export interface AnnouncementListResponse {
  list: Announcement[];
}
