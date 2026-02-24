import React from 'react';
import { createPortal } from 'react-dom';
import { X, UserMinus } from 'lucide-react';
import styles from './KickMemberModal.module.css';

interface KickMemberModalProps {
  isOpen: boolean;
  memberName: string;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
}

const KickMemberModal: React.FC<KickMemberModalProps> = ({
  isOpen,
  memberName,
  onClose,
  onConfirm,
  isLoading = false
}) => {
  if (!isOpen) return null;

  return createPortal(
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.header}>
          <h3 className={styles.title}>踢出成员</h3>
          <button className={styles.closeBtn} onClick={onClose} disabled={isLoading}>
            <X size={20} />
          </button>
        </div>

        <div className={styles.content}>
          <div className={styles.iconWrapper}>
            <UserMinus size={48} color="#ef4444" style={{ opacity: 0.8 }} />
          </div>
          <p className={styles.message}>
            您确定要将 <span className={styles.memberName}>{memberName}</span> 移出群组吗？<br />
            移出后该成员将无法查看群消息。
          </p>
        </div>

        <div className={styles.footer}>
          <button 
            className={styles.cancelBtn} 
            onClick={onClose}
            disabled={isLoading}
          >
            取消
          </button>
          <button 
            className={`${styles.confirmBtn} ${isLoading ? styles.loading : ''}`}
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? '处理中...' : '确认踢出'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default KickMemberModal;
