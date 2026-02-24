import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, Info, Zap, MessageCircle } from 'lucide-react';
import showToast from '@/components/Toast';
import styles from './CashRecharge.module.css';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { createCashRechargeOrder } from '@/services/asset';

const CashRecharge: React.FC = () => {
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(() => window.scrollY > 20);
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  
  const RECHARGE_METHOD = '线上人工充值';

  useEffect(() => {
    window.scrollTo(0, 0);
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleRecharge = async () => {
    const numAmount = parseFloat(amount);
    if (!amount || isNaN(numAmount) || numAmount <= 0) {
      showToast.error('请输入有效的充值金额');
      return;
    }
    
    try {
      setLoading(true);
      await createCashRechargeOrder({ amount: numAmount });
      showToast.success('订单创建成功');
      navigate('/finance-service');
    } catch (error: any) {
      console.error('Create cash recharge failed:', error);
      // 全局拦截器已处理错误提示，此处不再重复弹窗
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = amount && parseFloat(amount) > 0;

  return (
    <div className={styles.container}>
      {/* Header */}
      <header className={`${styles.header} ${isScrolled ? styles.scrolled : ''}`}>
        <button onClick={() => navigate(-1)} className={styles.backButton}>
          <ArrowLeft size={24} />
        </button>
        <div className={styles.title}>现金充值</div>
        <button 
          onClick={() => navigate('/cash-recharge/history')} 
          className={styles.historyBtn}
        >
          <Clock size={22} />
        </button>
      </header>

      {/* Main Card */}
      <div className={styles.card}>
        <div className={styles.methodSection}>
          <span className={styles.label}>充值方式</span>
          <div className={styles.methodSelector}>
            <span>{RECHARGE_METHOD}</span>
          </div>
        </div>

        {/* Amount Input */}
        <div className={styles.amountSection}>
          <Input
            label="充值金额"
            type="number"
            placeholder="请输入充值金额"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            rightIcon={<span className={styles.unit}>USDT</span>}
          />
        </div>

        <div className={styles.actionButtons}>
          <Button 
            variant="primary" 
            size="lg" 
            block 
            icon={<Zap size={18} />}
            onClick={handleRecharge}
            disabled={!isFormValid || loading}
            loading={loading}
          >
            立即充值
          </Button>
          <Button 
            variant="secondary" 
            size="lg" 
            block 
            icon={<MessageCircle size={18} />}
            onClick={() => navigate('/finance-service')}
          >
            联系客服
          </Button>
        </div>
      </div>

      {/* Instructions */}
      <div className={styles.instructions}>
        <h3 className={styles.instructionsTitle}>
          <Info size={16} /> 充值说明
        </h3>
        <ul className={styles.instructionsList}>
          <li className={styles.instructionItem}>
            <span className={styles.bullet}>•</span>
            <span>点击"立即充值"后，系统将自动为您创建充值订单。</span>
          </li>
          <li className={styles.instructionItem}>
            <span className={styles.bullet}>•</span>
            <span>订单创建成功后，将跳转至客服页面，客服专员将协助您完成后续充值步骤。</span>
          </li>
          <li className={styles.instructionItem}>
            <span className={styles.bullet}>•</span>
            <span>请务必按照客服指引进行操作，以确保资金安全到账。</span>
          </li>
          <li className={styles.instructionItem}>
            <span className={styles.bullet}>•</span>
            <span>工作时间：24小时在线服务。</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default CashRecharge;

