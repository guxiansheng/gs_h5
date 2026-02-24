import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, ChevronRight, Timer, Copy } from 'lucide-react';
import styles from './ChainRechargeHistory.module.css';
import showToast from '@/components/Toast';
import { getRechargeOrderList } from '@/services/asset';
import type { RechargeOrderListItem, RechargeOrderStatus } from '@/types';
import { formatUSDT, formatDateTime } from '@/utils/format';

interface ChainRechargeRecord {
  id: string;
  orderNo: string;
  chain: string;
  address: string;
  amount: number;
  status: RechargeOrderStatus;
  statusName: string;
  time: string;
  expiresAt?: number;
  txHash?: string;
}

const ChainRechargeHistory: React.FC = () => {
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [data, setData] = useState<ChainRechargeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [page] = useState(1);

  useEffect(() => {
    window.scrollTo(0, 0);
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);

    // 加载充值订单列表
    loadRechargeList();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [page]);

  // 倒计时逻辑
  useEffect(() => {
    const timer = setInterval(() => {
      setData(prevData => prevData.map(item => {
        if (item.status === 'pending' && item.expiresAt) {
          if (Date.now() >= item.expiresAt) {
             return { ...item, status: 'expired', statusName: '已过期' };
          }
        }
        return item;
      }));
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, []);

  const loadRechargeList = async () => {
    try {
      setLoading(true);
      const response = await getRechargeOrderList({ page, pageSize: 20 });
      
      // 检查响应数据
      if (!response || !response.list) {
        console.warn('充值记录响应数据为空');
        setData([]);
        return;
      }
      
      // 转换数据格式
      const records: ChainRechargeRecord[] = response.list.map((item: RechargeOrderListItem) => {
        // 安全获取区块链信息
        const blockchainNetwork = item.blockchain?.network || '';
        
        return {
          id: item.id || '',
          orderNo: item.orderNo || '',
          chain: blockchainNetwork || 'BEP20',
          address: '', // 列表接口不返回地址，点击后查看详情
          amount: item.amount || 0,
          status: item.status || 'pending',
          statusName: getStatusName(item.status),
          time: formatDateTime(item.createdAt),
          expiresAt: item.status === 'pending' && item.createdAt 
            ? new Date(item.createdAt).getTime() + 15 * 60 * 1000 
            : undefined,
          txHash: item.txHash
        };
      });
      
      setData(records);
    } catch (error: any) {
      // 错误已在 request 拦截器中处理并显示
      console.error('加载充值记录失败:', error);
      setData([]); // 出错时设置为空数组
    } finally {
      setLoading(false);
    }
  };

  const getStatusName = (status: RechargeOrderStatus): string => {
    const statusMap: Record<RechargeOrderStatus, string> = {
      pending: '待支付',
      completed: '已完成',
      failed: '失败',
      expired: '已过期'
    };
    return statusMap[status] || status;
  };

  const formatTimeLeft = (expiresAt: number) => {
    const diff = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
    const mins = Math.floor(diff / 60);
    const secs = diff % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleItemClick = (item: ChainRechargeRecord) => {
    if (item.status === 'pending') {
      // 待支付订单，跳转到详情页继续支付
      navigate('/recharge/detail', { 
        state: { 
          orderId: item.id,
          from: 'history' // 标记来源为历史记录页面
        }
      });
    }
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast.success('复制成功');
    } catch (err) {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      showToast.success('复制成功');
      document.body.removeChild(textArea);
    }
  };

  return (
    <div className={styles.container}>
      {/* Header */}
      <header className={`${styles.header} ${isScrolled ? styles.scrolled : ''}`}>
        <button onClick={() => navigate(-1)} className={styles.backButton}>
          <ArrowLeft size={24} />
        </button>
        <div className={styles.title}>链上充值记录</div>
      </header>

      <div className={styles.list}>
        {loading ? (
          <div className={styles.emptyState}>
            <span className={styles.emptyText}>加载中...</span>
          </div>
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
                    {item.statusName}
                  </span>
                </div>
              </div>

              <div className={styles.cardBody}>
                <div className={styles.mainRow}>
                  <div className={styles.networkInfo}>
                    <span className={styles.networkBadge}>{item.chain}</span>
                    <span className={styles.amount}>{formatUSDT(item.amount)} USDT</span>
                  </div>
                </div>

                {item.status === 'pending' && item.expiresAt && (
                  <div className={styles.countdownRow}>
                    <Timer size={14} />
                    <span>剩余时间: {formatTimeLeft(item.expiresAt)}</span>
                  </div>
                )}

                {item.txHash && (
                  <div className={styles.infoBlock}>
                    <div className={styles.label}>交易哈希</div>
                    <div className={styles.hashRow}>
                      <span className={styles.hash}>{item.txHash}</span>
                      <button 
                        className={styles.copyBtn}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopy(item.txHash || '');
                        }}
                      >
                        <Copy size={14} />
                      </button>
                    </div>
                  </div>
                )}

                <div className={styles.footer}>
                  <span className={styles.date}>{item.time}</span>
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

export default ChainRechargeHistory;
