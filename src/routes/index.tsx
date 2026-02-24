import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from '@/components/Layout';
import ProtectedRoute from '@/components/ProtectedRoute';

// 主页面（带底部导航）
import Home from '@/pages/Home';
import Product from '@/pages/Product';
import Academy from '@/pages/Academy';
import Promotion from '@/pages/Promotion';
import Profile from '@/pages/Profile';

// 认证相关
import Landing from '@/pages/Landing';
import Login from '@/pages/Login';
import Register from '@/pages/Register';

// 产品相关
import QuoteDetail from '@/pages/QuoteDetail';
import ProductDetail from '@/pages/ProductDetail';
import OrderSuccess from '@/pages/OrderSuccess';
import MyProducts from '@/pages/MyProducts';

// 推广相关
import PromotionDetails from '@/pages/PromotionDetails';
import PromotionMemberDetails from '@/pages/PromotionMemberDetails';

// 充值提现
import Recharge from '@/pages/Recharge';
import Withdraw from '@/pages/Withdraw';
import RechargeDetail from '@/pages/RechargeDetail';
import CashRecharge from '@/pages/CashRecharge';
import CashWithdraw from '@/pages/CashWithdraw';
import ChainRechargeHistory from '@/pages/ChainRechargeHistory';
import ChainWithdrawHistory from '@/pages/ChainWithdrawHistory';
import CashRechargeHistory from '@/pages/CashRechargeHistory';
import CashWithdrawHistory from '@/pages/CashWithdrawHistory';

// 个人中心
import SecurityCenter from '@/pages/SecurityCenter';
import ChangePassword from '@/pages/ChangePassword';
import BindPhone from '@/pages/BindPhone';
import TransactionHistory from '@/pages/TransactionHistory';

// 其他
import VideoList from '@/pages/VideoList';
import AgreementDetail from '@/pages/AgreementDetail';
import Chat from '@/pages/Chat';
import CustomerService from '@/pages/CustomerService';
import FinanceService from '@/pages/FinanceService';
import GroupChat from '@/pages/GroupChat';
import AnnouncementList from '@/pages/AnnouncementList';

const AppRouter: React.FC = () => {
  return (
    <Routes>
      {/* ============ 公开访问页面（无需登录） ============ */}
      
      {/* 认证相关页面 */}
      <Route path="/landing" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* 协议页面 - 公开访问 */}
      <Route path="/agreement/:type" element={<AgreementDetail />} />

      {/* 公告页面 - 公开访问 */}
      <Route path="/announcements" element={<AnnouncementList />} />

      {/* 主页面（带底部导航栏） */}
      <Route path="/" element={<Layout />}>
        {/* 首页 - 公开访问 */}
        <Route index element={<Home />} />
        
        {/* 产品列表 - 公开访问 */}
        <Route path="product" element={<Product />} />
        
        {/* 学院 - 需要登录 */}
        <Route 
          path="academy" 
          element={
            <ProtectedRoute>
              <Academy />
            </ProtectedRoute>
          } 
        />
        
        {/* 推广 - 需要登录 */}
        <Route 
          path="promotion" 
          element={
            <ProtectedRoute>
              <Promotion />
            </ProtectedRoute>
          } 
        />
        
        {/* 个人中心 - 需要登录 */}
        <Route 
          path="profile" 
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } 
        />
      </Route>

      {/* ============ 需要登录才能访问的页面 ============ */}

      {/* 产品相关 - 需要登录 */}
      <Route 
        path="/quote/:id" 
        element={
          <ProtectedRoute>
            <QuoteDetail />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/product/:id" 
        element={
          <ProtectedRoute>
            <ProductDetail />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/order/success" 
        element={
          <ProtectedRoute>
            <OrderSuccess />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/my-products" 
        element={
          <ProtectedRoute>
            <MyProducts />
          </ProtectedRoute>
        } 
      />

      {/* 推广相关 - 需要登录 */}
      <Route 
        path="/promotion/details" 
        element={
          <ProtectedRoute>
            <PromotionDetails />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/promotion/members" 
        element={
          <ProtectedRoute>
            <PromotionMemberDetails />
          </ProtectedRoute>
        } 
      />

      {/* 充值提现 - 需要登录 */}
      <Route 
        path="/recharge" 
        element={
          <ProtectedRoute>
            <Recharge />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/recharge/detail" 
        element={
          <ProtectedRoute>
            <RechargeDetail />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/cash-recharge" 
        element={
          <ProtectedRoute>
            <CashRecharge />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/chain-recharge/history" 
        element={
          <ProtectedRoute>
            <ChainRechargeHistory />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/cash-recharge/history" 
        element={
          <ProtectedRoute>
            <CashRechargeHistory />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/withdraw" 
        element={
          <ProtectedRoute>
            <Withdraw />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/cash-withdraw" 
        element={
          <ProtectedRoute>
            <CashWithdraw />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/chain-withdraw/history" 
        element={
          <ProtectedRoute>
            <ChainWithdrawHistory />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/cash-withdraw/history" 
        element={
          <ProtectedRoute>
            <CashWithdrawHistory />
          </ProtectedRoute>
        } 
      />

      {/* 个人中心 - 需要登录 */}
      <Route 
        path="/security" 
        element={
          <ProtectedRoute>
            <SecurityCenter />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/security/password" 
        element={
          <ProtectedRoute>
            <ChangePassword />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/security/bind-phone" 
        element={
          <ProtectedRoute>
            <BindPhone />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/transactions" 
        element={
          <ProtectedRoute>
            <TransactionHistory />
          </ProtectedRoute>
        } 
      />

      {/* 学院与视频 - 需要登录 */}
      <Route 
        path="/videos" 
        element={
          <ProtectedRoute>
            <VideoList />
          </ProtectedRoute>
        } 
      />

      {/* 聊天与客服 - 需要登录 */}
      <Route 
        path="/chat" 
        element={
          <ProtectedRoute>
            <Chat />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/chat/group/:groupId" 
        element={
          <ProtectedRoute>
            <GroupChat />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/customer-service" 
        element={
          <ProtectedRoute>
            <CustomerService />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/finance-service" 
        element={
          <ProtectedRoute>
            <FinanceService />
          </ProtectedRoute>
        } 
      />

      {/* 404 重定向到首页 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRouter;

