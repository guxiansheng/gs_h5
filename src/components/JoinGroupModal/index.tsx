import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, UserPlus } from 'lucide-react';
import styles from './JoinGroupModal.module.css';

interface JoinGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (inviteCode: string) => void;
  loading?: boolean;
}

const JoinGroupModal: React.FC<JoinGroupModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  loading = false
}) => {
  const [inviteCode, setInviteCode] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (inviteCode.trim().length !== 6) {
      setError('邀请码必须是6位数字');
      return;
    }
    if (!/^\d{6}$/.test(inviteCode.trim())) {
      setError('邀请码只能包含数字');
      return;
    }
    onConfirm(inviteCode.trim());
  };

  const handleClose = () => {
    setInviteCode('');
    setError('');
    onClose();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^\d]/g, ''); // 只允许数字
    if (value.length <= 6) {
      setInviteCode(value);
      if (value.length === 6) {
        setError('');
      }
    }
  };

  return createPortal(
    <div className={styles.overlay} onClick={handleClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.header}>
          <h3 className={styles.title}>加入群聊</h3>
          <button className={styles.closeBtn} onClick={handleClose}>
            <X size={20} />
          </button>
        </div>

        <div className={styles.content}>
          <div className={styles.iconWrapper}>
            <UserPlus size={48} color="#2B90F5" style={{ opacity: 0.8 }} />
          </div>
          <p className={styles.message}>
            输入6位数邀请码加入群聊
          </p>
          
          <div className={styles.inputWrapper}>
            <input
              type="text"
              className={styles.input}
              placeholder="请输入6位数邀请码"
              value={inviteCode}
              onChange={handleInputChange}
              maxLength={6}
              disabled={loading}
              inputMode="numeric"
            />
          </div>
          
          {error && <p className={styles.error}>{error}</p>}
        </div>

        <div className={styles.footer}>
          <button className={styles.cancelBtn} onClick={handleClose} disabled={loading}>
            取消
          </button>
          <button 
            className={styles.confirmBtn} 
            onClick={handleConfirm}
            disabled={loading || inviteCode.length !== 6}
          >
            {loading ? '加入中...' : '加入群聊'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default JoinGroupModal;
