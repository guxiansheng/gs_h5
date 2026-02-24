import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, Copy } from 'lucide-react';
import styles from './CashWithdrawHistory.module.css';
import showToast from '@/components/Toast';
import { getCashWithdrawList } from '@/services/asset';
import { CashWithdrawListItem } from '@/types';
import { formatUSDT, formatDateTime } from '@/utils/format';

const CashWithdrawHistory: React.FC = () => {
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [list, setList] = useState<CashWithdrawListItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await getCashWithdrawList({ page: 1, pageSize: 20 });
        setList(res.list || []);
      } catch (error) {
        console.error('Fetch cash withdraw list error:', error);
        // Toast handled by interceptor
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast.success('复制成功');
  };

  return (
    <div className={styles.container}>
      <header className={`${styles.header} ${isScrolled ? styles.scrolled : ''}`}>
        <button onClick={() => navigate(-1)} className={styles.backButton}>
          <ArrowLeft size={24} />
        </button>
        <div className={styles.title}>现金提现记录</div>
      </header>

      <div className={styles.list}>
        {loading ? (
          <div className={styles.loadingState}>
            <span>加载中...</span>
          </div>
        ) : list.length > 0 ? (
          list.map((item) => (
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
                    {item.statusText || (item.status === 'processing' ? '处理中' : item.status === 'completed' ? '已完成' : '已拒绝')}
                  </span>
                </div>
              </div>

              <div className={styles.cardBody}>
                <div className={styles.mainRow}>
                  <div className={styles.networkInfo}>
                    <span className={styles.networkBadge}>
                      {item.methodText || item.method}
                    </span>
                    <span className={styles.amount}>
                      {formatUSDT(item.amount)} USDT
                    </span>
                  </div>
                </div>

                <div className={styles.infoBlock}>
                  <div className={styles.label}>收款信息</div>
                  <div className={styles.addressRow}>
                    <span className={styles.address}>{item.realName} | {item.alipayAccount}</span>
                  </div>
                </div>

                <div className={styles.footer}>
                  <span className={styles.date}>{formatDateTime(item.createdAt)}</span>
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

export default CashWithdrawHistory;
