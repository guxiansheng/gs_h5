import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, User, Users } from 'lucide-react';
import styles from './PromotionMemberDetails.module.css';
import { getDirectList, getTeamList } from '@/services/invite';
import { InviteMember } from '@/types';
import { formatUSDT, formatDateTime } from '@/utils/format';
import MemberDetailModal from '@/components/MemberDetailModal';

const PromotionMemberDetails: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const type = searchParams.get('type') as 'direct' | 'team' || 'direct';
  const [isScrolled, setIsScrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [members, setMembers] = useState<InviteMember[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [selectedMember, setSelectedMember] = useState<{ userId: string; nickname: string } | null>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const title = type === 'direct' ? '直推成员' : '我的团队';
  const PAGE_SIZE = 20;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // 加载成员列表
  const fetchMembers = useCallback(async (pageNum: number, append = false) => {
    try {
      if (!append) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const params = {
        page: pageNum,
        pageSize: PAGE_SIZE
      };
      
      const response = type === 'direct' 
        ? await getDirectList(params)
        : await getTeamList(params);
      
      if (append) {
        setMembers(prev => [...prev, ...response.list]);
      } else {
        setMembers(response.list);
      }
      
      setTotal(response.total);
      setHasMore(pageNum < response.totalPages);
    } catch (error) {
      // 错误已在 request 拦截器中处理并显示
      console.error('加载成员列表失败:', error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [type]);

  // 初始加载
  useEffect(() => {
    setPage(1);
    setMembers([]);
    setHasMore(true);
    fetchMembers(1, false);
  }, [type, fetchMembers]);

  // 无限滚动
  useEffect(() => {
    if (loading || loadingMore || !hasMore) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingMore) {
          const nextPage = page + 1;
          setPage(nextPage);
          fetchMembers(nextPage, true);
        }
      },
      { threshold: 0.5 }
    );

    if (loadMoreRef.current) {
      observerRef.current.observe(loadMoreRef.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [loading, loadingMore, hasMore, page, fetchMembers]);

  // 打开详情弹窗
  const handleOpenDetail = (member: InviteMember) => {
    setSelectedMember({ userId: member.userId, nickname: member.nickname });
  };

  // 关闭详情弹窗
  const handleCloseDetail = () => {
    setSelectedMember(null);
  };

  // 加载中状态
  if (loading) {
    return (
      <div className={styles.container}>
        <header className={`${styles.header} ${isScrolled ? styles.scrolled : ''}`}>
          <button onClick={() => navigate(-1)} className={styles.backButton}>
            <ArrowLeft size={24} />
          </button>
          <div className={styles.title}>{title}</div>
        </header>
        <div style={{ textAlign: 'center', padding: '60px 20px', color: '#888' }}>
          加载中...
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Header */}
      <header className={`${styles.header} ${isScrolled ? styles.scrolled : ''}`}>
        <button onClick={() => navigate(-1)} className={styles.backButton}>
          <ArrowLeft size={24} />
        </button>
        <div className={styles.title}>
          {title}
          {total > 0 && <span style={{ fontSize: '14px', fontWeight: 'normal', marginLeft: '8px', opacity: 0.7 }}>({total})</span>}
        </div>
      </header>

      {/* Member List */}
      <div className={styles.memberList}>
        {members.length > 0 ? (
          <>
            {members.map((member, index) => (
              <div key={`${member.userId}-${index}`} className={`${styles.memberCard} ${styles[`vipLevel${member.effectiveVipLevel}`]}`}>
                {/* Main Content */}
                <div className={styles.cardMain}>
                  <div className={styles.leftSection}>
                    <div className={styles.avatarWrapper}>
                      {member.avatar ? (
                        <img src={member.avatar} alt={member.nickname} className={styles.avatarImg} />
                      ) : (
                        <User size={24} />
                      )}
                    </div>
                    <div className={styles.memberMeta}>
                      <h3 className={styles.memberName}>{member.nickname}</h3>
                      <div className={styles.memberLevel}>
                         <Users size={10} />
                         <span>{member.level}级成员</span>
                      </div>
                    </div>
                  </div>

                  <div className={styles.rightSection}>
                    <div className={`${styles.vipBadge} ${member.effectiveVipLevel === 0 ? styles.v0 : ''}`}>
                      V{member.effectiveVipLevel}
                    </div>
                    <button 
                      className={styles.detailBtn}
                      onClick={() => handleOpenDetail(member)}
                    >
                      查看详情
                    </button>
                  </div>
                </div>

                {/* Data Grid - 更多信息 */}
                <div className={styles.dataGrid}>
                  <div className={styles.dataItem}>
                    <span className={styles.dataLabel}>注册时间</span>
                    <span className={styles.dataValue}>
                      {formatDateTime(member.registeredAt)}
                    </span>
                  </div>
                  <div className={styles.verticalDivider} />
                  <div className={styles.dataItem} style={{ alignItems: 'flex-end' }}>
                    <span className={styles.dataLabel}>累计贡献</span>
                    <span className={styles.dataValue} style={{ color: member.contribution > 0 ? 'var(--primary-color)' : '#888' }}>
                      {formatUSDT(member.contribution)}
                    </span>
                  </div>
                </div>

                {/* Additional Info Grid */}
                <div className={styles.additionalGrid}>
                  <div className={styles.additionalItem}>
                    <span className={styles.additionalLabel}>个人持仓</span>
                    <span className={styles.additionalValue}>{formatUSDT(member.personalHoldings)}</span>
                  </div>
                  <div className={styles.additionalDivider} />
                  <div className={styles.additionalItem}>
                    <span className={styles.additionalLabel}>日包</span>
                    <span className={styles.additionalValue}>{member.personalDayCount}</span>
                  </div>
                  <div className={styles.additionalDivider} />
                  <div className={styles.additionalItem}>
                    <span className={styles.additionalLabel}>周包</span>
                    <span className={styles.additionalValue}>{member.personalWeekCount}</span>
                  </div>
                  <div className={styles.additionalDivider} />
                  <div className={styles.additionalItem}>
                    <span className={styles.additionalLabel}>月包</span>
                    <span className={styles.additionalValue}>{member.personalMonthCount}</span>
                  </div>
                </div>
              </div>
            ))}

            {/* 加载更多触发器 */}
            {hasMore && (
              <div ref={loadMoreRef} className={styles.loadMore}>
                {loadingMore ? '加载中...' : ''}
              </div>
            )}

            {!hasMore && members.length > 0 && (
              <div className={styles.noMore}>已显示全部成员</div>
            )}
          </>
        ) : (
          <div className={styles.emptyState}>
            <Users size={48} strokeWidth={1} style={{ opacity: 0.5 }} />
            <span className={styles.emptyText}>暂无成员</span>
          </div>
        )}
      </div>

      {/* 成员详情弹窗 */}
      {selectedMember && (
        <MemberDetailModal
          isOpen={!!selectedMember}
          onClose={handleCloseDetail}
          userId={selectedMember.userId}
          nickname={selectedMember.nickname}
        />
      )}
    </div>
  );
};

export default PromotionMemberDetails;




















