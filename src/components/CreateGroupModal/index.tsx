import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Users } from 'lucide-react';
import styles from './CreateGroupModal.module.css';

interface CreateGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (groupName: string) => void;
  loading?: boolean;
}

const CreateGroupModal: React.FC<CreateGroupModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  loading = false
}) => {
  const [groupName, setGroupName] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleConfirm = () => {
    const trimmedName = groupName.trim();
    if (trimmedName.length < 4) {
      setError('群名称至少需要4个字符');
      return;
    }
    if (trimmedName.length > 20) {
      setError('群名称最多20个字符');
      return;
    }
    onConfirm(trimmedName);
  };

  const handleClose = () => {
    setGroupName('');
    setError('');
    onClose();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setGroupName(value);
    const trimmedLength = value.trim().length;
    if (trimmedLength >= 4 && trimmedLength <= 20) {
      setError('');
    }
  };

  return createPortal(
    <div className={styles.overlay} onClick={handleClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.header}>
          <h3 className={styles.title}>创建群组</h3>
          <button className={styles.closeBtn} onClick={handleClose}>
            <X size={20} />
          </button>
        </div>

        <div className={styles.content}>
          <div className={styles.iconWrapper}>
            <Users size={48} color="#2B90F5" style={{ opacity: 0.8 }} />
          </div>
          <p className={styles.message}>
            创建您的专属群组，与成员们交流学习
          </p>
          
          <div className={styles.inputWrapper}>
            <input
              type="text"
              className={styles.input}
              placeholder="请输入群名称（4-20个字符）"
              value={groupName}
              onChange={handleInputChange}
              maxLength={20}
              disabled={loading}
            />
            <span className={styles.charCount}>{groupName.length}/20</span>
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
            disabled={loading || groupName.trim().length < 4}
          >
            {loading ? '创建中...' : '创建群组'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default CreateGroupModal;
