import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import styles from './UpdateNicknameModal.module.css';

interface UpdateNicknameModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentNickname: string;
  onConfirm: (nickname: string) => Promise<void>;
}

const UpdateNicknameModal: React.FC<UpdateNicknameModalProps> = ({
  isOpen,
  onClose,
  currentNickname,
  onConfirm
}) => {
  const [nickname, setNickname] = useState(currentNickname);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleConfirm = async () => {
    if (!nickname.trim()) {
      return;
    }

    if (nickname === currentNickname) {
      onClose();
      return;
    }

    try {
      setIsSubmitting(true);
      await onConfirm(nickname.trim());
      onClose();
    } catch (error) {
      // Error is handled by the parent component
    } finally {
      setIsSubmitting(false);
    }
  };

  return createPortal(
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.header}>
          <h3 className={styles.title}>修改昵称</h3>
          <button className={styles.closeBtn} onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className={styles.content}>
          <div className={styles.inputWrapper}>
            <input
              type="text"
              className={styles.input}
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="请输入新昵称"
              maxLength={15}
              disabled={isSubmitting}
            />
            <div className={styles.inputHint}>支持中文、字母、数字，1-15个字符</div>
          </div>
        </div>

        <div className={styles.footer}>
          <button 
            className={styles.cancelBtn} 
            onClick={onClose}
            disabled={isSubmitting}
          >
            取消
          </button>
          <button 
            className={styles.confirmBtn} 
            onClick={handleConfirm}
            disabled={isSubmitting || !nickname.trim()}
          >
            {isSubmitting ? '保存中...' : '确认修改'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default UpdateNicknameModal;
