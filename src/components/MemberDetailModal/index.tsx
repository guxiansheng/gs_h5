import React, { useState, useEffect } from 'react';
import { X, Users, User, TrendingUp, Package, Wallet } from 'lucide-react';
import styles from './MemberDetailModal.module.css';
import { getUserTeamStats } from '@/services/invite';
import { UserTeamStats } from '@/types';
import { formatUSDT } from '@/utils/format';
import Toast from '@/components/Toast';

interface MemberDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  nickname: string;
}

const MemberDetailModal: React.FC<MemberDetailModalProps> = ({
  isOpen,
  onClose,
  userId,
  nickname
}) => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<UserTeamStats | null>(null);

  useEffect(() => {
    if (isOpen && userId) {
      fetchStats();
    }
  }, [isOpen, userId]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const data = await getUserTeamStats(userId);
      setStats(data);
    } catch (error) {
      console.error('获取团队统计数据失败:', error);
      Toast.error('获取团队统计数据失败');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.header}>
          <h3 className={styles.title}>{nickname} 的团队数据</h3>
          <button className={styles.closeBtn} onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className={styles.content}>
          {loading ? (
            <div className={styles.loading}>加载中...</div>
          ) : stats ? (
            <>
              {/* 持仓统计 */}
              <div className={styles.section}>
                <div className={styles.sectionTitle}>
                  <Wallet size={16} />
                  <span>持仓统计</span>
                </div>
                <div className={styles.holdingGrid}>
                  <div className={styles.holdingItem}>
                    <span className={styles.holdingLabel}>个人持仓</span>
                    <span className={styles.holdingValue}>{formatUSDT(stats.personalProductValue)}</span>
                  </div>
                  <div className={styles.holdingDivider} />
                  <div className={styles.holdingItem}>
                    <span className={styles.holdingLabel}>直推持仓</span>
                    <span className={styles.holdingValue}>{formatUSDT(stats.directProductValue)}</span>
                  </div>
                  <div className={styles.holdingDivider} />
                  <div className={styles.holdingItem}>
                    <span className={styles.holdingLabel}>团队持仓</span>
                    <span className={styles.holdingValue}>{formatUSDT(stats.teamProductValue)}</span>
                  </div>
                </div>
              </div>

              {/* 人数统计 */}
              <div className={styles.section}>
                <div className={styles.sectionTitle}>
                  <Users size={16} />
                  <span>人数统计</span>
                </div>
                <div className={styles.statsGrid}>
                  <div className={styles.statCard}>
                    <div className={styles.statIcon}>
                      <User size={18} />
                    </div>
                    <div className={styles.statContent}>
                      <span className={styles.statLabel}>直推人数</span>
                      <span className={styles.statValue}>{stats.directInvitesCount}</span>
                    </div>
                  </div>
                  <div className={styles.statCard}>
                    <div className={styles.statIcon}>
                      <Users size={18} />
                    </div>
                    <div className={styles.statContent}>
                      <span className={styles.statLabel}>团队人数</span>
                      <span className={styles.statValue}>{stats.teamInvitesCount}</span>
                    </div>
                  </div>
                  <div className={styles.statCard}>
                    <div className={styles.statIcon}>
                      <TrendingUp size={18} />
                    </div>
                    <div className={styles.statContent}>
                      <span className={styles.statLabel}>直推有效人数</span>
                      <span className={styles.statValue}>{stats.directEffectiveCount}</span>
                    </div>
                  </div>
                  <div className={styles.statCard}>
                    <div className={styles.statIcon}>
                      <TrendingUp size={18} />
                    </div>
                    <div className={styles.statContent}>
                      <span className={styles.statLabel}>团队有效人数</span>
                      <span className={styles.statValue}>{stats.teamEffectiveCount}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 直推产品统计 */}
              <div className={styles.section}>
                <div className={styles.sectionTitle}>
                  <Package size={16} />
                  <span>直推产品统计</span>
                </div>
                <div className={styles.productGrid}>
                  <div className={styles.productItem}>
                    <span className={styles.productLabel}>日包数量</span>
                    <span className={styles.productValue}>{stats.directProductCounts.day}</span>
                  </div>
                  <div className={styles.divider} />
                  <div className={styles.productItem}>
                    <span className={styles.productLabel}>周包数量</span>
                    <span className={styles.productValue}>{stats.directProductCounts.week}</span>
                  </div>
                  <div className={styles.divider} />
                  <div className={styles.productItem}>
                    <span className={styles.productLabel}>月包数量</span>
                    <span className={styles.productValue}>{stats.directProductCounts.month}</span>
                  </div>
                </div>
              </div>

              {/* 团队产品统计 */}
              <div className={styles.section}>
                <div className={styles.sectionTitle}>
                  <Package size={16} />
                  <span>团队产品统计</span>
                </div>
                <div className={styles.productGrid}>
                  <div className={styles.productItem}>
                    <span className={styles.productLabel}>日包数量</span>
                    <span className={styles.productValue}>{stats.teamProductCounts.day}</span>
                  </div>
                  <div className={styles.divider} />
                  <div className={styles.productItem}>
                    <span className={styles.productLabel}>周包数量</span>
                    <span className={styles.productValue}>{stats.teamProductCounts.week}</span>
                  </div>
                  <div className={styles.divider} />
                  <div className={styles.productItem}>
                    <span className={styles.productLabel}>月包数量</span>
                    <span className={styles.productValue}>{stats.teamProductCounts.month}</span>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className={styles.error}>加载失败</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MemberDetailModal;
