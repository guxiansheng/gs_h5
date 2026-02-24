import { useEffect, useState, useImperativeHandle, forwardRef } from 'react';
import { RefreshCw } from 'lucide-react';
import styles from './CaptchaImage.module.css';
import { getCaptcha } from '@/services/auth';
import showToast from '@/components/Toast';

interface CaptchaImageProps {
  onCaptchaLoad?: (captchaId: string) => void;
  className?: string;
}

export interface CaptchaImageRef {
  refresh: () => void;
}

export const CaptchaImage = forwardRef<CaptchaImageRef, CaptchaImageProps>(({ onCaptchaLoad, className = '' }, ref) => {
  const [captchaImage, setCaptchaImage] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const fetchCaptcha = async (): Promise<void> => {
    setLoading(true);
    try {
      // 调用真实的验证码 API
      const response = await getCaptcha();
      
      // 使用 API 返回的图片数据
      setCaptchaImage(response.image);
      
      if (onCaptchaLoad) {
        onCaptchaLoad(response.id);
      }
    } catch (error) {
      console.error('获取验证码失败:', error);
      showToast.error('获取验证码失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = (): void => {
    void fetchCaptcha();
  };

  // 暴露 refresh 方法给父组件
  useImperativeHandle(ref, () => ({
    refresh: handleRefresh
  }));

  useEffect(() => {
    void fetchCaptcha();
  }, []);

  return (
    <div className={`${styles.container} ${className}`} onClick={handleRefresh}>
      {loading ? (
        <div className={styles.loading}>
          <RefreshCw size={16} className={styles.spinning} />
        </div>
      ) : (
        <>
          {captchaImage && (
            <img 
              src={captchaImage} 
              alt="验证码" 
              className={styles.image}
            />
          )}
        </>
      )}
    </div>
  );
});

CaptchaImage.displayName = 'CaptchaImage';

