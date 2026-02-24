import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Zap, 
  Rocket, 
  Crown, 
  Calendar,
  Clock,
  PackageOpen
} from 'lucide-react';
import { getMyOrders } from '@/services/product';
import { MyOrderItem } from '@/types';
import { formatUSDT, formatDateTime, formatPercent } from '@/utils/format';
import Toast from '@/components/Toast';
import styles from './MyProducts.module.css';

// 产品展示类型（含UI相关属性）
interface ProductDisplay {
  id: string;
  name: string;
  description: string;
  theme: 'primary' | 'purple' | 'gold';
  Icon: React.ElementType;
  status: 'running' | 'ended';
  principal: number;      // 本金
  accumulated: number;    // 累计收益
  expiryDate: string;     // 到期日期
  dailyRate: number;      // 日收益率
  startTime: string;      // 开始时间
  quantity: number;       // 购买数量
  unitPrice: number;      // 产品单价
}

const MyProducts: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'running' | 'ended'>('running');
  const [isScrolled, setIsScrolled] = useState(false);
  const [products, setProducts] = useState<ProductDisplay[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // 根据产品名称或标签确定主题和图标
  const getProductTheme = (productName: string, tags: string[]): { 
    theme: 'primary' | 'purple' | 'gold'; 
    Icon: React.ElementType 
  } => {
    const name = productName.toLowerCase();
    const tagString = tags.join(' ').toLowerCase();
    
    // 月包或高级产品 - 金色/皇冠
    if (name.includes('月包') || name.includes('尊享') || name.includes('vip') || 
        tagString.includes('月包') || tagString.includes('vip')) {
      return { theme: 'gold', Icon: Crown };
    }
    
    // 周包或进阶产品 - 紫色/火箭
    if (name.includes('周包') || name.includes('进阶') || name.includes('优选') ||
        tagString.includes('周包') || tagString.includes('进阶')) {
      return { theme: 'purple', Icon: Rocket };
    }
    
    // 日包或新手产品 - 主色/闪电
    return { theme: 'primary', Icon: Zap };
  };

  // 将 API 数据转换为展示数据
  const convertToDisplay = (order: MyOrderItem): ProductDisplay => {
    const { theme, Icon } = getProductTheme(order.product.productName, order.product.tags);
    
    return {
      id: order.id,
      name: order.product.productName,
      description: order.product.slogan,
      theme,
      Icon,
      status: order.status === 'active' ? 'running' : 'ended',
      principal: order.purchaseAmount,
      accumulated: order.totalIncome,
      expiryDate: formatDateTime(order.expireAt, 'date'),
      dailyRate: order.product.dailyRate * 100, // 转换为百分比显示
      startTime: formatDateTime(order.createdAt, 'datetime'), // 显示完整日期时间（含时分秒）
      quantity: order.quantity, // 购买数量
      unitPrice: order.purchaseAmount / order.quantity // 产品单价
    };
  };

  // 获取订单数据
  const fetchOrders = async () => {
    try {
      setLoading(true);
      const status = activeTab === 'running' ? 'active' : 'completed';
      const response = await getMyOrders({ 
        page: 1, 
        pageSize: 100, 
        status 
      });
      
      const displayProducts = response.list.map(convertToDisplay);
      setProducts(displayProducts);
    } catch (error) {
      console.error('获取订单列表失败:', error);
      Toast.error('获取订单列表失败，请稍后重试');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  // Tab 切换或初次加载时获取数据
  useEffect(() => {
    fetchOrders();
  }, [activeTab]);

  return (
    <div className={styles.container}>
      {/* Header */}
      <header className={`${styles.header} ${isScrolled ? styles.scrolled : ''}`}>
        <button onClick={() => navigate(-1)} className={styles.backButton}>
          <ArrowLeft size={24} />
        </button>
        <div className={styles.title}>我的产品</div>
      </header>

      {/* Filter Tabs */}
      <div className={styles.filterTabs}>
        <div 
          className={`${styles.tabItem} ${activeTab === 'running' ? styles.active : ''}`}
          onClick={() => setActiveTab('running')}
        >
          进行中
        </div>
        <div 
          className={`${styles.tabItem} ${activeTab === 'ended' ? styles.active : ''}`}
          onClick={() => setActiveTab('ended')}
        >
          已结束
        </div>
      </div>

      {/* Product List */}
      <div className={styles.productList}>
        {loading ? (
          <div className={styles.emptyState}>
            <span>加载中...</span>
          </div>
        ) : products.length > 0 ? (
          products.map((product) => {
            const { Icon, theme } = product;
            return (
              <div 
                key={product.id} 
                className={`${styles.productCard} ${styles[theme]}`}
                onClick={() => {}} // Keep click effect (e.g. cursor: pointer via CSS if active) but no navigation
              >
                {/* Status Badge */}
                <div className={`${styles.statusBadge} ${product.status === 'running' ? styles.statusRunning : styles.statusEnded}`}>
                  {product.status === 'running' ? <Clock size={12} /> : <Calendar size={12} />}
                  <span>{product.status === 'running' ? '收益中' : '已结算'}</span>
                </div>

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
                  {/* No Buy Button */}
                </div>

                {/* Data Grid - 2x3 Layout */}
                <div className={styles.dataGrid}>
                  <div className={styles.dataItem}>
                    <span className={styles.dataLabel}>累计收益</span>
                    <span className={`${styles.dataValue} ${styles.earningsValue}`}>+{formatUSDT(product.accumulated)} U</span>
                  </div>
                  <div className={styles.dataItem}>
                    <span className={styles.dataLabel}>本金</span>
                    <span className={styles.dataValue}>{formatUSDT(product.principal)} U</span>
                  </div>
                  <div className={styles.dataItem}>
                    <span className={styles.dataLabel}>购买数量</span>
                    <span className={styles.dataValue}>{product.quantity}</span>
                  </div>
                  <div className={styles.dataItem}>
                    <span className={styles.dataLabel}>产品单价</span>
                    <span className={styles.dataValue}>{formatUSDT(product.unitPrice)} U</span>
                  </div>
                  <div className={styles.dataItem}>
                    <span className={styles.dataLabel}>到期日期</span>
                    <span className={styles.dataValue}>{product.expiryDate}</span>
                  </div>
                  <div className={styles.dataItem}>
                    <span className={styles.dataLabel}>日收益率</span>
                    <span className={styles.rateValue}>{formatPercent(product.dailyRate)}%</span>
                  </div>
                </div>

                {/* Extra Footer Info */}
                <div className={styles.extraInfo}>
                  <div className={styles.expiryDate}>
                    <span>购买时间: {product.startTime}</span>
                  </div>
                  {product.status === 'running' && (
                     <span style={{ color: 'var(--primary-color)' }}>进行中</span>
                  )}
                </div>

              </div>
            );
          })
        ) : (
          <div className={styles.emptyState}>
            <PackageOpen size={48} strokeWidth={1} />
            <span>暂无相关产品</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyProducts;

