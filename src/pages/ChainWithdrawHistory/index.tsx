import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, Copy, ExternalLink, Loader2 } from 'lucide-react';
import styles from './ChainWithdrawHistory.module.css';
import showToast from '@/components/Toast';
import { getWithdrawOrderList } from '@/services/asset';
import { WithdrawOrderListItem } from '@/types';
import { formatUSDT } from '@/utils/format';

const ChainWithdrawHistory: React.FC = () => {
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [list, setList] = useState<WithdrawOrderListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const fetchList = async (pageNum: number) => {
    try {
      setLoading(true);
      const res = await getWithdrawOrderList({ page: pageNum, pageSize: 20 });
      if (pageNum === 1) {
        setList(res.list);
      } else {
        setList(prev => [...prev, ...res.list]);
      }
      setHasMore(res.page < res.totalPages);
    } catch (error) {
      console.error('Failed to fetch withdraw history', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchList(1);
  }, []);

  const handleCopy = (text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    showToast.success('复制成功');
  };

  const getStatusName = (status: string) => {
    switch (status) {
      case 'processing': return '处理中';
      case 'completed': return '已完成';
      case 'rejected': return '已拒绝';
      default: return status;
    }
  };

  const formatTime = (isoString: string) => {
    if (!isoString) return '--';
    const date = new Date(isoString);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).replace(/\//g, '-');
  };

  return (
    <div className={styles.container}>
      <header className={`${styles.header} ${isScrolled ? styles.scrolled : ''}`}>
        <button onClick={() => navigate(-1)} className={styles.backButton}>
          <ArrowLeft size={24} />
        </button>
        <div className={styles.title}>链上提现记录</div>
      </header>

      <div className={styles.list}>
        {loading && list.length === 0 ? (
          <div className={styles.loadingState}>
            <Loader2 className="animate-spin" size={24} />
            <span>加载中...</span>
          </div>
        ) : list.length > 0 ? (
          <>
            {list.map((item) => (
              <div key={item.id} className={styles.card}>
                {/* Order ID Header */}
                <div className={styles.cardHeader}>
                  <span className={styles.orderId}>订单号: {item.orderNo}</span>
                  <div className={styles.headerRight}>
                    <button 
                      className={styles.copyBtn}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopy(item.orderNo);
                      }}
                    >
                      <Copy size={12} />
                    </button>
                    <span className={`${styles.status} ${styles[item.status]}`}>
                      {getStatusName(item.status)}
                    </span>
                  </div>
                </div>

                {/* Main Info */}
                <div className={styles.cardBody}>
                  <div className={styles.mainRow}>
                    <div className={styles.networkInfo}>
                      <span className={styles.networkBadge}>{item.blockchain?.network}</span>
                      <span className={styles.amount}>
                        {formatUSDT(item.amount)} USDT
                      </span>
                    </div>
                  </div>

                  <div className={styles.infoBlock}>
                    <div className={styles.label}>提现地址</div>
                    <div className={styles.addressRow}>
                      <span className={styles.address}>{item.withdrawAddress}</span>
                      <button 
                        className={styles.copyBtn}
                        onClick={() => handleCopy(item.withdrawAddress)}
                      >
                        <Copy size={14} />
                      </button>
                    </div>
                  </div>
                  
                  <div className={styles.feeInfoRow}>
                    <div className={styles.feeItem}>
                      <span className={styles.feeLabel}>手续费</span>
                      <span className={styles.feeValue}>{formatUSDT(item.fee)} USDT</span>
                    </div>
                    <div className={styles.feeItem}>
                      <span className={styles.feeLabel}>实际到账</span>
                      <span className={styles.actualAmountValue}>{formatUSDT(item.actualAmount)} USDT</span>
                    </div>
                  </div>

                  {item.remark && (
                    <div className={styles.remarkBlock}>
                      <span className={styles.remarkLabel}>备注</span>
                      <span className={styles.remarkText}>{item.remark}</span>
                    </div>
                  )}

                  {item.status === 'completed' && item.txHash && (
                    <div className={styles.infoBlock}>
                      <div className={styles.label}>交易Hash</div>
                      <div className={styles.hashRow}>
                        <span className={styles.hash}>{item.txHash}</span>
                        <div className={styles.hashActions}>
                          <button 
                            className={styles.copyBtn}
                            onClick={() => handleCopy(item.txHash)}
                          >
                            <Copy size={14} />
                          </button>
                          {item.blockchain?.network === 'BEP20' && (
                            <a 
                              href={`https://bscscan.com/tx/${item.txHash}`} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className={styles.linkBtn}
                            >
                              <ExternalLink size={14} />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  <div className={styles.footer}>
                    <span className={styles.date}>{formatTime(item.createdAt)}</span>
                  </div>
                </div>
              </div>
            ))}
            
            {hasMore && (
              <div className={styles.loadMore}>
                <button 
                  onClick={() => {
                    const nextPage = page + 1;
                    setPage(nextPage);
                    fetchList(nextPage);
                  }}
                  className={styles.loadMoreBtn}
                  disabled={loading}
                >
                  {loading ? '加载中...' : '加载更多'}
                </button>
              </div>
            )}
          </>
        ) : (
          <div className={styles.emptyState}>
            <FileText size={48} strokeWidth={1} style={{ opacity: 0.5 }} />
            <span className={styles.emptyText}>暂无记录</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChainWithdrawHistory;
