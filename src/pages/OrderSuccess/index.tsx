import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CheckCircle, ArrowRight, ShieldCheck, Home } from 'lucide-react';
import styles from './OrderSuccess.module.css';
import Confetti from 'react-confetti';


// Simple hook if react-use is not available
const useWindowSizeSimple = () => {
  const [size, setSize] = React.useState({ width: window.innerWidth, height: window.innerHeight });
  useEffect(() => {
    const handleResize = () => setSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  return size;
};

const OrderSuccess: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { width, height } = useWindowSizeSimple();
  
  // Extract state passed from navigation
  const { productName, amount, expectedProfit, cycleDays } = location.state || {
    productName: '未知产品',
    amount: 0,
    expectedProfit: 0,
    cycleDays: 0
  };

  return (
    <div className={styles.container}>
      <Confetti
        width={width}
        height={height}
        numberOfPieces={200}
        recycle={false}
        gravity={0.2}
        colors={['#2B90F5', '#A78BFA', '#FFD700', '#FFFFFF']}
      />
      
      <div className={styles.content}>
        <div className={styles.successIconWrapper}>
          <CheckCircle size={64} className={styles.successIcon} />
          <div className={styles.pulseRing} />
        </div>
        
        <h1 className={styles.title}>支付成功</h1>
        <p className={styles.subtitle}>智能合约已确认，AI策略即将启动</p>

        <div className={styles.card}>
          <div className={styles.productInfo}>
             <span className={styles.productLabel}>购买产品</span>
             <h3 className={styles.productName}>{productName}</h3>
          </div>
          
          <div className={styles.divider} />
          
          <div className={styles.detailRow}>
            <span className={styles.label}>投资金额</span>
            <span className={styles.value}>{Number(amount).toFixed(2)} <small>USDT</small></span>
          </div>
           <div className={styles.detailRow}>
            <span className={styles.label}>锁定期</span>
            <span className={styles.value}>{cycleDays} 天</span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.label}>预计收益</span>
            <span className={styles.profitValue}>+{Number(expectedProfit).toFixed(2)} <small>USDT</small></span>
          </div>
        </div>

        <div className={styles.securityBox}>
          <ShieldCheck size={18} className={styles.securityIcon} />
          <span>本息保障计划生效中，资金安全无忧</span>
        </div>

        <div className={styles.actionButtons}>
          <button className={styles.primaryBtn} onClick={() => navigate('/my-products')}>
            我的产品 <ArrowRight size={18} />
          </button>
          <button className={styles.secondaryBtn} onClick={() => navigate('/')}>
            <Home size={18} /> 返回首页
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;








