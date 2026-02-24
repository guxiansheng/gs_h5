import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronDown, Info, Zap, Clock, MessageCircle } from 'lucide-react';
import showToast from '@/components/Toast';
import styles from './Recharge.module.css';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { getBlockchainList, createRechargeOrder, getPendingRechargeOrder } from '@/services/asset';
import type { Blockchain, PendingRechargeOrder } from '@/types';
import ConfirmPendingOrderModal from '@/components/ConfirmPendingOrderModal';
import NetworkSelectorModal from '@/components/NetworkSelectorModal';

const Recharge: React.FC = () => {
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(() => window.scrollY > 20);
  const [amount, setAmount] = useState('');
  const [blockchains, setBlockchains] = useState<Blockchain[]>([]);
  const [selectedBlockchain, setSelectedBlockchain] = useState<Blockchain | null>(null);
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPendingOrderModal, setShowPendingOrderModal] = useState(false);
  const [pendingOrderData, setPendingOrderData] = useState<PendingRechargeOrder | null>(null);
  const [showNetworkModal, setShowNetworkModal] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    
    // 加载区块链列表和待处理订单
    loadBlockchainData();
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const loadBlockchainData = async () => {
    try {
      setLoading(true);
      
      // 检查是否有待处理的充值订单
      const pendingOrder = await getPendingRechargeOrder();
      if (pendingOrder) {
        // 如果有待处理订单，显示确认对话框
        setPendingOrderData(pendingOrder);
        setShowPendingOrderModal(true);
        setLoading(false);
        return;
      }
      
      // 加载区块链列表
      const list = await getBlockchainList();
      setBlockchains(list);
      
      // 默认选择第一个区块链
      if (list.length > 0) {
        setSelectedBlockchain(list[0]);
      }
    } catch (error) {
      // 错误已在 request 拦截器中处理并显示
      console.error('加载区块链列表失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmPendingOrder = () => {
    // 确认跳转到待处理订单详情
    if (pendingOrderData) {
      setShowPendingOrderModal(false);
      navigate('/recharge/detail', { 
        state: { 
          orderId: pendingOrderData.id,
          from: 'profile'
        }
      });
    }
  };

  const handleClosePendingOrderModal = async () => {
    // 取消跳转，关闭对话框并加载区块链列表
    setShowPendingOrderModal(false);
    setPendingOrderData(null);
    
    try {
      setLoading(true);
      // 加载区块链列表
      const list = await getBlockchainList();
      setBlockchains(list);
      
      // 默认选择第一个区块链
      if (list.length > 0) {
        setSelectedBlockchain(list[0]);
      }
    } catch (error) {
      // 错误已在 request 拦截器中处理并显示
      console.error('加载区块链列表失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRecharge = async () => {
    const numAmount = parseFloat(amount);
    if (!amount || isNaN(numAmount) || numAmount <= 0) {
      showToast.error('请输入有效的充值金额');
      return;
    }
    
    if (!selectedBlockchain) {
      showToast.error('请选择充值网络');
      return;
    }

    try {
      setIsSubmitting(true);
      
      // 调用API创建充值订单
      const order = await createRechargeOrder({
        blockchainId: selectedBlockchain.id,
        amount: numAmount
      });
      
      // 跳转到充值详情页面
      navigate('/recharge/detail', { 
        state: { 
          orderId: order.id,
          from: 'profile' // 标记来源为我的页面
        }
      });
    } catch (error: any) {
      console.error('创建充值订单失败:', error);
      // 全局拦截器已处理错误提示，此处不再重复弹窗
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNetworkClick = () => {
    if (loading) return;
    if (blockchains.length <= 1) {
      showToast.info('目前仅支持 ' + (selectedBlockchain?.network || 'BEP20'));
    } else {
      setShowNetworkModal(true);
    }
  };

  const handleNetworkSelect = (network: Blockchain) => {
    setSelectedBlockchain(network);
  };

  const isFormValid = amount && parseFloat(amount) > 0 && !isSubmitting && !loading;

  return (
    <div className={styles.container}>
      {/* Header */}
      <header className={`${styles.header} ${isScrolled ? styles.scrolled : ''}`}>
        <button onClick={() => navigate(-1)} className={styles.backButton}>
          <ArrowLeft size={24} />
        </button>
        <div className={styles.title}>USDT充值</div>
        <button 
          onClick={() => navigate('/chain-recharge/history')} 
          className={styles.historyBtn}
        >
          <Clock size={22} />
        </button>
      </header>

      {/* Main Card */}
      <div className={styles.card}>
        <div className={styles.networkSection}>
          <span className={styles.label}>选择网络</span>
          <div 
            className={`${styles.networkSelector} ${blockchains.length > 1 ? styles.clickable : ''}`} 
            onClick={handleNetworkClick}
          >
            <span>
              {loading ? '加载中...' : selectedBlockchain ? `${selectedBlockchain.name} (${selectedBlockchain.network})` : '请选择网络'}
            </span>
            <ChevronDown size={16} color="var(--text-secondary)" />
          </div>
        </div>

        {/* Amount Input */}
        <div className={styles.amountSection}>
          <Input
            label="充值金额"
            type="number"
            placeholder="请输入充值金额"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            rightIcon={<span className={styles.unit}>USDT</span>}
          />
        </div>

        <div className={styles.actionButtons}>
          <Button 
            variant="primary" 
            size="lg" 
            block 
            icon={<Zap size={18} />}
            onClick={handleRecharge}
            disabled={!isFormValid}
          >
            {isSubmitting ? '创建订单中...' : '立即充值'}
          </Button>
          <Button 
            variant="secondary" 
            size="lg" 
            block 
            icon={<MessageCircle size={18} />}
            onClick={() => navigate('/finance-service')}
          >
            联系客服
          </Button>
        </div>
      </div>

      {/* Instructions */}
      <div className={styles.instructions}>
        <h3 className={styles.instructionsTitle}>
          <Info size={16} /> 充值说明
        </h3>
        <ul className={styles.instructionsList}>
          <li className={styles.instructionItem}>
            <span className={styles.bullet}>•</span>
            <span>请务必核对充值金额和选择的网络（BNB Smart Chain/BEP20）。</span>
          </li>
          <li className={styles.instructionItem}>
            <span className={styles.bullet}>•</span>
            <span>区块链网络拥堵时，充值可能需要一定时间，请耐心等待。一般需要3次区块确认后到账。</span>
          </li>
          <li className={styles.instructionItem}>
            <span className={styles.bullet}>•</span>
            <span>如需使用其他方式充值，或遇到任何问题，请点击"联系客服"按钮咨询在线客服。</span>
          </li>
        </ul>
      </div>

      {/* Confirm Pending Order Modal */}
      <ConfirmPendingOrderModal
        isOpen={showPendingOrderModal}
        onClose={handleClosePendingOrderModal}
        onConfirm={handleConfirmPendingOrder}
        amount={pendingOrderData?.amount || 0}
        orderNo={pendingOrderData?.orderNo || ''}
      />

      {/* Network Selector Modal */}
      <NetworkSelectorModal
        isOpen={showNetworkModal}
        onClose={() => setShowNetworkModal(false)}
        networks={blockchains}
        selectedNetwork={selectedBlockchain}
        onSelect={handleNetworkSelect}
        title="选择充值网络"
      />
    </div>
  );
};

export default Recharge;
