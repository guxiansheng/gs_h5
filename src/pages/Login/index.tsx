import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Check, User, Lock, ArrowLeft, Shield } from 'lucide-react';
import styles from './Login.module.css';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { CaptchaImage, CaptchaImageRef } from '@/components/CaptchaImage';
import showToast from '@/components/Toast';
import { login, getCurrentUser, isAuthenticated } from '@/services/auth';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const captchaRef = useRef<CaptchaImageRef>(null);
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [captcha, setCaptcha] = useState('');
  const [captchaId, setCaptchaId] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // 获取跳转前的页面路径，默认返回首页
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/';

  // 检查是否已登录，如果已登录则跳转
  useEffect(() => {
    if (isAuthenticated()) {
      navigate(from, { replace: true });
    }
  }, [navigate, from]);

  const handleLogin = async (): Promise<void> => {
    if (!account) {
      showToast.error('请输入用户名');
      return;
    }
    if (!password) {
      showToast.error('请输入密码');
      return;
    }
    if (password.length < 6) {
      showToast.error('密码至少需要6位');
      return;
    }
    if (!captcha) {
      showToast.error('请输入验证码');
      return;
    }
    if (!captchaId) {
      showToast.error('验证码已失效，请刷新');
      return;
    }
    if (!agreed) {
      showToast.error('请先同意用户协议');
      return;
    }
    
    setIsLoading(true);
    
    try {
      // 调用登录 API
      await login({
        username: account,
        password,
        captchaId,
        captchaCode: captcha,
      });

      // 登录成功后获取用户信息
      try {
        await getCurrentUser();
      } catch (error) {
        console.error('获取用户信息失败:', error);
        // 即使获取用户信息失败，也继续登录流程
      }

      showToast.success('登录成功');
      
      // 跳转到之前的页面或首页
      setTimeout(() => {
        navigate(from, { replace: true });
      }, 500);
    } catch (error: unknown) {
      console.error('登录失败:', error);
      
      // 提取错误信息并显示 toast
      let errorMessage = '登录失败，请重试';
      if (error instanceof Error) {
        errorMessage = error.message || errorMessage;
      } else if (typeof error === 'object' && error !== null) {
        const err = error as { response?: { data?: { message?: string } }; message?: string };
        errorMessage = err.response?.data?.message || err.message || errorMessage;
      }
      showToast.error(errorMessage);
      
      // 清空验证码并刷新验证码图片
      setCaptcha('');
      captchaRef.current?.refresh();
    } finally {
      setIsLoading(false);
    }
  };

  const handleCaptchaLoad = (id: string): void => {
    setCaptchaId(id);
    setCaptcha(''); // 清空验证码输入
  };

  return (
    <div className={styles.container}>
      {/* Cinematic Background Layer */}
      <div className={styles.cinematicBg}>
        <div className={styles.orb1} />
        <div className={styles.orb2} />
        <div className={styles.gridOverlay} />
      </div>

      <button onClick={() => navigate('/')} className={styles.backButton}>
        <ArrowLeft size={24} />
      </button>

      <div className={styles.contentWrapper}>
        <div className={styles.header}>
          <div className={styles.brandRow}>
            <div className={styles.logoIcon}>
              <img src="/logo3.png" alt="QUANT AI" className={styles.logoImg} />
            </div>
            <div className={styles.brandText}>
              <div className={styles.brandNameEn}>寰球智投</div>
              <div className={styles.brandNameCn}>QUANT AI</div>
            </div>
          </div>
          <div className={styles.pageTitle}>User Login</div>
        </div>

        <div className={styles.welcomeBanner}>
          <div className={styles.glowingText}>AI QUANT TRADING</div>
          <div className={styles.scanLine} />
        </div>

        <div className={styles.form}>
          <Input
            placeholder="请输入用户名"
            value={account}
            onChange={(e) => setAccount(e.target.value)}
            leftIcon={<User size={20} />}
          />

          <Input
            type="password"
            placeholder="请输入登录密码（最少6位）"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            leftIcon={<Lock size={20} />}
          />

          <div className={styles.captchaRow}>
            <Input
              placeholder="请输入验证码"
              value={captcha}
              onChange={(e) => setCaptcha(e.target.value)}
              leftIcon={<Shield size={20} />}
              className={styles.captchaInput}
              maxLength={4}
              inputMode="numeric"
            />
            <CaptchaImage ref={captchaRef} onCaptchaLoad={handleCaptchaLoad} />
          </div>

          {/* Agreement Section */}
          <div className={styles.agreementSection} onClick={() => setAgreed(!agreed)}>
            <div className={`${styles.checkbox} ${agreed ? styles.checked : ''}`}>
              {agreed && <Check size={14} color="#000" strokeWidth={3} />}
            </div>
            <div className={styles.agreementText}>
              我已阅读并同意
              <span 
                className={styles.link} 
                onClick={(e) => {
                  e.stopPropagation();
                  navigate('/agreement/user');
                }}
              >
                《用户协议》
              </span>
              及
              <span 
                className={styles.link} 
                onClick={(e) => {
                  e.stopPropagation();
                  navigate('/agreement/privacy');
                }}
              >
                《隐私政策》
              </span>
            </div>
          </div>

          <Button 
            size="lg" 
            block 
            loading={isLoading}
            disabled={!account || !password || !captcha || !agreed}
            onClick={() => void handleLogin()}
            style={{ marginTop: 12 }}
          >
            立即登录
          </Button>
        </div>

        <div className={styles.footer}>
          <span className={styles.registerText}>还没有账号?</span>
          <span className={styles.registerLink} onClick={() => navigate('/register')}>
            立即注册
          </span>
        </div>
      </div>
    </div>
  );
};

export default Login;
