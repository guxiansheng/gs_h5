import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, Info, CreditCard, MessageCircle } from 'lucide-react';
import showToast from '@/components/Toast';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import ConfirmPasswordModal from '@/components/ConfirmPasswordModal';
import styles from './CashWithdraw.module.css';
import { getCashWithdrawFee, createCashWithdrawOrder, getAssetInfo } from '@/services/asset';
import { CashWithdrawFeeResponse } from '@/types';
import { formatUSDT } from '@/utils/format';

const CashWithdraw: React.FC = () => {
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  
  const [realName, setRealName] = useState('');
  const [alipayAccount, setAlipayAccount] = useState('');
  const [amount, setAmount] = useState('');
  const [availableAsset, setAvailableAsset] = useState<number>(0);
  const [feeInfo, setFeeInfo] = useState<CashWithdrawFeeResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fetch asset info on mount
  useEffect(() => {
    const fetchAssetInfo = async () => {
      try {
        const info = await getAssetInfo();
        setAvailableAsset(info.availableAsset);
      } catch (error) {
        console.error('Failed to fetch asset info:', error);
      }
    };
    fetchAssetInfo();
  }, []);

  // Fetch fee configuration on mount and when amount changes
  useEffect(() => {
    const fetchFee = async () => {
      try {
        const numAmount = parseFloat(amount);
        const res = await getCashWithdrawFee({ 
          amount: !isNaN(numAmount) && numAmount > 0 ? numAmount : undefined 
        });
        setFeeInfo(res);
      } catch (error) {
        console.error('Failed to fetch fee info:', error);
      }
    };

    const timer = setTimeout(() => {
      fetchFee();
    }, 500);

    return () => clearTimeout(timer);
  }, [amount]);

  const handleMax = () => {
    setAmount(availableAsset.toString());
  };

  const handleWithdraw = () => {
    if (!realName.trim()) {
      showToast.error('请输入真实姓名');
      return;
    }
    if (!alipayAccount.trim()) {
      showToast.error('请输入支付宝账号');
      return;
    }
    const numAmount = parseFloat(amount);
    if (!amount || isNaN(numAmount) || numAmount <= 0) {
      showToast.error('请输入有效的提现金额');
      return;
    }
    
    if (numAmount > availableAsset) {
      showToast.error('余额不足');
      return;
    }

    setShowConfirmModal(true);
  };

  const handleConfirmWithdraw = async (password: string) => {
    const numAmount = parseFloat(amount);

    try {
      setLoading(true);
      await createCashWithdrawOrder({
        realName,
        alipayAccount,
        amount: numAmount,
        password
      });

      setShowConfirmModal(false);
      showToast.success('提现申请提交成功');
      // Navigate to finance service page
      navigate('/finance-service'); 
    } catch (error: any) {
      // Error is handled by request interceptor usually, but if we catch it here we can ensure loading is false
      // showToast.error is likely called in interceptor already for API errors
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = realName.trim() !== '' && alipayAccount.trim() !== '' && amount && parseFloat(amount) > 0;

  return (
    <div className={styles.container}>
      {/* Header */}
      <header className={`${styles.header} ${isScrolled ? styles.scrolled : ''}`}>
        <button onClick={() => navigate(-1)} className={styles.backButton}>
          <ArrowLeft size={24} />
        </button>
        <div className={styles.title}>现金提现</div>
        <button 
          onClick={() => navigate('/cash-withdraw/history')} 
          className={styles.historyBtn}
        >
          <Clock size={22} />
        </button>
      </header>

      {/* Main Card */}
      <div className={styles.card}>
        <div className={styles.formSection}>
          <span className={styles.label}>提现方式</span>
          <div className={styles.staticInput}>
            支付宝
          </div>
        </div>

        <div className={styles.formSection}>
          <Input
            label="真实姓名"
            placeholder="请输入真实姓名"
            value={realName}
            onChange={(e) => setRealName(e.target.value)}
          />
        </div>

        <div className={styles.formSection}>
          <Input
            label="支付宝账号"
            placeholder="请输入支付宝账号"
            value={alipayAccount}
            onChange={(e) => setAlipayAccount(e.target.value)}
          />
        </div>

        <div className={styles.formSection}>
          <div className={styles.amountInputContainer}>
            <Input
              label="提现金额"
              type="number"
              placeholder="请输入提现金额"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              rightIcon={
                <div className={styles.rightGroup}>
                  <button className={styles.maxBtn} onClick={handleMax}>MAX</button>
                  <div className={styles.divider} />
                  <span className={styles.unit}>USDT</span>
                </div>
              }
            />
          </div>
          <div className={styles.balanceInfo}>
            可提现余额: {formatUSDT(availableAsset)} USDT
          </div>
        </div>

        {/* Data Display */}
        <div className={styles.formSection}>
          <div className={styles.infoRow}>
            <span className={styles.infoLabel}>手续费</span>
            <span className={`${styles.infoValue} ${styles.feeValue}`}>
              {feeInfo && feeInfo.calculated 
                ? `${formatUSDT(feeInfo.calculated.fee)} USDT`
                : '-- USDT'}
            </span>
          </div>
          <div className={styles.infoRow}>
            <span className={styles.infoLabel}>实际到账</span>
            <span className={`${styles.infoValue} ${styles.arrivalValue}`}>
              {feeInfo && feeInfo.calculated 
                ? `${formatUSDT(feeInfo.calculated.actualAmount)} USDT`
                : '-- USDT'}
            </span>
          </div>
          {feeInfo && (
            <div className={styles.feeInfo} style={{ marginTop: '8px', fontSize: '12px', color: 'rgba(255,255,255,0.6)', textAlign: 'right' }}>
               手续费率: {feeInfo.feeConfig.feeRatePercent} (最低 {formatUSDT(feeInfo.feeConfig.minFee)} USDT)
            </div>
          )}
        </div>

        <div className={styles.actionButtons}>
          <Button 
            variant="primary" 
            size="lg" 
            block 
            icon={<CreditCard size={18} />}
            onClick={handleWithdraw}
            disabled={!isFormValid || loading}
            loading={loading}
          >
            立即提现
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
          <Info size={16} /> 提现说明
        </h3>
        <ul className={styles.instructionsList}>
          <li className={styles.instructionItem}>
            <span className={styles.bullet}>•</span>
            <span>客服将会联系您辅助完成提现，请保持联系方式畅通。</span>
          </li>
          <li className={styles.instructionItem}>
            <span className={styles.bullet}>•</span>
            <span>请务必填写真实的姓名和支付宝账号，否则可能导致提现失败。</span>
          </li>
          <li className={styles.instructionItem}>
            <span className={styles.bullet}>•</span>
            <span>大额提现可能需要一定的时间审核，请耐心等待。</span>
          </li>
        </ul>
      </div>

      <ConfirmPasswordModal
        isOpen={showConfirmModal}
        onClose={() => !loading && setShowConfirmModal(false)}
        onConfirm={handleConfirmWithdraw}
        isProcessing={loading}
      />
    </div>
  );
};

export default CashWithdraw;






