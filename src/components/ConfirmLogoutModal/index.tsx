import React from 'react';
import { createPortal } from 'react-dom';
import { X, LogOut } from 'lucide-react';
import styles from './ConfirmLogoutModal.module.css';

interface ConfirmLogoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const ConfirmLogoutModal: React.FC<ConfirmLogoutModalProps> = ({
  isOpen,
  onClose,
  onConfirm
}) => {
  if (!isOpen) return null;

  return createPortal(
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.header}>
          <h3 className={styles.title}>退出登录</h3>
          <button className={styles.closeBtn} onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className={styles.content}>
          <div className={styles.iconWrapper}>
            <LogOut size={48} color="#ef4444" style={{ opacity: 0.8 }} />
          </div>
          <p className={styles.message}>
            您确定要退出当前账号吗？<br />
            退出后需要重新登录才能访问。
          </p>
        </div>

        <div className={styles.footer}>
          <button className={styles.cancelBtn} onClick={onClose}>
            取消
          </button>
          <button className={styles.confirmBtn} onClick={onConfirm}>
            确认退出
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ConfirmLogoutModal;

