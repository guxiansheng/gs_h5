import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  TrendingUp, 
  TrendingDown,
  UserCircle,
  Eye,
  EyeOff,
  Cpu,
  Globe,
  Zap,
  ShieldCheck,
  Bell,
  ChevronRight
} from 'lucide-react';
import styles from './Home.module.css';
import { useCountUp } from '@/hooks/useCountUp';
import { useTypewriter } from '@/hooks/useTypewriter';
import { usePrivacy } from '@/context/PrivacyContext';
import { useLauncher } from '@/context/LauncherContext';
import { isAuthenticated } from '@/services/auth';
import { getAssetInfo } from '@/services/asset';
import { getStockList } from '@/services/stock';
import { getAnnouncementList } from '@/services/announcement';
import { useStockSocket } from '@/hooks/useStockSocket';
import { AssetInfo, StockData, StockType, StockRealtimeData, Announcement } from '@/types';

// --- Components ---

// Typewriter Component for "HELLO, INVESTOR"
const TypewriterGreeting: React.FC = () => {
  const fullText = "HELLO, INVESTOR";
  // Speed up typing
  const { displayText } = useTypewriter(fullText, 100, 500);
  
  // Check if typing is complete
  const isTypingComplete = displayText === fullText;

  // Split logic to style "INVESTOR" differently if it's visible
  const renderText = () => {
    const splitIndex = displayText.indexOf('INVESTOR');
    if (splitIndex !== -1) {
      return (
        <>
          {displayText.slice(0, splitIndex)}
          <span className={styles.greetingHighlight}>INVESTOR</span>
        </>
      );
    }
    return displayText;
  };

  return (
    <h1 className={styles.greeting}>
      {renderText()}
      <span 
        className={styles.cursor} 
        style={{ opacity: isTypingComplete ? 0 : 1 }}
      >_</span>
    </h1>
  );
};

