import React, { useEffect, useState, useMemo, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, TrendingUp, TrendingDown, Info, BarChart2, Zap, Rocket, Check, Activity, PieChart } from 'lucide-react';
import styles from './QuoteDetail.module.css';
import { getStockDetail } from '@/services/stock';
import { getProductList } from '@/services/product';
import { useStockRealtimeData } from '@/hooks/useStockSocket';
import { StockDetailResponse, ChartData } from '@/types';
import { formatUSDT } from '@/utils/format';

// --- Helper Functions ---

// 从图表数据中提取收盘价数据
const extractChartPrices = (chartData: ChartData | null | undefined): number[] => {
  if (!chartData || !chartData.chartData || chartData.chartData.length === 0) {
    return [];
  }
  return chartData.chartData.map(point => point.close);
};

// --- Product UI Interface ---
interface ProductUI {
  id: string;
  name: string;
  cycleLabel: string;
  price: number;
  displayDailyRate: string; // 显示收益率范围（如"0.8%-1.2%"）
  displayEstimatedEarnings: string; // 显示预估收益（如"24.50"）
  totalRate: number;
  features: string[];
  Icon: React.ElementType;
  theme: 'primary' | 'purple' | 'gold';
  badge?: string;
  description: string;
}

// 图标映射函数
const getIconByIndex = (index: number): React.ElementType => {
  const icons = [Zap, Rocket];
  return icons[index % icons.length];
};

// 主题映射函数（根据周期天数）
const getThemeByCycleDays = (cycleDays: number): 'primary' | 'purple' | 'gold' => {
  if (cycleDays <= 1) {
    return 'primary'; // 日包：蓝色
  } else if (cycleDays <= 7) {
    return 'purple'; // 周包：紫色
  } else {
    return 'gold'; // 月包：黄色
  }
};

// 徽章映射函数
const getBadgeByIndex = (index: number): string | undefined => {
  const badges = ['体验', '热门'];
  return badges[index % badges.length];
};

// Slogan映射函数（根据周期天数返回固定文案）
const getSloganByCycleDays = (cycleDays: number): string => {
  if (cycleDays <= 1) {
    return '新手入门首选';
  } else if (cycleDays <= 7) {
    return '进阶收益推荐';
  } else {
    return '财富增值优选';
  }
};

// --- Components ---

