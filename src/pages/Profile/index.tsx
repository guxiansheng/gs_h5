import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  CreditCard,
  History,
  ShieldCheck,
  Headphones,
  FileText,
  LogOut,
  ChevronRight,
  Wallet,
  Package,
  User,
  Edit3,
  Copy
} from 'lucide-react';
import styles from './Profile.module.css';
import storage from '@/utils/storage';
import { useCountUp } from '@/hooks/useCountUp';
import ConfirmLogoutModal from '@/components/ConfirmLogoutModal';
import RechargeMethodModal from '@/components/RechargeMethodModal';
import WithdrawMethodModal from '@/components/WithdrawMethodModal';
import UpdateNicknameModal from '@/components/UpdateNicknameModal';
import { logout } from '@/services/auth';
import { getCurrentUser, updateNickname } from '@/services/user';
import { getAssetInfo } from '@/services/asset';
import { getUnreadCount, UnreadCountResponse } from '@/services/chat';
import { UserInfo, AssetInfo } from '@/types';
import wsManager from '@/services/websocket';
import showToast from '@/components/Toast';
import { formatUSDT } from '@/utils/format';

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showRechargeModal, setShowRechargeModal] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [showNicknameModal, setShowNicknameModal] = useState(false);
  
  // 状态管理
  const [userData, setUserData] = useState<UserInfo | null>(null);
  const [assetData, setAssetData] = useState<AssetInfo | null>(null);
  const [unreadData, setUnreadData] = useState<UnreadCountResponse>({ unreadCount: 0, general: 0, finance: 0 });
  const [, setIsLoadingUser] = useState(false);
  const [, setIsLoadingAsset] = useState(false);
  const [isScrolled, setIsScrolled] = useState(() => window.scrollY > 20);

  // 使用真实数据或默认值
  const nickname = userData?.nickname || 'Investor';
  const inviteCode = userData?.inviteCode || '';
  const avatar = userData?.avatar || '';
  const vipLevel = `V${userData?.effectiveVipLevel ?? 0}`;
  
  const totalAsset = Number(assetData?.totalAsset ?? 0);
  const availableAsset = Number(assetData?.availableAsset ?? 0);
  const frozenAsset = Number(assetData?.frozenAsset ?? 0);
  const cumulativeEarnings = Number(assetData?.totalFinancialIncome ?? 0) + Number(assetData?.totalPromotionIncome ?? 0);
  const yesterdayProfit = Number(assetData?.yesterdayFinancialIncome ?? 0) + Number(assetData?.yesterdayPromotionIncome ?? 0);

  const displayTotal = useCountUp(formatUSDT(totalAsset));
  const displayAvailable = useCountUp(formatUSDT(availableAsset));
  const displayFrozen = useCountUp(formatUSDT(frozenAsset));
  const displayCumulative = useCountUp(formatUSDT(cumulativeEarnings));
  const displayProfit = useCountUp(formatUSDT(yesterdayProfit));

  // 获取用户信息
  useEffect(() => {
    const fetchUserInfo = async () => {
      setIsLoadingUser(true);
      try {
        const data = await getCurrentUser();
        setUserData(data);
      } catch (error) {
        console.error('获取用户信息失败:', error);
      } finally {
        setIsLoadingUser(false);
      }
    };

    fetchUserInfo();
  }, []);

  // 获取资产信息
  useEffect(() => {
    const fetchAssetInfo = async () => {
      setIsLoadingAsset(true);
      try {
        const data = await getAssetInfo();
        setAssetData(data);
      } catch (error) {
        console.error('获取资产信息失败:', error);
      } finally {
        setIsLoadingAsset(false);
      }
    };

    fetchAssetInfo();
  }, []);

  // 获取未读消息数并监听 WebSocket 更新
  useEffect(() => {
    const fetchUnreadCount = async () => {
      try {
        const data = await getUnreadCount();
        setUnreadData(data);
      } catch (error) {
        console.error('获取未读消息数失败:', error);
      }
    };

    // 立即获取一次
    fetchUnreadCount();

    // 连接 WebSocket
    if (!wsManager.isConnected()) {
      wsManager.connect();
    }

    // 如果用户已登录，加入客服会话房间
    if (userData?.id) {
      wsManager.joinService(userData.id);
    }

    // 监听未读消息数更新
    const unsubscribe = wsManager.onServiceUnread((data) => {
      console.log('收到未读消息数更新:', data);
      // WebSocket 推送的数据格式保持兼容
      setUnreadData({
        unreadCount: data.unreadCount,
        general: data.general || 0,
        finance: data.finance || 0
      });
    });

    // 监听页面可见性变化
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        // 页面重新可见时立即刷新
        fetchUnreadCount();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      // 清理监听器
      unsubscribe();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      // 离开客服房间
      if (userData?.id) {
        wsManager.leaveService(userData.id);
      }
    };
  }, [userData?.id]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error('Logout failed:', error);
      // Force logout on error
      storage.clear();
      navigate('/');
    }
  };

  const handleCopyInviteCode = () => {
    if (!inviteCode) {
      showToast.error('邀请码为空');
      return;
    }
    
    navigator.clipboard.writeText(inviteCode).then(() => {
      showToast.success('邀请码已复制');
    }).catch(() => {
      showToast.error('复制失败，请手动复制');
    });
  };

  const handleUpdateNickname = async (newNickname: string) => {
    try {
      await updateNickname({ nickname: newNickname });
      showToast.success('昵称修改成功');
      
      // 重新获取用户信息
      const data = await getCurrentUser();
      setUserData(data);
    } catch (error) {
      console.error('修改昵称失败:', error);
      showToast.error('修改昵称失败');
      throw error;
    }
  };

  return (
    <div className={styles.profile}>
      
      {/* 1. 用户资料 User Profile Header */}
      <div className={`${styles.header} ${isScrolled ? styles.scrolled : ''}`}>
        <div className={styles.userInfo}>
          <div className={styles.avatarBox}>
            {avatar ? (
              <img src={avatar} alt="avatar" className={styles.avatarImg} />
            ) : (
              <User size={32} className={styles.defaultAvatar} />
            )}
          </div>
          <div className={styles.userMeta}>
            <div className={styles.userNameRow}>
              <h1 className={styles.username}>{nickname}</h1>
              <button 
                className={styles.editBtn} 
                onClick={() => setShowNicknameModal(true)}
                aria-label="编辑昵称"
              >
                <Edit3 size={16} />
              </button>
              <span className={styles.vipBadge}>{vipLevel}</span>
            </div>
            <div className={styles.inviteCodeRow} onClick={handleCopyInviteCode}>
              <span className={styles.inviteLabel}>邀请码:</span>
              <span className={styles.inviteCode}>{inviteCode}</span>
              <Copy size={14} className={styles.copyIcon} />
            </div>
          </div>
        </div>
      </div>

      {/* 2. 资产 Assets Card */}
      <div className={styles.assetsCard}>
        {/* 第一行：总资产 + 可用资产 + 冻结资产 */}
        <div className={styles.assetsRow}>
          <div className={styles.assetMainItem}>
            <span className={styles.mainLabel}>总资产 (USDT)</span>
            <div className={styles.mainValue}>{displayTotal}</div>
          </div>
          <div className={styles.assetDivider} />
          <div className={styles.assetSubItem}>
            <span className={styles.subLabel}>可用资产</span>
            <div className={styles.subValue}>{displayAvailable}</div>
          </div>
          <div className={styles.assetDivider} />
          <div className={styles.assetSubItem}>
            <span className={styles.subLabel}>冻结资产</span>
            <div className={styles.subValue}>{displayFrozen}</div>
          </div>
        </div>

        {/* 第二行：累计收益 + 昨日收益 */}
        <div className={styles.profitRow}>
          <div className={styles.profitItem}>
            <span className={styles.profitLabel}>累计收益</span>
            <div className={`${styles.profitValue} ${styles.positive}`}>+{displayCumulative}</div>
          </div>
          <div className={styles.profitDivider} />
          <div className={styles.profitItem}>
            <span className={styles.profitLabel}>昨日收益</span>
            <div className={`${styles.profitValue} ${styles.positive}`}>+{displayProfit}</div>
          </div>
        </div>
        
        {/* 操作按钮 */}
        <div className={styles.actionGrid}>
          <button className={styles.actionBtn} onClick={() => setShowRechargeModal(true)}>
            <div className={styles.iconCircle}><Wallet size={20} /></div>
            <span>充值</span>
          </button>
          <button className={styles.actionBtn} onClick={() => setShowWithdrawModal(true)}>
            <div className={styles.iconCircle}><CreditCard size={20} /></div>
            <span>提现</span>
          </button>
          <button className={styles.actionBtn} onClick={() => navigate('/transactions')}>
            <div className={styles.iconCircle}><History size={20} /></div>
            <span>明细</span>
          </button>
        </div>
      </div>

      {/* 3. 功能列表 Menu List */}
      <div className={styles.menuList}>
        
        <div className={styles.menuItem} onClick={() => navigate('/my-products')}>
          <div className={styles.menuIcon}><Package size={20} /></div>
          <span className={styles.menuLabel}>我的产品</span>
          <ChevronRight size={16} className={styles.arrow} />
        </div>

        <div className={styles.menuItem} onClick={() => navigate('/security')}>
          <div className={styles.menuIcon}><ShieldCheck size={20} /></div>
          <span className={styles.menuLabel}>安全中心</span>
          <ChevronRight size={16} className={styles.arrow} />
        </div>

        <div className={styles.menuItem} onClick={() => navigate(unreadData.finance > 0 ? '/finance-service' : '/customer-service')}>
          <div className={styles.menuIcon}><Headphones size={20} /></div>
          <span className={styles.menuLabel}>联系客服</span>
          {unreadData.unreadCount > 0 && <span className={styles.unreadText}>{unreadData.unreadCount}</span>}
          <ChevronRight size={16} className={styles.arrow} />
        </div>

        <div className={styles.menuItem} onClick={() => navigate('/agreement/privacy')}>
          <div className={styles.menuIcon}><FileText size={20} /></div>
          <span className={styles.menuLabel}>隐私协议</span>
          <ChevronRight size={16} className={styles.arrow} />
        </div>

        <div className={styles.menuItem} onClick={() => navigate('/agreement/user')}>
          <div className={styles.menuIcon}><FileText size={20} /></div>
          <span className={styles.menuLabel}>用户协议</span>
          <ChevronRight size={16} className={styles.arrow} />
        </div>

        <div className={styles.menuItem} onClick={() => setShowLogoutModal(true)}>
          <div className={styles.menuIcon} style={{ color: '#ef4444' }}><LogOut size={20} /></div>
          <span className={styles.menuLabel} style={{ color: '#ef4444' }}>退出登录</span>
          <ChevronRight size={16} className={styles.arrow} />
        </div>

      </div>
      
      <ConfirmLogoutModal 
        isOpen={showLogoutModal} 
        onClose={() => setShowLogoutModal(false)}
        onConfirm={handleLogout}
      />

      <RechargeMethodModal
        isOpen={showRechargeModal}
        onClose={() => setShowRechargeModal(false)}
      />

      <WithdrawMethodModal
        isOpen={showWithdrawModal}
        onClose={() => setShowWithdrawModal(false)}
      />

      <UpdateNicknameModal
        isOpen={showNicknameModal}
        onClose={() => setShowNicknameModal(false)}
        currentNickname={userData?.nickname || ''}
        onConfirm={handleUpdateNickname}
      />
    </div>
  );
};

export default Profile;
