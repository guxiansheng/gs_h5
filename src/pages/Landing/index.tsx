import React from 'react';
import { 
  Cpu, 
  Globe, 
  Zap, 
  ShieldCheck,
  Activity
} from 'lucide-react';
import showToast from '../../components/Toast';
import styles from './Landing.module.css';

const Landing: React.FC = () => {
  const logo = "/logo3.png";
  
  const features = [
    {
      id: 1,
      icon: Cpu,
      title: '双重价值引擎',
      desc: 'AI量化稳定收益 + 独角兽股权增值，年化收益可期。'
    },
    {
      id: 2,
      icon: Globe,
      title: '全球资金效率',
      desc: 'USDT全球入金，打破国界壁垒，T+0 即时到账。'
    },
    {
      id: 3,
      icon: Zap,
      title: '极速交易体验',
      desc: '毫秒级撮合引擎，基于强体验成交模型，把握每一秒机遇。'
    },
    {
      id: 4,
      icon: ShieldCheck,
      title: '银行级安全',
      desc: '多重加密技术，冷热钱包分离，保障您的资产安全。'
    }
  ];

  const handleDownload = () => {
    showToast.info('即将开放下载');
  };

  return (
    <div className={styles.landingPage}>
      {/* 动态背景层 */}
      <div className={styles.techBackground}>
        <div className={styles.gridOverlay}></div>
        <div className={styles.glowOrb1}></div>
        <div className={styles.glowOrb2}></div>
        <div className={styles.glowOrb3}></div>
      </div>

      <div className={styles.container}>
        {/* Navigation */}
        <nav className={styles.header}>
          <div className={styles.logo}>
            <img src={logo} alt="寰球智投 Logo" className={styles.logoImg} />
            <span className={styles.logoText}>寰球智投</span>
          </div>
        </nav>

        {/* Hero Section */}
        <section className={styles.heroSection}>
          <div className={styles.heroContent}>
            <div className={styles.badgeContainer}>
              <span className={styles.heroBadge}>
                <Activity size={14} /> 智能量化 2.0
              </span>
            </div>
            <h1 className={styles.heroTitle}>
              开启<span className={styles.highlight}>智能财富</span><br />
              新纪元
            </h1>
            <p className={styles.heroSubtitle}>
              基于先进 AI 算法与全球顶级资产配置，为您打造安全、高效、透明的一站式数字资产增值平台。
            </p>
            
            <div className={styles.downloadButtons}>
              <a href="#" className={`${styles.downloadBtn} ${styles.btnPrimary}`} onClick={(e) => { e.preventDefault(); handleDownload(); }}>
                iOS 客户端下载
              </a>
              <a href="#" className={`${styles.downloadBtn} ${styles.btnSecondary}`} onClick={(e) => { e.preventDefault(); handleDownload(); }}>
                Android 客户端下载
              </a>
            </div>
          </div>

          {/* 装饰性光效圆环 */}
          <div className={styles.heroDecoration}>
            <div className={styles.ring1}></div>
            <div className={styles.ring2}></div>
            <div className={styles.ring3}></div>
          </div>
        </section>

        {/* Features Section */}
        <section className={styles.featuresSection}>
          <h2 className={styles.sectionTitle}>
            核心优势
            <span className={styles.titleDecoration}></span>
          </h2>
          <div className={styles.featureGrid}>
            {features.map((feature, index) => (
              <div key={feature.id} className={styles.featureCard} style={{ animationDelay: `${index * 0.1}s` }}>
                <div className={styles.cardGlow}></div>
                <div className={styles.iconBox}>
                  <feature.icon size={28} strokeWidth={1.5} />
                </div>
                <h3 className={styles.featureTitle}>{feature.title}</h3>
                <p className={styles.featureDesc}>{feature.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer className={styles.footer}>
          <p>© 2026 寰球智投. All rights reserved.</p>
        </footer>
      </div>
    </div>
  );
};

export default Landing;
