import React from 'react';
import { createPortal } from 'react-dom';
import { X, AlertCircle } from 'lucide-react';
import styles from './ConfirmPendingOrderModal.module.css';
import { formatUSDT } from '@/utils/format';

interface ConfirmPendingOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  amount: number;
  orderNo: string;
}

const ConfirmPendingOrderModal: React.FC<ConfirmPendingOrderModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  amount,
  orderNo
}) => {
  if (!isOpen) return null;

  return createPortal(
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.header}>
          <h3 className={styles.title}>检测到未完成订单</h3>
          <button className={styles.closeBtn} onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className={styles.content}>
          <div className={styles.iconWrapper}>
            <AlertCircle size={48} color="var(--primary-color)" style={{ opacity: 0.8 }} />
          </div>
          <p className={styles.message}>
            您有一笔待支付的充值订单
          </p>
          <div className={styles.orderInfo}>
            <div className={styles.orderNoRow}>
              <span className={styles.label}>订单号</span>
              <span className={styles.orderNo}>{orderNo}</span>
            </div>
            <div className={styles.amountRow}>
              <span className={styles.label}>金额</span>
              <span className={styles.amount}>{formatUSDT(amount)} USDT</span>
            </div>
          </div>
          <p className={styles.hint}>
            是否前往订单详情页面继续完成支付？
          </p>
        </div>

        <div className={styles.footer}>
          <button className={styles.cancelBtn} onClick={onClose}>
            取消
          </button>
          <button className={styles.confirmBtn} onClick={onConfirm}>
            前往支付
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ConfirmPendingOrderModal;

