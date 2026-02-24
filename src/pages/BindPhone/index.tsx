import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import styles from './BindPhone.module.css';
import showToast from '@/components/Toast';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { bindPhone } from '@/services/user';
import { StorageKeys } from '@/types';

const BindPhone: React.FC = () => {
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(() => window.scrollY > 20);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    phone: '',
    password: ''
  });

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    const { phone, password } = formData;

    if (!phone) {
      showToast.error('请输入手机号');
      return;
    }
    
    // 验证手机号格式
    const phoneRegex = /^1[3-9]\d{9}$/;
    if (!phoneRegex.test(phone)) {
      showToast.error('请输入正确的手机号');
      return;
    }
    
    if (!password) {
      showToast.error('请输入登录密码');
      return;
    }

    setIsLoading(true);

    try {
      await bindPhone({
        phone,
        password,
      });
      
      // 更新本地用户信息
      const userInfoStr = localStorage.getItem(StorageKeys.USER_INFO);
      if (userInfoStr) {
        try {
          const userInfo = JSON.parse(userInfoStr);
          userInfo.phone = phone;
          localStorage.setItem(StorageKeys.USER_INFO, JSON.stringify(userInfo));
        } catch {
          // 忽略解析错误
        }
      }
      
      showToast.success('手机号绑定成功');
      // 延迟返回，让用户看到成功提示
      setTimeout(() => {
        navigate(-1);
      }, 1000);
    } catch (error) {
      // 错误已经在请求拦截器中处理，显示了toast
      console.error('绑定手机号失败:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <header className={`${styles.header} ${isScrolled ? styles.scrolled : ''}`}>
        <button onClick={() => navigate(-1)} className={styles.backButton}>
          <ArrowLeft size={24} />
        </button>
        <div className={styles.title}>
          绑定手机号
        </div>
        <div style={{ width: '40px' }} />
      </header>

      <div className={styles.content}>
        <div className={styles.formCard}>
          <Input
            label="手机号"
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            placeholder="请输入手机号"
            maxLength={11}
          />
          
          <div className={styles.spacer} />

          <Input
            label="登录密码"
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="请输入登录密码"
          />
        </div>

        <div className={styles.actions}>
          <Button 
            size="lg" 
            block 
            loading={isLoading}
            icon={<Save size={18} />}
            onClick={handleSubmit}
          >
            确认绑定
          </Button>
        </div>
      </div>
    </div>
  );
};

export default BindPhone;
