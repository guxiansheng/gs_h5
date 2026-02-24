import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Info, CreditCard, ChevronDown, Clock, MessageCircle } from 'lucide-react';
import showToast from '@/components/Toast';
import styles from './Withdraw.module.css';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import ConfirmPasswordModal from '@/components/ConfirmPasswordModal';
import NetworkSelectorModal from '@/components/NetworkSelectorModal';
import { getAssetInfo, getBlockchainList, getWithdrawFee, createWithdrawOrder } from '@/services/asset';
import { Blockchain, WithdrawFeeResponse } from '@/types';
import { formatUSDT } from '@/utils/format';

const Withdraw: React.FC = () => {
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  
  // Data State
  const [availableAsset, setAvailableAsset] = useState<number>(0);
  const [blockchains, setBlockchains] = useState<Blockchain[]>([]);
  const [selectedBlockchain, setSelectedBlockchain] = useState<Blockchain | null>(null);
  const [feeData, setFeeData] = useState<WithdrawFeeResponse | null>(null);
  
  // Form State
  const [withdrawAddress, setWithdrawAddress] = useState('');
  const [amount, setAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showNetworkModal, setShowNetworkModal] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fetch initial data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [assetInfo, blockchainList] = await Promise.all([
          getAssetInfo(),
          getBlockchainList()
        ]);
        
        setAvailableAsset(assetInfo.availableAsset);
        setBlockchains(blockchainList);
        
        if (blockchainList.length > 0) {
          setSelectedBlockchain(blockchainList[0]);
        }
      } catch (error) {
        // Error handling done in request interceptor usually, but safe to log
        console.error('Failed to fetch withdraw data', error);
      }
    };
    
    fetchData();
  }, []);

  // Fetch fee when amount or blockchain changes
  // Using useCallback and debounce manually or just simple timeout
  const fetchFee = async (amt: number, chainId: string) => {
    if (amt <= 0) return;
    try {
      const res = await getWithdrawFee({ blockchainId: chainId, amount: amt });
      setFeeData(res);
    } catch (error) {
      console.error('Failed to fetch fee', error);
    }
  };

  useEffect(() => {
    const numAmount = parseFloat(amount);
    if (!selectedBlockchain) return;
    
    if (isNaN(numAmount) || numAmount <= 0) {
      // Just fetch config if no amount
      getWithdrawFee({ blockchainId: selectedBlockchain.id }).then(setFeeData).catch(console.error);
      return;
    }

    const timer = setTimeout(() => {
      fetchFee(numAmount, selectedBlockchain.id);
    }, 500); // 500ms debounce

    return () => clearTimeout(timer);
  }, [amount, selectedBlockchain]);


  const handleMax = () => {
    setAmount(availableAsset.toString());
  };

  const handleNetworkClick = () => {
    if (blockchains.length <= 1) {
      showToast.info('目前仅支持 ' + (selectedBlockchain?.network || 'BEP20'));
    } else {
      setShowNetworkModal(true);
    }
  };

  const handleNetworkSelect = (network: Blockchain) => {
    setSelectedBlockchain(network);
  };

  const handleWithdraw = () => {
    if (!selectedBlockchain) return;

    const numAmount = parseFloat(amount);
    
    if (!withdrawAddress.trim()) {
      showToast.error('请输入提现地址');
      return;
    }
    
    if (!amount || isNaN(numAmount) || numAmount <= 0) {
      showToast.error('请输入有效的提现金额');
      return;
    }

    if (numAmount > availableAsset) {
      showToast.error('余额不足');
      return;
    }

    const minFee = feeData?.feeConfig?.minFee || 0;
    if (numAmount <= minFee) {
      showToast.error(`提现金额需大于手续费 ${minFee} USDT`);
      return;
    }

    setShowConfirmModal(true);
  };

  const handleConfirmWithdraw = async (password: string) => {
    if (!selectedBlockchain) return;
    const numAmount = parseFloat(amount);

    setIsLoading(true);
    try {
      await createWithdrawOrder({
        blockchainId: selectedBlockchain.id,
        withdrawAddress: withdrawAddress.trim(),
        amount: numAmount,
        password
      });
      
      setShowConfirmModal(false);
      showToast.success('申请提交成功');
      navigate('/chain-withdraw/history');
    } catch (error: any) {
      // Error handled by request interceptor usually, but if not:
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const currentFee = feeData?.calculated?.fee ?? feeData?.feeConfig?.minFee ?? 0;
  const arrivalAmount = Math.max(0, (parseFloat(amount) || 0) - currentFee);
  
  // Basic validation
  const isFormValid = 
    !!selectedBlockchain &&
    withdrawAddress.trim() !== '' && 
    !isNaN(parseFloat(amount)) && 
    parseFloat(amount) > currentFee && 
    parseFloat(amount) <= availableAsset;

  return (
    <div className={styles.container}>
      {/* Header */}
      <header className={`${styles.header} ${isScrolled ? styles.scrolled : ''}`}>
        <button onClick={() => navigate(-1)} className={styles.backButton}>
          <ArrowLeft size={24} />
        </button>
        <div className={styles.title}>USDT提现</div>
        <button 
          onClick={() => navigate('/chain-withdraw/history')} 
          className={styles.historyBtn}
        >
          <Clock size={22} />
        </button>
      </header>

      {/* Main Card */}
      <div className={styles.card}>
        
        {/* Network Selection */}
        <div className={styles.section}>
          <span className={styles.label}>选择网络</span>
          <div 
            className={`${styles.networkSelector} ${blockchains.length > 1 ? styles.clickable : ''}`}
            onClick={handleNetworkClick}
          >
            <span className={styles.networkText}>
              {selectedBlockchain ? `${selectedBlockchain.name} (${selectedBlockchain.network})` : '加载中...'}
            </span>
            <ChevronDown size={16} color="var(--text-secondary)" />
          </div>
        </div>

        {/* Address Input */}
        <div className={styles.section}>
          <Input
            label="提现地址"
            placeholder="输入提现地址"
            value={withdrawAddress}
            onChange={(e) => setWithdrawAddress(e.target.value)}
          />
        </div>

        {/* Amount Input */}
        <div className={styles.section}>
          <span className={styles.label}>提现金额</span>
          <div className={styles.amountInputContainer}>
            <Input
              type="number"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              rightIcon={<span className={styles.unit}>USDT</span>}
            />
             <button className={styles.maxBtn} onClick={handleMax}>MAX</button>
          </div>
          <div className={styles.balanceInfo}>
            可提现余额: {formatUSDT(availableAsset)} USDT
          </div>
        </div>

        {/* Data Display */}
        <div className={styles.section}>
          <div className={styles.infoRow}>
            <span className={styles.infoLabel}>手续费</span>
            <span className={`${styles.infoValue} ${styles.feeValue}`}>{formatUSDT(currentFee)} USDT</span>
          </div>
          <div className={styles.infoRow}>
            <span className={styles.infoLabel}>实际到账</span>
            <span className={`${styles.infoValue} ${styles.arrivalValue}`}>
              {formatUSDT(arrivalAmount)} USDT
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className={styles.actionButtons}>
          <Button 
            variant="primary" 
            size="lg" 
            block 
            icon={<CreditCard size={18} />}
            onClick={handleWithdraw}
            disabled={!isFormValid || isLoading}
            loading={isLoading}
          >
            立即提现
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
          <Info size={16} /> 提现说明
        </h3>
        <ul className={styles.instructionsList}>
          <li className={styles.instructionItem}>
            <span className={styles.bullet}>•</span>
            <span>请务必确认提现地址是基于 {selectedBlockchain?.network || 'BEP20'} 网络，错误的地址将导致资产丢失。</span>
          </li>
          <li className={styles.instructionItem}>
            <span className={styles.bullet}>•</span>
            <span>最小提现金额为 {formatUSDT((feeData?.feeConfig?.minFee || 1) + 1)} USDT（含手续费）。提现申请提交后，系统将在24小时内处理。</span>
          </li>
          <li className={styles.instructionItem}>
            <span className={styles.bullet}>•</span>
            <span>为保障资金安全，大额提现可能需要人工审核，请保持电话畅通。</span>
          </li>
          <li className={styles.instructionItem}>
            <span className={styles.bullet}>•</span>
            <span>如遇到任何问题，或需查询提现进度，请点击“联系客服”按钮咨询。</span>
          </li>
        </ul>
      </div>

      <ConfirmPasswordModal
        isOpen={showConfirmModal}
        onClose={() => !isLoading && setShowConfirmModal(false)}
        onConfirm={handleConfirmWithdraw}
        isProcessing={isLoading}
      />

      {/* Network Selector Modal */}
      <NetworkSelectorModal
        isOpen={showNetworkModal}
        onClose={() => setShowNetworkModal(false)}
        networks={blockchains}
        selectedNetwork={selectedBlockchain}
        onSelect={handleNetworkSelect}
        title="选择提现网络"
      />
    </div>
  );
};

export default Withdraw;
