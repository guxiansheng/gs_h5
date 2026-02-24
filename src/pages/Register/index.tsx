import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Check, User, Lock, ArrowLeft, Ticket, Shield } from 'lucide-react';
import styles from './Register.module.css';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { CaptchaImage, CaptchaImageRef } from '@/components/CaptchaImage';
import showToast from '@/components/Toast';
import { register } from '@/services/auth';

const Register: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const captchaRef = useRef<CaptchaImageRef>(null);
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [captcha, setCaptcha] = useState('');
  const [captchaId, setCaptchaId] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // 从 URL 参数中获取邀请码并自动填入
  useEffect(() => {
    const codeParam = searchParams.get('code');
    if (codeParam) {
      setInviteCode(codeParam);
      // 可选：显示提示
      showToast.success(`已自动填入邀请码: ${codeParam}`);
    }
  }, [searchParams]);

  const handleRegister = async () => {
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
    if (!confirmPassword) {
      showToast.error('请确认密码');
      return;
    }
    if (password !== confirmPassword) {
      showToast.error('两次输入的密码不一致');
      return;
    }
    if (!inviteCode) {
      showToast.error('请输入邀请码');
      return;
    }
    if (!captcha) {
      showToast.error('请输入验证码');
      return;
    }
    if (!captchaId) {
      showToast.error('验证码加载失败，请刷新');
      return;
    }
    if (!agreed) {
      showToast.error('请先同意用户协议');
      return;
    }
    
    setIsLoading(true);
    
    try {
      // 调用注册接口
      await register({
        username: account,
        password: password,
        inviteCode: inviteCode,
        captchaId: captchaId,
        captchaCode: captcha,
      });
      
      // 注册成功，显示提示
      showToast.success('注册成功');
      
      // 跳转到首页（注册接口已自动保存token和用户信息）
      setTimeout(() => {
        navigate('/home', { replace: true });
      }, 1000);
    } catch (error) {
      // 错误已在 request 拦截器中处理并显示
      console.error('注册失败:', error);
      
      // 清空验证码并刷新验证码图片
      setCaptcha('');
      captchaRef.current?.refresh();
    } finally {
      setIsLoading(false);
    }
  };

  const handleCaptchaLoad = (id: string) => {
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

      <button onClick={() => navigate('/login')} className={styles.backButton}>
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
          <div className={styles.pageTitle}>User Register</div>
        </div>

        <div className={styles.welcomeBanner}>
          <div className={styles.glowingText}>START YOUR JOURNEY</div>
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

          <Input
            type="password"
            placeholder="请确认登录密码（最少6位）"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            leftIcon={<Lock size={20} />}
          />

          <Input
            placeholder="请输入邀请码"
            value={inviteCode}
            onChange={(e) => setInviteCode(e.target.value)}
            leftIcon={<Ticket size={20} />}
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
            disabled={!account || !password || !confirmPassword || !inviteCode || !captcha || !agreed}
            onClick={handleRegister}
            style={{ marginTop: 12 }}
          >
            立即注册
          </Button>
        </div>

        <div className={styles.footer}>
          <span className={styles.registerText}>已有账号?</span>
          <span className={styles.registerLink} onClick={() => navigate('/login')}>
            立即登录
          </span>
        </div>
      </div>
    </div>
  );
};

export default Register;
