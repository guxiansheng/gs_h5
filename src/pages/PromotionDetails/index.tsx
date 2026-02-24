import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, FileText, ChevronDown, ChevronUp } from 'lucide-react';
import CalendarModal from '@/components/CalendarModal';
import { getAssetDetailList } from '@/services/asset';
import { AssetDetail, AssetDetailType, AssetDetailStatus } from '@/types';
import { formatUSDT } from '@/utils/format';
import styles from './PromotionDetails.module.css';

// Types
type PromotionTransactionType = 'all' | 'vip_salary' | 'direct_reward' | 'indirect_reward';

// Configuration
const CATEGORIES: { key: PromotionTransactionType; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'vip_salary', label: '推广VIP薪资' },
  { key: 'direct_reward', label: '直推奖励' },
  { key: 'indirect_reward', label: '团队奖励' },
];

// 状态映射
const STATUS_MAP: Record<AssetDetailStatus, string> = {
  completed: '已完成',
  processing: '处理中',
};

const PromotionDetails: React.FC = () => {
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeCategory, setActiveCategory] = useState<PromotionTransactionType>('all');
  
  // Data
  const [data, setData] = useState<AssetDetail[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  // @ts-expect-error - currentPage is used in setCurrentPage callback
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  
  // Date Filters
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  
  // Calendar Modal State
  const [calendarType, setCalendarType] = useState<'start' | 'end' | null>(null);
  
  // 展开的 remark IDs
  const [expandedRemarks, setExpandedRemarks] = useState<Set<string>>(new Set());
  
  // 使用 ref 防止重复请求
  const loadingRef = useRef(false);
  
  // 切换 remark 展开状态
  const toggleRemark = (id: string) => {
    setExpandedRemarks(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  // Scroll handler
  useEffect(() => {
    window.scrollTo(0, 0);
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // 加载数据函数
  const loadData = useCallback(async (page: number, isLoadMore = false) => {
    // 防止重复请求
    if (loadingRef.current) return;
    
    try {
      loadingRef.current = true;
      
      if (isLoadMore) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      
      // 构建请求参数
      const params: {
        page?: number;
        pageSize?: number;
        type?: AssetDetailType;
        startDate?: string;
        endDate?: string;
      } = {
        page,
        pageSize: 10, // 每页10条数据
      };

      // 只获取推广相关的类型
      if (activeCategory !== 'all') {
        params.type = activeCategory as AssetDetailType;
      }

      // 添加日期筛选
      if (startDate) {
        params.startDate = startDate;
      }
      if (endDate) {
        params.endDate = endDate;
      }

      const response = await getAssetDetailList(params);
      
      // 筛选只包含推广相关的类型 (vip_salary, direct_reward, indirect_reward)
      const promotionTypes: AssetDetailType[] = ['vip_salary', 'direct_reward', 'indirect_reward'];
      const filteredList = response.list.filter(item => promotionTypes.includes(item.type));
      
      if (isLoadMore) {
        // 追加数据
        setData(prev => [...prev, ...filteredList]);
      } else {
        // 替换数据
        setData(filteredList);
      }
      
      // 判断是否还有更多数据
      setHasMore(filteredList.length === 10);
      
    } catch (error) {
      console.error('获取推广明细失败:', error);
      if (!isLoadMore) {
        setData([]);
      }
    } finally {
      loadingRef.current = false;
      if (isLoadMore) {
        setLoadingMore(false);
      } else {
        setLoading(false);
      }
    }
  }, [activeCategory, startDate, endDate]);

  // 初始加载和筛选条件变化时重新获取数据
  useEffect(() => {
    // 重置页码和数据
    setCurrentPage(1);
    setHasMore(true);
    loadData(1, false);
  }, [loadData]);

  // 加载更多
  const loadMore = useCallback(() => {
    if (!loadingRef.current && !loadingMore && hasMore) {
      setCurrentPage(prev => {
        const nextPage = prev + 1;
        loadData(nextPage, true);
        return nextPage;
      });
    }
  }, [loadingMore, hasMore, loadData]);

  // 滚动监听 - 无限加载
  useEffect(() => {
    const handleScroll = () => {
      // 检查是否接近底部（距离底部200px时触发）
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const scrollHeight = document.documentElement.scrollHeight;
      const clientHeight = window.innerHeight;
      
      if (scrollHeight - scrollTop - clientHeight < 200) {
        loadMore();
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [loadMore]);

  const openCalendar = (type: 'start' | 'end') => {
    setCalendarType(type);
  };

  const handleDateSelect = (dateStr: string) => {
    if (calendarType === 'start') {
      setStartDate(dateStr);
    } else if (calendarType === 'end') {
      setEndDate(dateStr);
    }
  };

  // 格式化日期时间显示
  const formatDateTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  };

  return (
    <div className={styles.container}>
      {/* Header */}
      <header className={`${styles.header} ${isScrolled ? styles.scrolled : ''}`}>
        <button onClick={() => navigate(-1)} className={styles.backButton}>
          <ArrowLeft size={24} />
        </button>
        <div className={styles.title}>推广收益明细</div>
      </header>

      {/* Filter Section */}
      <div className={styles.filterSection}>
        {/* Date Range Picker */}
        <div className={styles.dateRangeRow}>
          <div className={styles.dateInputGroup}>
            <span className={styles.dateLabel}>开始时间</span>
            <div className={styles.dateInputWrapper} onClick={() => openCalendar('start')}>
              <Calendar size={16} color="var(--primary-color)" />
              <div className={styles.dateDisplay}>
                {startDate || '选择日期'}
              </div>
            </div>
          </div>
          
          <div className={styles.dateInputGroup}>
            <span className={styles.dateLabel}>结束时间</span>
            <div className={styles.dateInputWrapper} onClick={() => openCalendar('end')}>
              <Calendar size={16} color="var(--primary-color)" />
              <div className={styles.dateDisplay}>
                {endDate || '选择日期'}
              </div>
            </div>
          </div>
        </div>

        {/* Category Scrollable Tabs */}
        <div className={styles.categoryFilter}>
          {CATEGORIES.map((cat) => (
            <div
              key={cat.key}
              className={`${styles.filterChip} ${activeCategory === cat.key ? styles.active : ''}`}
              onClick={() => setActiveCategory(cat.key)}
            >
              {cat.label}
            </div>
          ))}
        </div>
      </div>

      {/* List Section */}
      <div className={styles.list}>
        {loading ? (
          <div className={styles.emptyState}>
            <span className={styles.emptyText}>加载中...</span>
          </div>
        ) : data.length > 0 ? (
          <>
            {data.map((item) => {
              const isExpanded = expandedRemarks.has(item.id);
              return (
                <div key={item.id} className={styles.card}>
                  {/* 第一行：类型名称 + 金额 */}
                  <div className={styles.cardRow}>
                    <span className={styles.typeName}>{item.title}</span>
                    <span className={`${styles.amount} ${item.amount >= 0 ? styles.income : styles.expense}`}>
                      {item.amount > 0 ? '+' : ''}{formatUSDT(item.amount)} USDT
                    </span>
                  </div>
                  
                  {/* 第二行：日期 + 状态 */}
                  <div className={styles.cardRow}>
                    <span className={styles.date}>{formatDateTime(item.createdAt)}</span>
                    <span className={`${styles.status} ${styles[item.status]}`}>
                      {STATUS_MAP[item.status]}
                    </span>
                  </div>
                  
                  {/* 第三行：备注（可展开） */}
                  {item.remark && (
                    <div 
                      className={styles.remarkRow}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleRemark(item.id);
                      }}
                    >
                      <span className={`${styles.remark} ${isExpanded ? styles.expanded : ''}`}>
                        {item.remark}
                      </span>
                      <span className={styles.remarkToggle}>
                        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
            
            {/* 加载更多提示 */}
            {loadingMore && (
              <div className={styles.loadingMore}>
                <span className={styles.loadingText}>加载中...</span>
              </div>
            )}
            
            {/* 没有更多数据提示 */}
            {!hasMore && data.length > 0 && (
              <div className={styles.noMore}>
                <span className={styles.noMoreText}>没有更多数据了</span>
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

      {/* Calendar Modal */}
      <CalendarModal 
        isOpen={!!calendarType}
        onClose={() => setCalendarType(null)}
        onSelect={handleDateSelect}
        title={calendarType === 'start' ? '选择开始时间' : '选择结束时间'}
        initialDate={calendarType === 'start' ? startDate : endDate}
      />
    </div>
  );
};

export default PromotionDetails;
















