import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  Crown,
  Network,
  ChevronRight,
  Copy,
  QrCode,
  Share2,
  Info,
  Rocket
} from 'lucide-react';
import styles from './Promotion.module.css';
import { useCountUp } from '@/hooks/useCountUp';
import showToast from '@/components/Toast';
import QRCodeModal from '@/components/QRCodeModal';
import { getInviteInfo, getPromotionData } from '@/services/invite';
import { InviteInfoResponse, PromotionDataResponse } from '@/types';
import { formatUSDT } from '@/utils/format';

const Promotion: React.FC = () => {
  const navigate = useNavigate();
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [inviteInfo, setInviteInfo] = useState<InviteInfoResponse | null>(null);
  const [promoData, setPromoData] = useState<PromotionDataResponse | null>(null);

  const displayTotal = useCountUp(inviteInfo ? formatUSDT(inviteInfo.totalPromotionIncome) : '0.00');
  const displayToday = useCountUp(inviteInfo ? formatUSDT(inviteInfo.yesterdayPromotionIncome) : '0.00');

  // 获取邀请链接
  // const inviteLink = inviteInfo 
  //   ? `https://www.apexhorizonai.com/invite?code=${inviteInfo.inviteCode}` 
  //   : '';

  const inviteLink = inviteInfo 
    ? `https://www.apexhorizonai.com?code=${inviteInfo.inviteCode}` 
    : '';

  // 加载数据
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [inviteData, promotionData] = await Promise.all([
          getInviteInfo(),
          getPromotionData()
        ]);
        setInviteInfo(inviteData);
        setPromoData(promotionData);
      } catch (error) {
        // 错误已在 request 拦截器中处理并显示
        console.error('加载推广数据失败:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast.success('复制成功');
    } catch (err) {
      // Fallback for older browsers or if permission denied
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
        showToast.success('复制成功');
      } catch (e) {
        showToast.error('复制失败，请手动复制');
      }
      document.body.removeChild(textArea);
    }
  };

  // 内部复制函数，不显示提示
  const copyToClipboard = async (text: string): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      // Fallback for older browsers or if permission denied
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
        document.body.removeChild(textArea);
        return true;
      } catch (e) {
        document.body.removeChild(textArea);
        return false;
      }
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: '邀请好友，共享收益 | 算力投资平台',
      text: `我在使用这个算力投资平台，直推奖励10%，团队奖励2%，还有VIP月薪！使用我的邀请码 ${inviteInfo?.inviteCode || ''} 注册，一起赚取被动收入！`,
      url: inviteLink
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        // 系统分享成功，不显示提示（系统已有反馈）
      } catch (err: any) {
        // 用户取消分享不显示错误
        if (err.name !== 'AbortError') {
          console.error('分享失败:', err);
          // 如果分享失败，fallback 到复制链接
          const copied = await copyToClipboard(inviteLink);
          if (copied) {
            showToast.info('分享失败，已为您复制链接');
          } else {
            showToast.error('分享失败，请手动复制链接');
          }
        }
      }
    } else {
      // 不支持系统分享，使用复制链接作为 fallback
      const copied = await copyToClipboard(inviteLink);
      if (copied) {
        showToast.info('当前浏览器不支持系统分享，已复制链接');
      } else {
        showToast.error('复制失败，请手动复制');
      }
    }
  };

  // 加载中状态
  if (loading) {
    return (
      <div className={styles.promotion}>
        <div className={styles.header}>
          <div className={styles.headerIconBox}>
            <Rocket size={24} strokeWidth={1.5} className={styles.headerIcon} />
          </div>
          <div className={styles.headerText}>
            <h1 className={styles.title}>推广中心</h1>
            <p className={styles.subtitle}>SHARE & EARN</p>
          </div>
        </div>
        <div style={{ textAlign: 'center', padding: '40px 0', color: '#888' }}>
          加载中...
        </div>
      </div>
    );
  }

  // 数据为空状态
  if (!inviteInfo || !promoData) {
    return (
      <div className={styles.promotion}>
        <div className={styles.header}>
          <div className={styles.headerIconBox}>
            <Rocket size={24} strokeWidth={1.5} className={styles.headerIcon} />
          </div>
          <div className={styles.headerText}>
            <h1 className={styles.title}>推广中心</h1>
            <p className={styles.subtitle}>SHARE & EARN</p>
          </div>
        </div>
        <div style={{ textAlign: 'center', padding: '40px 0', color: '#888' }}>
          暂无数据
        </div>
      </div>
    );
  }

  return (
    <div className={styles.promotion}>
      {/* Header Area - Compact */}
      <div className={styles.header}>
        <div className={styles.headerIconBox}>
          <Rocket size={24} strokeWidth={1.5} className={styles.headerIcon} />
        </div>
        <div className={styles.headerText}>
          <h1 className={styles.title}>推广中心</h1>
          <p className={styles.subtitle}>SHARE & EARN</p>
        </div>
      </div>

      {/* 推广收益 Earnings Card */}
      <div className={styles.earningsCard}>
        <div className={styles.earningsMain}>
          <span className={styles.label}>累计推广收益 (USDT)</span>
          <div className={styles.amount}>{displayTotal}</div>
        </div>
        <div className={styles.earningsFooter}>
          <div className={styles.todayBox}>
            <span className={styles.todayLabel}>昨日推广收益</span>
            <span className={styles.todayValue}>+{displayToday}</span>
          </div>
          <button className={styles.detailBtn} onClick={() => navigate('/promotion/details')}>
            推广收益明细 <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* 邀请方式 Invite Methods */}
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>邀请方式</h2>
        <div className={styles.inviteBox}>
          <div className={styles.inviteRow}>
            <div className={styles.inviteInfo}>
              <span className={styles.inviteLabel}>邀请码</span>
              <span className={styles.inviteCode}>{inviteInfo.inviteCode}</span>
            </div>
            <button className={styles.copyBtn} onClick={() => handleCopy(inviteInfo.inviteCode)}>
              <Copy size={14} /> 复制
            </button>
          </div>
          <div className={styles.divider} />
          <div className={styles.inviteRow}>
            <div className={styles.inviteInfo}>
              <span className={styles.inviteLabel}>邀请链接</span>
              <span className={styles.inviteLink}>{inviteLink}</span>
            </div>
            <div className={styles.actionGroup}>
              <button className={styles.iconBtn} onClick={() => setIsQRModalOpen(true)}>
                <QrCode size={18} />
              </button>
              <button className={styles.copyBtn} onClick={handleShare}>
                <Share2 size={14} /> 分享
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 推广数据 Promo Data */}
      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>推广数据</h2>
        </div>

        <div className={styles.dataGrid}>
          {/* VIP Salary */}
          <div className={styles.dataCard}>
            <div className={styles.cardHeader}>
              <div className={styles.headerLeft}>
                <div className={styles.iconBox} style={{ color: '#FFD700', background: 'rgba(255, 215, 0, 0.1)' }}>
                  <Crown size={20} strokeWidth={1.5} />
                </div>
                <span className={styles.cardTitle}>VIP薪资</span>
              </div>
              <button 
                className={styles.miniDetailBtn}
                onClick={() => navigate('/promotion/details')}
              >
                详情 <ChevronRight size={12} />
              </button>
            </div>
            <div className={styles.cardContent}>
              <div className={styles.dataRow}>
                <span>当前等级</span>
                <span className={styles.highlight}>V{promoData.vipSalary.effectiveVipLevel}</span>
              </div>
              <div className={styles.dataRow}>
                <span>累计VIP薪资收益</span>
                <span>{formatUSDT(promoData.vipSalary.totalIncome)} USDT</span>
              </div>
            </div>
          </div>

          {/* Direct Invite */}
          <div className={styles.dataCard}>
            <div className={styles.cardHeader}>
              <div className={styles.headerLeft}>
                <div className={styles.iconBox} style={{ color: '#2B90F5', background: 'rgba(43, 144, 245, 0.1)' }}>
                  <Users size={20} strokeWidth={1.5} />
                </div>
                <span className={styles.cardTitle}>直推数据</span>
              </div>
              <button 
                className={styles.miniDetailBtn}
                onClick={() => navigate('/promotion/members?type=direct')}
              >
                详情 <ChevronRight size={12} />
              </button>
            </div>
            <div className={styles.cardContent}>
              <div className={styles.dataRow}>
                <span>直推人数</span>
                <span className={styles.highlight}>{promoData.directReward.invitesCount}</span>
              </div>
              <div className={styles.dataRow}>
                <span>有效人数</span>
                <span className={styles.highlight}>{promoData.directReward.effectiveCount}</span>
              </div>
              <div className={styles.dataRow}>
                <span>总持仓</span>
                <span>{formatUSDT(promoData.directReward.totalProductValue)} USDT</span>
              </div>
              <div className={styles.dataRow}>
                <span>累计直推收益</span>
                <span>{formatUSDT(promoData.directReward.totalIncome)} USDT</span>
              </div>
            </div>
          </div>

          {/* My Team */}
          <div className={styles.dataCard}>
            <div className={styles.cardHeader}>
              <div className={styles.headerLeft}>
                <div className={styles.iconBox} style={{ color: '#A78BFA', background: 'rgba(167, 139, 250, 0.1)' }}>
                  <Network size={20} strokeWidth={1.5} />
                </div>
                <span className={styles.cardTitle}>我的团队</span>
              </div>
              <button 
                className={styles.miniDetailBtn}
                onClick={() => navigate('/promotion/members?type=team')}
              >
                详情 <ChevronRight size={12} />
              </button>
            </div>
            <div className={styles.cardContent}>
              <div className={styles.dataRow}>
                <span>团队人数</span>
                <span className={styles.highlight}>{promoData.teamReward.invitesCount}</span>
              </div>
              <div className={styles.dataRow}>
                <span>有效人数</span>
                <span className={styles.highlight}>{promoData.teamReward.effectiveCount}</span>
              </div>
              <div className={styles.dataRow}>
                <span>总持仓</span>
                <span>{formatUSDT(promoData.teamReward.totalProductValue)} USDT</span>
              </div>
              <div className={styles.dataRow}>
                <span>累计团队收益</span>
                <span>{formatUSDT(promoData.teamReward.totalIncome)} USDT</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 推广说明 Rules */}
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>
          <Info size={16} style={{ marginRight: 6 }} /> 推广说明
        </h2>
        <div className={styles.rulesBox}>
          <p>1. 邀请好友注册并购买算力产品，即可获得相应比例的推广收益。</p>
          <p>2. 只有购买了产品的有效用户才计入有效推广人数。</p>
          <p>3. 直推推广收益为好友收益金额的10%，团队推广收益为2%。</p>
          <p>4. 团队等级越高，可解锁更高的VIP月薪推广收益。</p>
          <p>5. 平台保留对推广规则的最终解释权。</p>
        </div>
      </div>

      {/* QR Code Modal */}
      <QRCodeModal 
        isOpen={isQRModalOpen}
        onClose={() => setIsQRModalOpen(false)}
        link={inviteLink}
        code={inviteInfo.inviteCode}
      />
    </div>
  );
};

export default Promotion;
