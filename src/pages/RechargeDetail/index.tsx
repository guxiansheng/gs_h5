import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Copy, Headphones, Info, DollarSign, Timer } from 'lucide-react';
import QRCode from 'react-qr-code';
import showToast from '@/components/Toast';
import { Button } from '@/components/Button';
import styles from './RechargeDetail.module.css';
import { getRechargeOrderDetail } from '@/services/asset';
import type { RechargeOrderDetail } from '@/types';
import { formatUSDT } from '@/utils/format';

const RechargeDetail: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { orderId, from } = (location.state as { orderId?: string; from?: string }) || {};
  
  const [orderDetail, setOrderDetail] = useState<RechargeOrderDetail | null>(null);
  const [timeLeft, setTimeLeft] = useState(15 * 60); // 15 minutes in seconds
  const [isScrolled, setIsScrolled] = useState(() => window.scrollY > 20);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    
    // 加载订单详情
    if (orderId) {
      loadOrderDetail();
    } else {
      showToast.error('订单ID不存在');
      setLoading(false);
    }

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [orderId]);

  // 单独处理倒计时
  useEffect(() => {
    if (!orderDetail) return;

    // 计算初始剩余时间
    const expireTime = new Date(orderDetail.expireAt).getTime();
    const now = Date.now();
    const initialTimeLeft = Math.max(0, Math.floor((expireTime - now) / 1000));
    
    setTimeLeft(initialTimeLeft);

    if (initialTimeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, [orderDetail]);

  const loadOrderDetail = async () => {
    try {
      setLoading(true);
      const detail = await getRechargeOrderDetail(orderId!);
      setOrderDetail(detail);
    } catch (error: any) {
      // 错误已在 request 拦截器中处理并显示
      console.error('加载订单详情失败:', error);
      setTimeout(() => navigate(-1), 2000);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast.success('复制成功');
    } catch (err) {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      showToast.success('复制成功');
      document.body.removeChild(textArea);
    }
  };

  const handleContactService = () => {
    navigate('/customer-service');
  };

  const handleBack = () => {
    // 如果来源是历史记录页面，返回历史记录
    if (from === 'history') {
      navigate('/chain-recharge/history');
    } else {
      // 默认返回到我的页面
      navigate('/profile');
    }
  };

  // 加载中状态
  if (loading) {
    return (
      <div className={styles.container}>
        <header className={`${styles.header} ${isScrolled ? styles.scrolled : ''}`}>
          <button onClick={handleBack} className={styles.backButton}>
            <ArrowLeft size={24} />
          </button>
          <div className={styles.title}>充值详情</div>
        </header>
        <div className={styles.card}>
          <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-secondary)' }}>
            加载中...
          </div>
        </div>
      </div>
    );
  }

  // 订单不存在
  if (!orderDetail) {
    return (
      <div className={styles.container}>
        <header className={`${styles.header} ${isScrolled ? styles.scrolled : ''}`}>
          <button onClick={handleBack} className={styles.backButton}>
            <ArrowLeft size={24} />
          </button>
          <div className={styles.title}>充值详情</div>
        </header>
        <div className={styles.card}>
          <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-secondary)' }}>
            订单不存在
          </div>
          <Button 
            variant="primary" 
            style={{ marginTop: '24px' }}
            onClick={() => navigate('/profile')}
          >
            返回我的页面
          </Button>
        </div>
      </div>
    );
  }

  const address = orderDetail.walletAddress.address;
  const network = `${orderDetail.blockchain.name} (${orderDetail.blockchain.network})`;

  if (timeLeft === 0) {
    return (
      <div className={styles.container}>
        <header className={`${styles.header} ${isScrolled ? styles.scrolled : ''}`}>
          <button onClick={handleBack} className={styles.backButton}>
            <ArrowLeft size={24} />
          </button>
          <div className={styles.title}>充值详情</div>
        </header>
        <div className={styles.card}>
          <div className={styles.countdownValue}>订单已失效</div>
          <p style={{ marginTop: '12px', color: 'var(--text-secondary)' }}>请重新发起充值</p>
          <Button 
            variant="primary" 
            style={{ marginTop: '24px' }}
            onClick={() => navigate('/profile')}
          >
            返回我的页面
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Header */}
      <header className={`${styles.header} ${isScrolled ? styles.scrolled : ''}`}>
        <button onClick={handleBack} className={styles.backButton}>
          <ArrowLeft size={24} />
        </button>
        <div className={styles.title}>充值详情</div>
      </header>

      {/* Countdown */}
      <div className={styles.countdownBox}>
        <div className={styles.countdownValue}>
          <Timer size={14} className={styles.timerIcon} />
          <span>{formatTime(timeLeft)}</span>
        </div>
        <div className={styles.countdownLabel}>内完成支付</div>
      </div>

      {/* Main Card */}
      <div className={styles.card}>
        <div className={styles.amountSection}>
          <div className={styles.amountLabel}>充值金额</div>
          <div className={styles.amountValue}>{formatUSDT(orderDetail.amount)} USDT</div>
        </div>

        <div className={styles.qrWrapper}>
           <div className={styles.qrContainer}>
             <QRCode
               value={address}
               size={140}
               level="H"
               fgColor="#000000"
               bgColor="#ffffff"
             />
             <div className={styles.qrLogoOverlay}>
               <div className={styles.usdtLogo}>
                 <DollarSign size={18} color="#fff" strokeWidth={3} />
               </div>
             </div>
           </div>
           <div className={styles.qrTip}>扫描二维码快速充值</div>
        </div>

        <div className={styles.infoSection}>
          <div className={styles.infoItem}>
            <span className={styles.label}>充值网络</span>
            <div className={styles.networkValue}>{network}</div>
          </div>

          <div className={styles.infoItem}>
            <span className={styles.label}>充值地址</span>
            <div className={styles.addressBox}>
              <span className={styles.addressText}>{address}</span>
              <button className={styles.copyButton} onClick={() => handleCopy(address)}>
                <Copy size={18} />
              </button>
            </div>
          </div>
        </div>

        <div className={styles.actionButtons}>
          <Button 
            variant="secondary" 
            size="lg" 
            block 
            icon={<Headphones size={18} />}
            onClick={handleContactService}
          >
            联系客服
          </Button>
        </div>
      </div>

      {/* Instructions */}
      <div className={styles.instructions}>
        <h3 className={styles.instructionsTitle}>
          <Info size={16} /> 重要提示
        </h3>
        <ul className={styles.instructionsList}>
          <li className={styles.instructionItem}>
            <span className={styles.bullet}>•</span>
            <span>请务必核对充值网络（BEP20），错误的充值将导致资产无法找回。</span>
          </li>
          <li className={styles.instructionItem}>
            <span className={styles.bullet}>•</span>
            <span>请在15分钟内完成支付，超时地址将自动失效。</span>
          </li>
          <li className={styles.instructionItem}>
            <span className={styles.bullet}>•</span>
            <span>支付完成后，请耐心等待区块确认，通常需要2-5分钟到账。</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default RechargeDetail;

