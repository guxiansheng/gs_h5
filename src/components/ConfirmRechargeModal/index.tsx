import React from 'react';
import { X, AlertCircle } from 'lucide-react';
import styles from './ConfirmRechargeModal.module.css';

interface ConfirmRechargeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  amount: number;
  network: string;
}

const ConfirmRechargeModal: React.FC<ConfirmRechargeModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  amount,
  network
}) => {
  if (!isOpen) return null;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.header}>
          <h3 className={styles.title}>确认充值</h3>
          <button className={styles.closeBtn} onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className={styles.content}>
          <div className={styles.rechargeCard}>
            <div className={styles.rechargeHeader}>
              <span className={styles.rechargeLabel}>充值详情</span>
            </div>
            <div className={styles.amountRow}>
              <span className={styles.label}>充值金额</span>
              <span className={styles.amount}>{amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span className={styles.unit}>USDT</span></span>
            </div>
          </div>

          <div className={styles.detailsList}>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>充值网络</span>
              <span className={styles.detailValue}>{network}</span>
            </div>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>支付资产</span>
              <span className={styles.detailValue}>USDT</span>
            </div>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>预计到账</span>
              <span className={styles.detailValue}>{amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT</span>
            </div>
          </div>

          <div className={styles.riskTip}>
            <AlertCircle size={12} className={styles.alertIcon} />
            <span>请确保充值金额与实际转账金额一致</span>
          </div>
        </div>

        <div className={styles.footer}>
          <button className={styles.confirmBtn} onClick={onConfirm}>
            确认充值
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmRechargeModal;











