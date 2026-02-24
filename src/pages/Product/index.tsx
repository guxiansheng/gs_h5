import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Zap,
  Rocket,
  Crown,
  Sparkles,
  BarChart3,
  Check,
  BrainCircuit,
  TrendingUp,
  CreditCard,
  Video,
  Database,
  Palette,
  Wallet,
  Gamepad2,
} from 'lucide-react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import styles from './Product.module.css';
import { getProductList } from '@/services/product';
import { isAuthenticated } from '@/services/auth';
import Toast from '@/components/Toast';
import { formatUSDT } from '@/utils/format';

interface ProductUI {
  id: string;
  name: string;
  cycleLabel: string;
  cycleDays: number;
  price: number;
  displayDailyRate: string; // 显示收益率范围（如"0.8%-1.2%"）
  displayEstimatedEarnings: string; // 显示预估收益（如"24.50"）
  totalRate: number;
  features: string[];
  tags: string[];
  Icon: React.ElementType;
  theme: 'primary' | 'purple' | 'gold';
  badge?: string;
  description: string;
}

const partners = [
  { name: 'OpenAI', icon: BrainCircuit },
  { name: 'SpaceX', icon: Rocket },
  { name: 'Stripe', icon: CreditCard },
  { name: 'ByteDance', icon: Video },
  { name: 'Databricks', icon: Database },
  { name: 'Canva', icon: Palette },
  { name: 'Revolut', icon: Wallet },
  { name: 'Epic Games', icon: Gamepad2 },
];

const PartnersMarquee: React.FC = () => {
  return (
    <div className={styles.marqueeContainer}>
      <div className={styles.marqueeTrack}>
        {/* Tripled content for seamless infinite scroll on wider screens */}
        {[...partners, ...partners, ...partners].map((partner, index) => (
          <div key={index} className={styles.partnerItem}>
            <partner.icon size={16} className={styles.partnerIcon} />
            <span>{partner.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// Product Introduction Component
const ProductIntroSection: React.FC = () => {
  return (
    <div className={styles.introSection}>
      <PartnersMarquee />
      <Swiper
        spaceBetween={10}
        slidesPerView={1}
        autoplay={{
          delay: 4000,
          disableOnInteraction: false,
        }}
        pagination={{
          clickable: true,
          bulletClass: styles.swiperBullet,
          bulletActiveClass: styles.swiperBulletActive,
        }}
        modules={[Autoplay, Pagination]}
        className={styles.introSwiper}
      >
        <SwiperSlide className={styles.slide}>
          <div className={`${styles.introCard} ${styles.introCardTech}`}>
            <div className={styles.cardBgGlow} />
            <div className={styles.introHeaderRow}>
              <div className={styles.iconBox}>
                <BrainCircuit size={20} className={styles.introIcon} />
              </div>
              <h3 className={styles.introTitle}>AI量化决策系统</h3>
            </div>
            <p className={styles.introDesc}>
              全球全天候捕捉利润，三层风控保障资金安全。
            </p>
            <div className={styles.tagContainer}>
              <span className={styles.tag}>多市场覆盖</span>
              <span className={styles.tag}>AI深度学习</span>
              <span className={styles.tag}>多策略协同</span>
              <span className={styles.tag}>智能风控</span>
            </div>
          </div>
        </SwiperSlide>
        <SwiperSlide className={styles.slide}>
          <div className={`${styles.introCard} ${styles.introCardAsset}`}>
            <div className={styles.cardBgGlow} />
            <div className={styles.introHeaderRow}>
               <div className={styles.iconBox}>
                <Rocket size={20} className={styles.introIcon} />
              </div>
              <h3 className={styles.introTitle}>独角兽股权代币化</h3>
            </div>
            <p className={styles.introDesc}>
              $10起投OpenAI、SpaceX，1:1真实权益锚定。
            </p>
            <div className={styles.tagContainer}>
              <span className={styles.tag}>顶级独角兽</span>
              <span className={styles.tag}>高流动性</span>
              <span className={styles.tag}>真实权益</span>
              <span className={styles.tag}>公开透明</span>
            </div>
          </div>
        </SwiperSlide>
      </Swiper>
    </div>
  );
};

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
const getBadgeByIndex = (index: number): string | undefined => {
  const badges = ['体验', '热门', '限时'];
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

const Product: React.FC = () => {
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(() => window.scrollY > 20);
  const [products, setProducts] = useState<ProductUI[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // 获取产品列表
  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoading(true);
      try {
        const response = await getProductList(1, 20);
        
        // 将API数据转换为UI需要的格式
        const productsUI: ProductUI[] = response.list.map((product, index) => ({
          id: product.id,
          name: product.productName,
          cycleLabel: `${product.cycleDays}天`,
          cycleDays: product.cycleDays,
          price: product.price,
          displayDailyRate: product.displayDailyRate, // 使用服务端返回的显示收益率
          displayEstimatedEarnings: product.displayEstimatedEarnings, // 使用服务端返回的显示预估收益
          totalRate: product.estimatedReturnRate * 100, // 转换为百分比
          features: product.tags.slice(0, 2), // 取前两个标签作为特性
          tags: product.tags,
          Icon: getIconByIndex(index),
          theme: getThemeByCycleDays(product.cycleDays), // 根据周期天数设置主题
          badge: getBadgeByIndex(index),
          description: getSloganByCycleDays(product.cycleDays) // 使用固定slogan
        }));

        setProducts(productsUI);
      } catch (error) {
        console.error('获取产品列表失败:', error);
        Toast.error('获取产品列表失败，请稍后重试');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    handleScroll(); // Check immediately
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className={styles.product}>
      <div className={`${styles.header} ${isScrolled ? styles.scrolled : ''}`}>
        <div className={styles.headerLeft}>
          <div className={styles.titleGroup}>
            <Sparkles className={styles.titleIcon} size={22} />
            <h1 className={styles.title}>产品中心</h1>
          </div>
          <p className={styles.subtitle}>INVESTMENT CENTER</p>
        </div>
        <div className={styles.headerRight}>
           <div className={styles.headerStat}>
             <BarChart3 size={14} className={styles.statIcon}/>
             <span>年化 &gt; 300%</span>
          </div>
        </div>
      </div>

      {/* Intro Section */}
      <ProductIntroSection />

      {/* Divider Section */}
      <div className={styles.listHeader}>
        <div className={styles.listHeaderLeft}>
          <TrendingUp className={styles.listHeaderIcon} size={20} />
          <h2 className={styles.listHeaderTitle}>精选产品</h2>
        </div>
        <div className={styles.listHeaderLine} />
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
          加载中...
        </div>
      ) : products.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
          暂无产品
        </div>
      ) : (
        <div className={styles.productList}>
        {products.map((product) => {
          const { Icon, theme } = product;
          
          return (
            <div 
              key={product.id} 
              className={`${styles.productCard} ${styles[theme]}`}
              onClick={() => {
                // 产品详情需要登录才能查看
                if (!isAuthenticated()) {
                  navigate('/login');
                  return;
                }
                navigate(`/product/${product.id}`);
              }}
              style={{ cursor: 'pointer' }}
            >
              {product.badge && <div className={styles.badge}>{product.badge}</div>}
              
              {/* Main Content */}
              <div className={styles.cardMain}>
                <div className={styles.leftSection}>
                  <div className={styles.iconWrapper}>
                    <Icon size={22} strokeWidth={2.5} className={styles.icon} />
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

              {/* Features List - Restored */}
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
  );
};

export default Product;