const DetailChart: React.FC<{ data: number[]; color: string; isUp: boolean }> = ({ data, color }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoverX, setHoverX] = useState<number | null>(null);
  
  const width = 100;
  const height = 60; // Adjusted aspect ratio
  const padding = 5;
  const volumeHeight = 15; // Bottom 15% for volume

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  
  // Calculate price points
  const points = data.map((val, index) => {
    const x = (index / (data.length - 1)) * width;
    const y = (height - volumeHeight - padding) - ((val - min) / range) * (height - volumeHeight - 2 * padding);
    return `${x},${y}`;
  }).join(' ');

  // Calculate volume bars (fake data based on price volatility)
  // 使用 useMemo 缓存成交量高度，只在 data 变化时重新生成
  const volumeHeights = useMemo(() => {
    return data.map(() => Math.random() * volumeHeight);
  }, [data.length]); // 依赖于数据长度，确保数据变化时更新

  const volumeBars = volumeHeights.map((barHeight, index) => {
    const x = (index / (data.length - 1)) * width;
    const y = height - barHeight;
    const barWidth = width / data.length;
    return (
      <rect 
        key={index}
        x={x} 
        y={y} 
        width={Math.max(0.5, barWidth * 0.8)} 
        height={barHeight} 
        fill={color} 
        opacity={0.3} 
      />
    );
  });

  const areaPoints = `${0},${height - volumeHeight} ${points} ${width},${height - volumeHeight}`;

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const relX = (x / rect.width) * width;
    setHoverX(Math.max(0, Math.min(width, relX)));
  };

  const handleMouseLeave = () => {
    setHoverX(null);
  };

  return (
    <div 
      ref={containerRef} 
      className={styles.chartContainer} 
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onTouchMove={(e) => {
         // Simple touch support
         if (!containerRef.current) return;
         const rect = containerRef.current.getBoundingClientRect();
         const touch = e.touches[0];
         const x = touch.clientX - rect.left;
         const relX = (x / rect.width) * width;
         setHoverX(Math.max(0, Math.min(width, relX)));
      }}
      onTouchEnd={handleMouseLeave}
    >
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
        <defs>
          <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.15" /> {/* Reduced opacity */}
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
          {/* Grid Pattern */}
          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
             <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="0.5"/>
          </pattern>
        </defs>

        {/* Background Grid */}
        <rect x="0" y="0" width={width} height={height} fill="url(#grid)" />
        
        {/* Horizontal Grid Lines */}
        <line x1="0" y1={height * 0.25} x2={width} y2={height * 0.25} stroke="rgba(255,255,255,0.05)" strokeWidth="0.2" />
        <line x1="0" y1={height * 0.5} x2={width} y2={height * 0.5} stroke="rgba(255,255,255,0.05)" strokeWidth="0.2" />
        <line x1="0" y1={height * 0.75} x2={width} y2={height * 0.75} stroke="rgba(255,255,255,0.05)" strokeWidth="0.2" />

        {/* Volume Bars */}
        <g>{volumeBars}</g>

        {/* Area */}
        <path d={`M ${areaPoints} Z`} fill="url(#chartGradient)" />
        
        {/* Line */}
        <polyline
          points={points}
          fill="none"
          stroke={color}
          strokeWidth="0.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />

        {/* Crosshair */}
        {hoverX !== null && (
           <line 
             x1={hoverX} 
             y1="0" 
             x2={hoverX} 
             y2={height} 
             stroke="rgba(255,255,255,0.5)" 
             strokeWidth="0.5" 
             strokeDasharray="2 2"
           />
        )}
        
        {/* Min/Max Labels */}
        <text x="2" y="6" fontSize="3" fill="var(--text-tertiary)">{max.toFixed(2)}</text>
        <text x="2" y={height - volumeHeight - 2} fontSize="3" fill="var(--text-tertiary)">{min.toFixed(2)}</text>
      </svg>
    </div>
  );
};

// --- Main Page Component ---

const QuoteDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [stockDetail, setStockDetail] = useState<StockDetailResponse | null>(null);
  const [timeFrame, setTimeFrame] = useState<'1H' | '1D' | '1W' | '1M' | '1Y'>('1D');
  const [isScrolled, setIsScrolled] = useState(() => window.scrollY > 20);
  const [isLoading, setIsLoading] = useState(false);
  const [recommendedProducts, setRecommendedProducts] = useState<ProductUI[]>([]);
  
  // WebSocket 实时数据 - 使用股票代码订阅
  const { realtimeData, priceDirection, animationKey, isConnected } = useStockRealtimeData(
    stockDetail?.config.stockCode
  );

  useEffect(() => {
    const fetchStockDetail = async () => {
      if (!id) return;
      
      setIsLoading(true);
      try {
        const data = await getStockDetail(id);
        setStockDetail(data);
      } catch (error) {
        console.error('获取股票详情失败:', error);
        setStockDetail(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStockDetail();
  }, [id]);

  // 获取推荐产品
  useEffect(() => {
    const fetchRecommendedProducts = async () => {
      try {
        const response = await getProductList(1, 2); // 只获取前2个产品
        
        // 将API数据转换为UI需要的格式
        const productsUI: ProductUI[] = response.list.map((product, index) => ({
          id: product.id,
          name: product.productName,
          cycleLabel: `${product.cycleDays}天`,
          price: product.price,
          displayDailyRate: product.displayDailyRate, // 使用服务端返回的显示收益率
          displayEstimatedEarnings: product.displayEstimatedEarnings, // 使用服务端返回的显示预估收益
          totalRate: product.estimatedReturnRate * 100, // 转换为百分比
          features: product.tags.slice(0, 2), // 取前两个标签作为特性
          Icon: getIconByIndex(index),
          theme: getThemeByCycleDays(product.cycleDays), // 根据周期天数设置主题
          badge: getBadgeByIndex(index),
          description: getSloganByCycleDays(product.cycleDays) // 使用固定slogan
        }));

        setRecommendedProducts(productsUI);
      } catch (error) {
        console.error('获取推荐产品失败:', error);
        setRecommendedProducts([]);
      }
    };

    fetchRecommendedProducts();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // 根据时间框架获取当前图表数据
  const currentChartData = useMemo(() => {
    if (!stockDetail) return [];
    return extractChartPrices(stockDetail.charts[timeFrame]);
  }, [stockDetail, timeFrame]);

  if (isLoading) {
    return (
      <div className={styles.container}>
        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
          加载中...
        </div>
      </div>
    );
  }

  if (!stockDetail) {
    return (
      <div className={styles.container}>
        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
          暂无数据
        </div>
      </div>
    );
  }

  // 使用 WebSocket 实时数据 或 API 数据
  const currentPrice = realtimeData?.currentPrice ?? (Number(stockDetail.latestData.currentPrice) || 0);
  const priceChange = realtimeData?.priceChange ?? (Number(stockDetail.latestData.priceChange) || 0);
  const changePercent = realtimeData?.changePercent ?? (Number(stockDetail.latestData.changePercent) || 0);
  const isUp = changePercent >= 0;
  const color = isUp ? 'var(--up-color)' : 'var(--down-color)';
  
  // 价格变化动画类名
  const priceAnimClass = priceDirection === 'up' 
    ? styles.priceFlashUp 
    : priceDirection === 'down' 
      ? styles.priceFlashDown 
      : '';

  return (
    <div className={styles.container}>
      {/* Fixed Header */}
      <header className={`${styles.header} ${isScrolled ? styles.scrolled : ''}`}>
        <button onClick={() => navigate(-1)} className={styles.backButton}>
          <ArrowLeft size={24} />
        </button>
        {/* Title always visible now */}
        <div className={styles.title}>
          {stockDetail.config.stockName}
        </div>
        <div style={{ width: '40px' }} />
      </header>

      {/* Main Info - Flex Layout */}
      <div className={styles.mainInfo}>
        <div className={styles.infoLeft}>
           <span className={styles.symbol}>{stockDetail.config.stockCode}</span>
           <span className={styles.name}>{stockDetail.config.stockName}</span>
           {/* WebSocket 连接状态指示 */}
           {isConnected && (
             <span className={styles.liveIndicator}>
               <span className={styles.liveDot} />
               实时
             </span>
           )}
        </div>
        <div className={styles.infoRight}>
           {/* 使用 key 强制动画元素重新渲染，确保动画每次都能触发 */}
           <span 
             key={`price-${animationKey}`}
             className={`${styles.price} ${priceAnimClass}`}
           >
             {currentPrice.toFixed(2)}
           </span>
           <div 
             key={`change-${animationKey}`}
             className={`${styles.changeBlock} ${isUp ? styles.up : styles.down} ${priceAnimClass}`}
           >
            {isUp ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
            <span>{isUp ? '+' : ''}{changePercent.toFixed(2)}%</span>
          </div>
        </div>
      </div>

      {/* Time Frame Tabs */}
      <div className={styles.timeTabs}>
        {(['1H', '1D', '1W', '1M', '1Y'] as const).map(t => (
          <button 
            key={t}
            className={`${styles.timeTab} ${timeFrame === t ? styles.active : ''}`}
            onClick={() => setTimeFrame(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Chart Section */}
      <div className={styles.chartSection}>
        {currentChartData.length > 0 ? (
          <DetailChart data={currentChartData} color={color} isUp={isUp} />
        ) : (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
            暂无图表数据
          </div>
        )}
      </div>

      {/* Key Stats Grid */}
      <div className={styles.statsSection}>
        <h3 className={styles.sectionTitle}>
           <BarChart2 size={16} /> 关键数据
        </h3>
        <div className={styles.statsGrid}>
          <div className={styles.statItem}>
            <div className={styles.statHeader}>
              <Activity size={12} className={styles.statIcon} />
              <span className={styles.statLabel}>当前价格</span>
            </div>
            {/* 移除动画 key 和动画类名，只显示数值 */}
            <div className={styles.statValue}>
              {currentPrice.toFixed(2)}
            </div>
          </div>
          <div className={styles.statItem}>
             <div className={styles.statHeader}>
              <TrendingUp size={12} className={styles.statIcon} />
              <span className={styles.statLabel}>涨跌额</span>
            </div>
            {/* 移除动画 key 和动画类名，只显示数值 */}
            <div className={styles.statValue}>
              {priceChange >= 0 ? '+' : ''}
              {priceChange.toFixed(2)}
            </div>
          </div>
          <div className={styles.statItem}>
             <div className={styles.statHeader}>
              <BarChart2 size={12} className={styles.statIcon} />
              <span className={styles.statLabel}>涨跌幅</span>
            </div>
            {/* 移除动画 key 和动画类名，只显示数值 */}
            <div className={styles.statValue}>
              {changePercent >= 0 ? '+' : ''}
              {changePercent.toFixed(2)}%
            </div>
          </div>
          <div className={styles.statItem}>
             <div className={styles.statHeader}>
              <PieChart size={12} className={styles.statIcon} />
              <span className={styles.statLabel}>股票类型</span>
            </div>
            <div className={styles.statValue}>
              {stockDetail.config.stockType === 'us_stock' ? '美股' : 
               stockDetail.config.stockType === 'hk_stock' ? '港股' : 
               '数字货币'}
            </div>
          </div>
        </div>
      </div>

      {/* Description */}
      <div className={styles.descriptionSection}>
        <h3 className={styles.sectionTitle}>
          <Info size={16} /> 简介
        </h3>
        <p className={styles.descriptionText}>
          {stockDetail.config.stockName} ({stockDetail.config.stockCode}) 是一支
          {stockDetail.config.stockType === 'us_stock' ? '美国股票' : 
           stockDetail.config.stockType === 'hk_stock' ? '香港股票' : 
           '数字货币'}。
          当前价格为 {currentPrice.toFixed(2)}，
          {isUp ? '上涨' : '下跌'} {Math.abs(changePercent).toFixed(2)}%。
        </p>
      </div>

      {/* Product Recommendations */}
      <div className={styles.recommendSection}>
        <h3 className={styles.sectionTitle}>
          <Rocket size={16} /> 产品推荐
        </h3>
        {recommendedProducts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '1rem', color: 'var(--text-secondary)' }}>
            暂无推荐产品
          </div>
        ) : (
          <div className={styles.productList}>
            {recommendedProducts.map((product) => {
             const { Icon, theme } = product;

             return (
               <div 
                 key={product.id} 
                 className={`${styles.productCard} ${styles[theme]}`}
                 onClick={() => navigate(`/product/${product.id}`)}
                 style={{ cursor: 'pointer' }}
               >
                  {product.badge && <div className={styles.badge}>{product.badge}</div>}
                  
                  {/* Main Content */}
                  <div className={styles.cardMain}>
                    <div className={styles.leftSection}>
                      <div className={styles.iconWrapper}>
                        <Icon size={22} strokeWidth={2.5} />
                      </div>
                      <div className={styles.productMeta}>
                        <h3 className={styles.productName}>{product.name}</h3>
                        <span className={styles.productDesc}>{product.description}</span>
                      </div>
                    </div>
                  </div>

                  {/* Data Grid - 2x2 Layout */}
                  <div className={styles.dataGrid}>
                     <div className={styles.dataItem}>
                        <span className={styles.dataLabel}>日收益率</span>
                        <span className={styles.roiValue}>{product.displayDailyRate}</span>
                     </div>
                     <div className={styles.dataItem}>
                        <span className={styles.dataLabel}>周期</span>
                        <span className={styles.dataValue}>{product.cycleLabel}</span>
                     </div>
                     <div className={styles.dataItem}>
                        <span className={styles.dataLabel}>起投</span>
                        <span className={styles.dataValue}>{formatUSDT(product.price)}U</span>
                     </div>
                     <div className={styles.dataItem}>
                        <span className={styles.dataLabel}>预计收益</span>
                        <span className={styles.profitValue}>+{product.displayEstimatedEarnings}U</span>
                     </div>
                  </div>

                  {/* Features List */}
                  <div className={styles.featuresList}>
                    {product.features.map((feature, idx) => (
                      <div key={idx} className={styles.featureItem}>
                        <Check size={10} strokeWidth={4} className={styles.checkIcon} />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
               </div>
             );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default QuoteDetail;
