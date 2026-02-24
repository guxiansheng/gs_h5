import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import styles from './ChangePassword.module.css';
import showToast from '@/components/Toast';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { changePassword } from '@/services/user';

const ChangePassword: React.FC = () => {
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(() => window.scrollY > 20);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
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
    const { oldPassword, newPassword, confirmPassword } = formData;

    if (!oldPassword) {
      showToast.error('请输入旧密码');
      return;
    }
    if (!newPassword) {
      showToast.error('请输入新密码');
      return;
    }
    if (newPassword.length < 6) {
      showToast.error('新密码至少需要6位');
      return;
    }
    if (!confirmPassword) {
      showToast.error('请确认新密码');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast.error('两次输入的密码不一致');
      return;
    }

    setIsLoading(true);

    try {
      await changePassword({
        oldPassword,
        newPassword,
      });
      showToast.success('密码修改成功');
      // 延迟返回，让用户看到成功提示
      setTimeout(() => {
        navigate(-1);
      }, 1000);
    } catch (error) {
      // 错误已经在请求拦截器中处理，显示了toast
      console.error('修改密码失败:', error);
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
          修改密码
        </div>
        <div style={{ width: '40px' }} />
      </header>

      <div className={styles.content}>
        <div className={styles.formCard}>
          <Input
            label="旧密码"
            type="password"
            name="oldPassword"
            value={formData.oldPassword}
            onChange={handleChange}
            placeholder="请输入旧密码"
          />
          
          <div className={styles.spacer} />

          <Input
            label="新密码"
            type="password"
            name="newPassword"
            value={formData.newPassword}
            onChange={handleChange}
            placeholder="请输入新密码（最少6位）"
          />

          <div className={styles.spacer} />

          <Input
            label="确认密码"
            type="password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="请再次输入新密码（最少6位）"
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
            保存修改
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ChangePassword;
