import React from 'react';
import { createPortal } from 'react-dom';
import { X, Check, Network } from 'lucide-react';
import styles from './NetworkSelectorModal.module.css';
import type { Blockchain } from '@/types';

interface NetworkSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  networks: Blockchain[];
  selectedNetwork: Blockchain | null;
  onSelect: (network: Blockchain) => void;
  title?: string;
}

const NetworkSelectorModal: React.FC<NetworkSelectorModalProps> = ({
  isOpen,
  onClose,
  networks,
  selectedNetwork,
  onSelect,
  title = '选择网络'
}) => {
  if (!isOpen) return null;

  const handleSelect = (network: Blockchain) => {
    onSelect(network);
    onClose();
  };

  return createPortal(
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.header}>
          <h3 className={styles.title}>{title}</h3>
          <button className={styles.closeBtn} onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className={styles.networkList}>
          {networks.length === 0 ? (
            <div className={styles.emptyState}>
              <Network size={32} />
              <span>暂无可用网络</span>
            </div>
          ) : (
            networks.map(network => {
              const isSelected = selectedNetwork?.id === network.id;
              return (
                <div
                  key={network.id}
                  className={`${styles.networkItem} ${isSelected ? styles.selected : ''}`}
                  onClick={() => handleSelect(network)}
                >
                  <div className={styles.networkContent}>
                    <div className={styles.iconBox}>
                      <Network size={20} />
                    </div>
                    <div className={styles.networkInfo}>
                      <span className={styles.networkName}>{network.name}</span>
                      <span className={styles.networkTag}>{network.network}</span>
                    </div>
                  </div>
                  {isSelected && (
                    <div className={styles.checkIcon}>
                      <Check size={20} />
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        <div className={styles.tips}>
          <span className={styles.tipText}>
            请确保所选网络与您的钱包/交易所支持的网络一致
          </span>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default NetworkSelectorModal;
