import React, { useState, useEffect } from 'react';
import { X, Lock } from 'lucide-react';
import styles from './ConfirmPasswordModal.module.css';
import Toast from '@/components/Toast';

interface ConfirmPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (password: string) => void;
  isProcessing?: boolean;
  title?: string;
  confirmText?: string;
}

const ConfirmPasswordModal: React.FC<ConfirmPasswordModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  isProcessing = false,
  title = '请输入登录密码',
  confirmText = '确认'
}) => {
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (isOpen) {
      setPassword('');
    }
  }, [isOpen]);

  const handleConfirm = () => {
    if (!password.trim()) {
      Toast.error('请输入登录密码');
      return;
    }
    onConfirm(password);
  };

  if (!isOpen) return null;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.header}>
          <h3 className={styles.title}>{title}</h3>
          <button className={styles.closeBtn} onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className={styles.content}>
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
        </div>

        <div className={styles.footer}>
          <button 
            className={styles.confirmBtn} 
            onClick={handleConfirm}
            disabled={!password.trim() || isProcessing}
          >
            {isProcessing ? '处理中...' : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmPasswordModal;