// Tech Style Mini Chart
const MiniChart: React.FC<{ 
  data: number[]; 
  width?: number; 
  height?: number; 
  color?: string; 
  strokeWidth?: number;
  showArea?: boolean;
}> = ({ data, width = 100, height = 40, color = '#2B90F5', strokeWidth = 2, showArea = false }) => {
  if (!data || data.length < 2) return null;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const stepX = width / (data.length - 1);
  const padding = 2; // avoid clipping

  const points = data.map((val, index) => {
    const x = index * stepX;
    const y = height - padding - ((val - min) / range) * (height - 2 * padding); 
    return `${x},${y}`;
  }).join(' ');

  // Create a safe ID for the gradient by removing non-alphanumeric characters
  const safeId = `grad-${color.replace(/[^a-zA-Z0-9]/g, '')}`;

  return (
    <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id={safeId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={color.includes('var') ? `var(--primary-color)` : color} stopOpacity={0.2} />
          <stop offset="100%" stopColor={color.includes('var') ? `var(--primary-color)` : color} stopOpacity={0} />
        </linearGradient>
      </defs>
      {showArea && (
        <polygon 
          points={`${0},${height} ${points} ${width},${height}`} 
          fill={`url(#${safeId})`} 
        />
      )}
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
};

// Introduction Section Component
const IntroductionSection: React.FC = () => {
  const features = [
    {
      id: 1,
      icon: Cpu,
      title: '双重价值引擎',
      desc: 'AI量化稳定收益 + 独角兽股权增值，年化可达517%。'
    },
    {
      id: 2,
      icon: Globe,
      title: '全球资金效率',
      desc: 'USDT全球入金，打破国界壁垒，即时到账。'
    },
    {
      id: 3,
      icon: Zap,
      title: '指数级市场裂变',
      desc: '基于强体验成交模型，见证真实AI盈利能力。'
    },
    {
      id: 4,
      icon: ShieldCheck,
      title: '透明信任体系',
      desc: '收益实时可查，底层资产权益真实可验证。'
    }
  ];

  return (
    <div className={styles.introSection}>
      <div className={styles.introHeader}>
        <h2 className={styles.introTitle}>智能财富生态</h2>
        <p className={styles.introSubtitle}>连接全球大众与顶级投资机会</p>
      </div>
      
      <div className={styles.featureGrid}>
        {features.map((feature) => (
          <div key={feature.id} className={styles.featureCard}>
            <div className={styles.featureIconBox}>
              <feature.icon size={24} className={styles.featureIcon} strokeWidth={1.5} />
            </div>
            <h3 className={styles.featureTitle}>{feature.title}</h3>
            <p className={styles.featureDesc}>{feature.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

// 股票行项目组件 - 支持价格变化动画
interface StockQuoteItemProps {
  stock: StockData;
  realtimeData?: StockRealtimeData;
  onClick: () => void;
}

const StockQuoteItem: React.FC<StockQuoteItemProps> = ({ stock, realtimeData, onClick }) => {
  // 使用实时数据或 API 数据
  const currentPrice = realtimeData?.currentPrice ?? (Number(stock.currentPrice) || 0);
  const changePercent = realtimeData?.changePercent ?? (Number(stock.changePercent) || 0);
  const isUp = changePercent >= 0;
  
  // 内部维护价格动画状态
  const [animClass, setAnimClass] = useState('');
  // 使用 ref 记录上一次价格
  const prevPriceRef = useRef<number | null>(null);
  // 增加一个 key 来强制触发动画重绘
  const [animKey, setAnimKey] = useState(0);

  // 监听 realtimeData 的更新（通过 updatedAt 时间戳）
  useEffect(() => {
    // 如果没有实时数据，初始化为 API 数据
    if (!realtimeData) {
      if (prevPriceRef.current === null) {
        prevPriceRef.current = currentPrice;
      }
      return;
    }
    
    const newPrice = realtimeData.currentPrice;
    
    // 首次收到实时数据，只记录价格不触发动画
    if (prevPriceRef.current === null) {
      prevPriceRef.current = newPrice;
      return;
    }
    
    // 价格发生变化时触发动画
    if (newPrice !== prevPriceRef.current) {
      const direction = newPrice > prevPriceRef.current ? 'up' : 'down';
      setAnimClass(direction === 'up' ? styles.priceFlashUp : styles.priceFlashDown);
      setAnimKey(k => k + 1);
      
      prevPriceRef.current = newPrice;

      // 动画结束后清除类名（动画时长为 0.5s）
      const timer = setTimeout(() => {
        setAnimClass('');
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [realtimeData?.updatedAt, currentPrice, stock.stockCode, realtimeData]);

  // 从1D图表中提取趋势数据用于迷你图表
  const trendData = stock.chart1D?.chartData?.map(point => point.close) || [];
  
  return (
    <div 
      className={styles.quoteItem}
      onClick={onClick}
      style={{ cursor: 'pointer' }}
    >
      <div className={styles.quoteInfo}>
        <span className={styles.quoteName}>{stock.stockName}</span>
        <span className={styles.quoteSymbol}>{stock.stockCode}</span>
      </div>
      
      <div className={styles.quoteChart}>
        {trendData.length > 0 && (
          <MiniChart 
            data={trendData} 
            width={80} 
            height={30} 
            color={isUp ? 'var(--up-color)' : 'var(--down-color)'} 
            strokeWidth={1.5}
          />
        )}
      </div>

      <div className={styles.quotePriceBlock}>
        <span 
          key={`price-${animKey}`} 
          className={`${styles.quotePrice} ${animClass}`}
        >
          {currentPrice.toFixed(2)}
        </span>
        <span 
          key={`change-${animKey}`}
          className={`${styles.quoteChange} ${isUp ? styles.up : styles.down} ${animClass}`}
        >
          {isUp ? '+' : ''}{changePercent.toFixed(2)}%
        </span>
      </div>
    </div>
  );
};

// --- Main Page Component ---

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [activeMarket, setActiveMarket] = useState<StockType>('us_stock');
  const [assetData, setAssetData] = useState<AssetInfo | null>(null);
  const [, setIsLoadingAsset] = useState(false);
  const [stockData, setStockData] = useState<StockData[]>([]);
  const [isLoadingStocks, setIsLoadingStocks] = useState(false);
  const [latestAnnouncement, setLatestAnnouncement] = useState<Announcement | null>(null);
  
  const { isPrivacyMode, togglePrivacyMode } = usePrivacy();
  const { isLauncherFinished } = useLauncher();
  const [isScrolled, setIsScrolled] = useState(() => window.scrollY > 20);
  
  // WebSocket 实时数据
  const { stockDataMap } = useStockSocket({
    autoConnect: true,
    stockType: activeMarket
  });
  
  // 追踪价格变化方向（用于动画）
  // 移除父组件的状态管理，改为由 StockQuoteItem 内部处理
  // const [priceDirections, setPriceDirections] = useState<Map<string, 'up' | 'down' | 'unchanged'>>(new Map());
  // const [animationKeys, setAnimationKeys] = useState<Map<string, number>>(new Map());
  // const prevPricesRef = useRef<Map<string, number>>(new Map());
  
  // 判断用户是否已登录
  const isLoggedIn = isAuthenticated();
  
  // 使用真实数据或默认值 - 未登录时显示 0.00
  const totalAsset = isLoggedIn ? Number(assetData?.totalAsset ?? 0) : 0;
  const cumulativeEarnings = isLoggedIn 
    ? Number(assetData?.totalFinancialIncome ?? 0) + Number(assetData?.totalPromotionIncome ?? 0)
    : 0;
  const yesterdayEarnings = isLoggedIn 
    ? Number(assetData?.yesterdayFinancialIncome ?? 0) + Number(assetData?.yesterdayPromotionIncome ?? 0)
    : 0;
  
  const displayTotal = useCountUp(totalAsset.toFixed(2), 2000, isLauncherFinished);
  const displayCumulative = useCountUp(cumulativeEarnings.toFixed(2), 2000, isLauncherFinished);
  const displayYesterday = useCountUp(yesterdayEarnings.toFixed(2), 2000, isLauncherFinished);
  
  const isCumulativePositive = cumulativeEarnings >= 0;
  const isYesterdayPositive = yesterdayEarnings >= 0;

  // 合并 API 数据和 WebSocket 实时数据
  const mergedStockData = useMemo(() => {
    return stockData.map(stock => {
      // 使用 stockCode 匹配 WebSocket 数据（WebSocket 的 symbol 对应 API 的 stockCode）
      const realtimeData = stockDataMap.get(stock.stockCode);
      return {
        stock,
        realtimeData
      };
    });
  }, [stockData, stockDataMap]);

  // 监听 WebSocket 数据变化
  // 移除父组件的监听逻辑，由 StockQuoteItem 内部处理
  /* 
  useEffect(() => {
    // ... 原有的监听逻辑已移除 ...
  }, [stockDataMap, animationKeys]); 
  */

  // 获取资产信息
  useEffect(() => {
    const fetchAssetInfo = async () => {
      // 只有在已登录时才获取资产信息
      if (!isAuthenticated()) {
        return;
      }

      setIsLoadingAsset(true);
      try {
        const data = await getAssetInfo();
        setAssetData(data);
      } catch (error) {
        console.error('获取资产信息失败:', error);
        // 保持使用默认值
      } finally {
        setIsLoadingAsset(false);
      }
    };

    fetchAssetInfo();
  }, []);

  // 获取最新公告
  useEffect(() => {
    const fetchLatestAnnouncement = async () => {
      try {
        const data = await getAnnouncementList();
        if (data.list && data.list.length > 0) {
          setLatestAnnouncement(data.list[0]);
        }
      } catch (error) {
        console.error('获取公告失败:', error);
        // 静默失败，不影响页面其他功能
      }
    };

    fetchLatestAnnouncement();
  }, []);

  // 获取股票列表
  useEffect(() => {
    const fetchStockList = async () => {
      setIsLoadingStocks(true);
      try {
        const data = await getStockList(activeMarket);
        setStockData(data);
        // 价格追踪已移至 StockQuoteItem 组件内部，无需清除
      } catch (error) {
        console.error('获取股票列表失败:', error);
        setStockData([]);
      } finally {
        setIsLoadingStocks(false);
      }
    };

    fetchStockList();
  }, [activeMarket]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    handleScroll(); // Check immediately
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className={styles.home}>
      {/* Header - Compact with Typewriter */}
      <div className={`${styles.header} ${isScrolled ? styles.scrolled : ''}`}>
        <div className={styles.greetingBox}>
          <TypewriterGreeting />
          <p className={styles.subtitle}>智能驱动财富增长</p>
        </div>
        <div 
          onClick={() => navigate(isAuthenticated() ? '/profile' : '/login')} 
          style={{ cursor: 'pointer' }}
        >
          <UserCircle size={32} color="#fff" strokeWidth={1.5} />
        </div>
      </div>

      {/* Assets Section - USDT */}
      <div className={styles.assetsPanel}>
        <div className={styles.assetsHeader}>
          <div className={styles.assetsLabel}>
            总资产 <span className={styles.unitBadge}>USDT</span>
          </div>
          <button 
            onClick={togglePrivacyMode} 
            className={styles.privacyBtn}
            aria-label={isPrivacyMode ? "显示金额" : "隐藏金额"}
          >
            {isPrivacyMode ? 
              <EyeOff size={16} color="var(--text-secondary)" /> : 
              <Eye size={16} color="var(--text-secondary)" />
            }
          </button>
        </div>
        <div className={styles.totalAssets}>
          {isPrivacyMode ? '****' : displayTotal} 
          <span className={styles.currencyUnit}>USDT</span>
        </div>
        
        <div className={styles.assetsFooter}>
          <div className={styles.profitItem}>
            <span className={styles.profitLabel}>累计收益 (USDT)</span>
            <div className={`
              ${styles.profitValue} 
              ${isCumulativePositive ? styles.up : styles.down}
            `}>
              {isPrivacyMode ? (
                <span>****</span>
              ) : (
                <>
                  {isCumulativePositive ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                  {isCumulativePositive ? '+' : ''}{displayCumulative}
                </>
              )}
            </div>
          </div>
          <div className={styles.profitItem} style={{ alignItems: 'flex-end' }}>
            <span className={styles.profitLabel}>昨日收益 (USDT)</span>
            <div className={`
              ${styles.profitValue} 
              ${isYesterdayPositive ? styles.up : styles.down}
            `}>
              {isPrivacyMode ? (
                <span>****</span>
              ) : (
                <>
                  {isYesterdayPositive ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                  {isYesterdayPositive ? '+' : ''}{displayYesterday}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Announcement Section */}
      {latestAnnouncement && (
        <div 
          className={styles.announcementPanel}
          onClick={() => navigate('/announcements')}
        >
          <div className={styles.announcementHeader}>
            <Bell size={16} className={styles.announcementIcon} />
            <span className={styles.announcementLabel}>系统公告</span>
          </div>
          <div className={styles.announcementContent}>
            <span className={styles.announcementTitle}>{latestAnnouncement.title}</span>
            <ChevronRight size={16} className={styles.announcementArrow} />
          </div>
        </div>
      )}

      {/* Introduction Section */}
      <IntroductionSection />

      {/* Market Quotes Section */}
      <div className={styles.marketSection}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>实时行情</h2>
          
          <div className={styles.tabs}>
            <button 
              className={`${styles.tab} ${activeMarket === 'us_stock' ? styles.active : ''}`}
              onClick={() => setActiveMarket('us_stock')}
            >
              美股
            </button>
            <button 
              className={`${styles.tab} ${activeMarket === 'hk_stock' ? styles.active : ''}`}
              onClick={() => setActiveMarket('hk_stock')}
            >
              港股
            </button>
            <button 
              className={`${styles.tab} ${activeMarket === 'crypto' ? styles.active : ''}`}
              onClick={() => setActiveMarket('crypto')}
            >
              Crypto
            </button>
          </div>
        </div>

        <div className={styles.quoteList}>
          {isLoadingStocks ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
              加载中...
            </div>
          ) : mergedStockData.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
              暂无数据
            </div>
          ) : (
            mergedStockData.map(({ stock, realtimeData }) => (
              <StockQuoteItem
                key={stock.id}
                stock={stock}
                realtimeData={realtimeData}
                onClick={() => {
                  // 行情详情需要登录才能查看
                  if (!isAuthenticated()) {
                    navigate('/login');
                    return;
                  }
                  navigate(`/quote/${stock.configId}`);
                }}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
