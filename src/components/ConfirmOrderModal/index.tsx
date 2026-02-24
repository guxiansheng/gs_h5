import React, { useState, useEffect } from 'react';
import { X, AlertCircle, Wallet, Lock } from 'lucide-react';
import styles from './ConfirmOrderModal.module.css';
import { getAssetInfo } from '@/services/asset';
import Toast from '@/components/Toast';

interface ProductInfo {
  id: string;
  name: string;
  price: number;
  dailyRate: number;
  displayEstimatedEarnings: string; // 单份产品的预估收益（如"24.50"）
  cycleDays: number;
  cycleLabel: string;
}

interface ConfirmOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (password: string) => void;
  product: ProductInfo | null;
  amount: number;
  isProcessing?: boolean;
  errorTrigger?: number; // 用于触发密码清空的时间戳
}

const ConfirmOrderModal: React.FC<ConfirmOrderModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  product,
  amount,
  isProcessing = false,
  errorTrigger
}) => {
  const [availableBalance, setAvailableBalance] = useState<number>(0);
  const [isLoadingBalance, setIsLoadingBalance] = useState(false);
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (isOpen) {
      // 打开模态框时获取可用余额
      fetchAvailableBalance();
      // 重置密码
      setPassword('');
    }
  }, [isOpen]);

  // 监听错误触发，清空密码
  useEffect(() => {
    if (errorTrigger && errorTrigger > 0) {
      setPassword('');
    }
  }, [errorTrigger]);

  const fetchAvailableBalance = async () => {
    setIsLoadingBalance(true);
    try {
      const assetInfo = await getAssetInfo();
      setAvailableBalance(assetInfo.availableAsset);
    } catch (error) {
      console.error('获取资产信息失败:', error);
      Toast.error('获取资产信息失败');
    } finally {
      setIsLoadingBalance(false);
    }
  };

  const handleConfirm = () => {
    if (!product) {
      Toast.error('产品信息加载失败，请重试');
      return;
    }

    if (!password.trim()) {
      Toast.error('请输入登录密码');
      return;
    }

    const totalAmount = product.price * amount;
    if (totalAmount > availableBalance) {
      Toast.error('可用余额不足');
      return;
    }

    onConfirm(password);
  };

  if (!isOpen || !product) return null;

  const totalAmount = product.price * amount;
  // 使用服务端返回的单份预估收益，乘以购买数量
  const singleEarnings = parseFloat(product.displayEstimatedEarnings) || 0;
  const expectedEarnings = singleEarnings * amount;
  const totalReturn = totalAmount + expectedEarnings;

  // 格式化为两位小数
  const formatUSDT = (value: number | string | undefined | null): string => {
    if (value === undefined || value === null) return '0.00';
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(numValue)) return '0.00';
    return numValue.toFixed(2);
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.header}>
          <h3 className={styles.title}>确认订单</h3>
          <button className={styles.closeBtn} onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className={styles.content}>
          <div className={styles.productCard}>
            <div className={styles.productHeader}>
              <span className={styles.productName}>{product.name}</span>
              <span className={styles.productCycle}>{product.cycleLabel}</span>
            </div>
            <div className={styles.amountRow}>
              <span className={styles.label}>投资金额</span>
              <span className={styles.amount}>{formatUSDT(totalAmount)} <span className={styles.unit}>USDT</span></span>
            </div>
          </div>

          <div className={styles.detailsList}>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>购买份数</span>
              <span className={styles.detailValue}>{amount} 份</span>
            </div>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>日收益率</span>
              <span className={styles.detailValue}>{product.dailyRate}%</span>
            </div>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>预计收益</span>
              <span className={styles.profitValue}>+{formatUSDT(expectedEarnings)} USDT</span>
            </div>
             <div className={styles.detailItem}>
              <span className={styles.detailLabel}>预计回款</span>
              <span className={styles.detailValue}>{formatUSDT(totalReturn)} USDT</span>
            </div>
          </div>
          
          <div className={styles.paymentMethod}>
             <div className={styles.paymentHeader}>
               <Wallet size={16} className={styles.walletIcon} />
               <span>支付方式</span>
             </div>
             <div className={styles.balanceRow}>
               <span className={styles.balanceLabel}>可用余额</span>
               <span className={styles.balanceValue}>
                 {isLoadingBalance ? '加载中...' : `${formatUSDT(availableBalance)} USDT`}
               </span>
             </div>
          </div>

          <div className={styles.passwordInput}>
            <Lock size={16} className={styles.lockIcon} />
            <input
              type="password"
              placeholder="请输入登录密码"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={styles.passwordField}
            />
          </div>

          <div className={styles.riskTip}>
            <AlertCircle size={12} className={styles.alertIcon} />
            <span>理财非存款，产品有风险，投资需谨慎</span>
          </div>
        </div>

        <div className={styles.footer}>
          <button 
            className={styles.confirmBtn} 
            onClick={handleConfirm}
            disabled={isLoadingBalance || !password.trim() || isProcessing}
          >
            {isProcessing ? '处理中...' : `确认支付 ${formatUSDT(totalAmount)} USDT`}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmOrderModal;








