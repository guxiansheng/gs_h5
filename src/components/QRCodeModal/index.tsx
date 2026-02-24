import React from 'react';
import { X, Download } from 'lucide-react';
import QRCode from 'react-qr-code';
import styles from './QRCodeModal.module.css';
import showToast from '@/components/Toast';

interface QRCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  link: string;
  code: string;
}

const QRCodeModal: React.FC<QRCodeModalProps> = ({
  isOpen,
  onClose,
  link,
  code
}) => {
  if (!isOpen) return null;

  const handleDownload = () => {
    // Simply show a toast for now as actual image download requires canvas manipulation
    // which is complex with just svg. 
    // In a real app, you'd convert the SVG to Canvas/Image and download.
    showToast.info('长按二维码即可保存图片');
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.header}>
          <h3 className={styles.title}>邀请二维码</h3>
          <button className={styles.closeBtn} onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className={styles.content}>
          <div className={styles.qrContainer}>
            <div className={styles.qrWrapper}>
              <QRCode 
                value={link} 
                size={180} 
                style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                viewBox={`0 0 256 256`}
                fgColor="#000000"
                bgColor="#FFFFFF"
              />
            </div>
            <p className={styles.scanTip}>扫码注册，开启 AI 智投之旅</p>
          </div>

          <div className={styles.infoBox}>
            <div className={styles.codeRow}>
              <span className={styles.label}>我的邀请码</span>
              <span className={styles.code}>{code}</span>
            </div>
            <p className={styles.desc}>好友扫码或使用邀请码注册，您可获得丰厚佣金</p>
          </div>

          <div className={styles.saveTip} onClick={handleDownload}>
            <Download size={14} className={styles.tipIcon} />
            <span>长按上方二维码即可保存图片</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QRCodeModal;

