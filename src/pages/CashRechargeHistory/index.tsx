import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, Timer, ChevronRight, Copy } from 'lucide-react';
import styles from './CashRechargeHistory.module.css';
import showToast from '@/components/Toast';
import { getCashRechargeList } from '@/services/asset';
import { CashRechargeOrder } from '@/types';
import { formatUSDT } from '@/utils/format';

const CashRechargeHistory: React.FC = () => {
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [data, setData] = useState<CashRechargeOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchList = async () => {
    try {
      setLoading(true);
      const res = await getCashRechargeList({ page: 1, pageSize: 20 });
      if (res && res.list) {
        setData(res.list);
      }
    } catch (error) {
      console.error('Fetch cash recharge list failed:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    
    fetchList();

    // Timer for pending orders
    const timer = setInterval(() => {
      // Force re-render to update countdown
      setData(prevData => [...prevData]); 
    }, 1000);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      clearInterval(timer);
    };
  }, []);

  const getStatusName = (status: string) => {
    switch (status) {
      case 'pending': return '待充值';
      case 'completed': return '已完成';
      case 'failed': return '失败';
      case 'expired': return '已过期';
      default: return status;
    }
  };

  const formatTimeLeft = (expireTimeStr?: string) => {
    if (!expireTimeStr) return '';
    const expireDate = new Date(expireTimeStr).getTime();
    const diff = Math.max(0, Math.floor((expireDate - Date.now()) / 1000));
    if (diff <= 0) return '已过期';
    const mins = Math.floor(diff / 60);
    const secs = diff % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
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

  const handleItemClick = (item: CashRechargeOrder) => {
    if (item.status === 'pending') {
      navigate('/customer-service');
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast.success('复制成功');
  };

  return (
    <div className={styles.container}>
      {/* Header */}
      <header className={`${styles.header} ${isScrolled ? styles.scrolled : ''}`}>
        <button onClick={() => navigate(-1)} className={styles.backButton}>
          <ArrowLeft size={24} />
        </button>
        <div className={styles.title}>现金充值记录</div>
      </header>

      <div className={styles.list}>
        {loading ? (
           <div className={styles.loadingState}>加载中...</div>
        ) : data.length > 0 ? (
          data.map((item) => (
            <div 
              key={item.id} 
              className={styles.card}
              onClick={() => handleItemClick(item)}
              style={{ cursor: item.status === 'pending' ? 'pointer' : 'default' }}
            >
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

              <div className={styles.cardBody}>
                <div className={styles.mainRow}>
                  <div className={styles.networkInfo}>
                    <span className={styles.networkBadge}>
                      {item.method === 'online_manual' ? '线上人工' : item.method}
                    </span>
                    <span className={styles.amount}>{formatUSDT(item.amount)} USDT</span>
                  </div>
                </div>

                {item.status === 'pending' && item.expiresAt && (
                  <div className={styles.countdownRow}>
                    <Timer size={14} />
                    <span>剩余时间: {formatTimeLeft(item.expiresAt)}</span>
                  </div>
                )}

                <div className={styles.footer}>
                  <span className={styles.date}>{formatDate(item.createdAt)}</span>
                  {item.status === 'pending' && <ChevronRight size={16} className={styles.arrow} />}
                </div>
              </div>
            </div>
          ))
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

export default CashRechargeHistory;
