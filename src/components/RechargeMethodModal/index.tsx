import React from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { X, ChevronRight, Wallet, Banknote } from 'lucide-react';
import styles from './RechargeMethodModal.module.css';

interface RechargeMethodModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const RechargeMethodModal: React.FC<RechargeMethodModalProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleMethodSelect = (path: string) => {
    navigate(path);
    onClose();
  };

  return createPortal(
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.header}>
          <h3 className={styles.title}>选择充值方式</h3>
          <button className={styles.closeBtn} onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className={styles.optionList}>
          <div 
            className={styles.optionItem}
            onClick={() => handleMethodSelect('/recharge')}
          >
            <div className={styles.optionContent}>
              <div className={styles.iconBox}>
                <Wallet size={20} />
              </div>
              <div className={styles.optionText}>
                <span className={styles.optionTitle}>链上充值</span>
                <span className={styles.optionDesc}>USDT充值（币安链和波场链）</span>
              </div>
            </div>
            <ChevronRight size={16} color="var(--text-secondary)" />
          </div>

          <div 
            className={styles.optionItem}
            onClick={() => handleMethodSelect('/cash-recharge')}
          >
            <div className={styles.optionContent}>
              <div className={styles.iconBox}>
                <Banknote size={20} />
              </div>
              <div className={styles.optionText}>
                <span className={styles.optionTitle}>现金充值</span>
                <span className={styles.optionDesc}>联系线上客服充值</span>
              </div>
            </div>
            <ChevronRight size={16} color="var(--text-secondary)" />
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default RechargeMethodModal;

