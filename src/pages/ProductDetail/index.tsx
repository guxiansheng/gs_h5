import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Zap, 
  Rocket, 
  Crown, 
  Check, 
  Minus, 
  Plus, 
  ShoppingCart,
  Info,
  ShieldCheck
} from 'lucide-react';
import styles from './ProductDetail.module.css';
import ConfirmOrderModal from '@/components/ConfirmOrderModal';
import { getProductDetail, purchaseProduct } from '@/services/product';
import Toast from '@/components/Toast';
import { formatUSDT } from '@/utils/format';

// --- UI Product Interface ---
interface ProductDetailUI {
  id: string;
  name: string;
  cycleLabel: string;
  cycleDays: number;
  price: number;
  dailyRate: number; // 保留用于计算预期收益
  displayDailyRate: string; // 显示收益率范围（如"0.8%-1.2%"）
  displayEstimatedEarnings: string; // 显示预估收益（如"24.50"）
  totalRate: number;
  features: string[];
  tags: string[];
  Icon: React.ElementType;
  theme: 'primary' | 'purple' | 'gold';
  badge?: string;
  description: string;
  detailContent: string;
  equityContent: string;
  purchaseLimit: number; // 购买数量限制
}

// 图标映射函数
const getIconByIndex = (index: number): React.ElementType => {
  const icons = [Zap, Rocket, Crown];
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
const getBadgeByIndex = (cycleDays: number): string | undefined => {
  if (cycleDays <= 1) return '体验';
  if (cycleDays <= 7) return '热门';
  return '限时';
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

const DetailRenderer: React.FC<{ content: string }> = ({ content }) => {
  // Simple "Markdown" renderer for demo purposes
  // In a real app, use react-markdown
  const lines = content.split('\n').filter(line => line.trim() !== '');
  
  return (
    <div className={styles.markdownContent}>
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (trimmed.startsWith('#### ')) {
          return <h4 key={idx}>{trimmed.replace('#### ', '')}</h4>;
        } else if (trimmed.startsWith('- ')) {
          return (
            <ul key={idx}>
              <li>{trimmed.replace('- ', '')}</li>
            </ul>
          );
        } else if (trimmed.startsWith('1. ')) {
           return (
             <p key={idx} style={{ paddingLeft: '10px' }}>{trimmed}</p>
           );
        } else if (trimmed.startsWith('2. ')) {
           return (
             <p key={idx} style={{ paddingLeft: '10px' }}>{trimmed}</p>
           );
        } else if (trimmed.startsWith('3. ')) {
           return (
             <p key={idx} style={{ paddingLeft: '10px' }}>{trimmed}</p>
           );
        }
        else {
          return <p key={idx}>{trimmed}</p>;
        }
      })}
    </div>
  );
};

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<ProductDetailUI | null>(null);
  const [isScrolled, setIsScrolled] = useState(() => window.scrollY > 20);
  const [amount, setAmount] = useState(1);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isPageLoading, setIsPageLoading] = useState(true); // 页面初始加载状态
  const [isPurchasing, setIsPurchasing] = useState(false); // 购买处理中状态
  const [errorTrigger, setErrorTrigger] = useState(0);

  useEffect(() => {
    const fetchProductDetail = async () => {
      if (!id) return;

      setIsPageLoading(true);
      try {
        const data = await getProductDetail(id);
        
        // 转换为UI需要的格式
        const productUI: ProductDetailUI = {
          id: data.id,
          name: data.productName,
          cycleLabel: `${data.cycleDays}天`,
          cycleDays: data.cycleDays,
          price: data.price,
          dailyRate: data.dailyRate * 100, // 保留用于计算预期收益
          displayDailyRate: data.displayDailyRate, // 使用服务端返回的显示收益率
          displayEstimatedEarnings: data.displayEstimatedEarnings, // 使用服务端返回的显示预估收益
          totalRate: data.estimatedReturnRate * 100, // 转换为百分比
          features: data.tags.slice(0, 2), // 取前两个标签作为特性
          tags: data.tags,
          Icon: getIconByIndex(parseInt(id) || 0),
          theme: getThemeByCycleDays(data.cycleDays),
          badge: getBadgeByIndex(data.cycleDays),
          description: data.slogan || getSloganByCycleDays(data.cycleDays), // 优先使用API的slogan，否则使用固定slogan
          detailContent: data.productDetail || '暂无详细介绍',
          equityContent: data.productRights || '暂无权益说明',
          purchaseLimit: data.purchaseLimit // 购买数量限制
        };

        setProduct(productUI);
      } catch (error) {
        console.error('获取产品详情失败:', error);
        Toast.error('获取产品详情失败，请稍后重试');
      } finally {
        setIsPageLoading(false);
      }
    };

    fetchProductDetail();
  }, [id]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    // Call immediately to set initial state
    handleScroll();

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleDecrease = () => {
    if (amount > 1) setAmount(a => a - 1);
  };

  const handleIncrease = () => {
    if (!product) return;
    if (amount < product.purchaseLimit) {
      setAmount(a => a + 1);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!product) return;
    const val = parseInt(e.target.value);
    if (!isNaN(val) && val >= 1 && val <= product.purchaseLimit) {
      setAmount(val);
    } else if (val > product.purchaseLimit) {
      setAmount(product.purchaseLimit);
      Toast.error(`最多只能购买${product.purchaseLimit}个`);
    } else if (e.target.value === '') {
      setAmount(1); // Default to 1 if cleared, or handle as string
    }
  };

  const handleBuyClick = () => {
    setIsConfirmModalOpen(true);
  };

  const handleConfirmPayment = async (password: string) => {
    if (!id || !product) {
      Toast.error('产品信息加载失败，请刷新页面重试');
      return;
    }

    setIsPurchasing(true);
    try {
      // 调用购买产品API
      const orderData = await purchaseProduct({
        productId: id,
        quantity: amount,
        password: password
      });

      // 购买成功后关闭确认模态框
      setIsConfirmModalOpen(false);

      // Calculate expected profit for success page - 使用服务端返回的单份预估收益
      const totalAmount = orderData.purchaseAmount;
      const singleEarnings = parseFloat(product.displayEstimatedEarnings) || 0;
      const expectedProfit = singleEarnings * amount;

      // 跳转到成功页面
      navigate('/order/success', {
        state: {
          productName: product.name,
          amount: totalAmount,
          expectedProfit: expectedProfit.toFixed(2),
          cycleDays: product.cycleDays,
          orderId: orderData.id,
          orderNo: orderData.orderNo
        }
      });
    } catch (error: any) {
      console.error('购买产品失败:', error);
      // 全局拦截器已经显示了错误提示，这里不需要重复显示
      // 购买失败时保持模态框打开，让用户可以重试
      // 触发密码清空（使用时间戳避免闪烁）
      setErrorTrigger(Date.now());
    } finally {
      setIsPurchasing(false);
    }
  };

  if (isPageLoading) {
    return (
      <div className={styles.container}>
        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
          加载中...
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className={styles.container}>
        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
          产品不存在
        </div>
      </div>
    );
  }

  const { Icon, theme } = product;

  return (
    <div className={styles.container}>
      {/* Header */}
      <header className={`${styles.header} ${isScrolled ? styles.scrolled : ''}`}>
        <button onClick={() => navigate(-1)} className={styles.backButton}>
          <ArrowLeft size={24} />
        </button>
        <div className={styles.title}>
          {product.name}
        </div>
        <div style={{ width: '40px' }} /> {/* Spacer */}
      </header>

      {/* Product Info Card */}
      <div className={`${styles.productInfoCard} ${styles[theme]}`}>
        {product.badge && <div className={styles.badge}>{product.badge}</div>}
        
        <div className={styles.cardMain}>
          <div className={styles.leftSection}>
            <div className={styles.iconWrapper}>
              <Icon size={24} strokeWidth={2.5} />
            </div>
            <div className={styles.productMeta}>
              <h1 className={styles.productName}>{product.name}</h1>
              <span className={styles.productDesc}>{product.description}</span>
            </div>
          </div>
        </div>

        {/* Data Grid */}
        <div className={styles.dataGrid}>
           <div className={`${styles.dataItem} ${styles.rateItem}`}>
              <span className={styles.roiValue}>{product.displayDailyRate}</span>
              <span className={styles.dataLabel}>日收益率</span>
           </div>
           <div className={styles.verticalDivider} />
           <div className={styles.dataItem}>
              <span className={styles.dataValue}>{product.cycleLabel}</span>
              <span className={styles.dataLabel}>周期</span>
           </div>
           <div className={styles.verticalDivider} />
           <div className={styles.dataItem}>
              <span className={styles.dataValue}>{formatUSDT(product.price)}U</span>
              <span className={styles.dataLabel}>起投</span>
           </div>
        </div>

        {/* Tags */}
        <div className={styles.featuresList}>
          {product.tags.map((tag, idx) => (
            <div key={idx} className={`${styles.featureTag} ${styles.active}`}>
              <Check size={12} strokeWidth={3} />
              {tag}
            </div>
          ))}
          {product.features.map((feature, idx) => (
             <div key={`feat-${idx}`} className={styles.featureTag}>
               {feature}
             </div>
          ))}
        </div>
      </div>

      {/* Product Details Section */}
      <div className={styles.detailSection}>
        <div className={styles.sectionHeader}>
          <Info size={18} className={styles.sectionIcon} />
          <h3 className={styles.sectionTitle}>产品详情</h3>
        </div>
        <DetailRenderer content={product.detailContent} />
      </div>

      {/* Equity Section */}
      <div className={styles.detailSection} style={{ marginBottom: 20 }}>
        <div className={styles.sectionHeader}>
          <ShieldCheck size={18} className={styles.sectionIcon} />
          <h3 className={styles.sectionTitle}>产品权益</h3>
        </div>
        <DetailRenderer content={product.equityContent} />
      </div>

      {/* Bottom Action Bar */}
      <div className={styles.actionBar}>
        <div className={styles.amountControl}>
          <button className={styles.amountBtn} onClick={handleDecrease} disabled={amount <= 1}>
            <Minus size={18} />
          </button>
          <input 
            type="number" 
            className={styles.amountInput} 
            value={amount} 
            onChange={handleInputChange} 
            min="1"
            max={product.purchaseLimit}
          />
          <button className={styles.amountBtn} onClick={handleIncrease} disabled={amount >= product.purchaseLimit}>
            <Plus size={18} />
          </button>
        </div>
        <button className={styles.buyButton} onClick={handleBuyClick}>
          <ShoppingCart size={18} />
          购买 {formatUSDT(Number(product.price) * amount)} U
        </button>
      </div>

      {/* Confirmation Modal */}
      <ConfirmOrderModal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        onConfirm={handleConfirmPayment}
        product={product}
        amount={amount}
        isProcessing={isPurchasing}
        errorTrigger={errorTrigger}
      />

    </div>
  );
};

export default ProductDetail;
