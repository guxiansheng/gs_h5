import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, ChevronRight, Smartphone, User, Copy } from 'lucide-react';
import styles from './SecurityCenter.module.css';
import showToast from '@/components/Toast';
import { StorageKeys } from '@/types';

// 手机号隐私处理：138****1234
const maskPhone = (phone: string): string => {
  if (!phone || phone.length < 7) return phone;
  return phone.slice(0, 3) + '****' + phone.slice(-4);
};

const SecurityCenter: React.FC = () => {
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(() => window.scrollY > 20);
  const [userPhone, setUserPhone] = useState<string | null>(null);
  const [username, setUsername] = useState<string>('');

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // 获取用户信息
  useEffect(() => {
    const loadUserInfo = () => {
      const userInfoStr = localStorage.getItem(StorageKeys.USER_INFO);
      if (userInfoStr) {
        try {
          const userInfo = JSON.parse(userInfoStr);
          setUserPhone(userInfo.phone || null);
          setUsername(userInfo.username || '');
        } catch {
          setUserPhone(null);
          setUsername('');
        }
      }
    };
    
    loadUserInfo();
  }, []);

  const handlePhoneClick = () => {
    if (userPhone) {
      showToast.info('已绑定');
    } else {
      navigate('/security/bind-phone');
    }
  };

  const handleCopyUsername = () => {
    if (!username) {
      showToast.error('用户名为空');
      return;
    }
    
    navigator.clipboard.writeText(username).then(() => {
      showToast.success('复制用户名成功');
    }).catch(() => {
      showToast.error('复制失败，请手动复制');
    });
  };

  return (
    <div className={styles.container}>
      <header className={`${styles.header} ${isScrolled ? styles.scrolled : ''}`}>
        <button onClick={() => navigate(-1)} className={styles.backButton}>
          <ArrowLeft size={24} />
        </button>
        <div className={styles.title}>
          安全中心
        </div>
        <div style={{ width: '40px' }} />
      </header>

      <div className={styles.content}>
        {/* 用户名显示区域 */}
        <div className={styles.usernameCard} onClick={handleCopyUsername}>
          <div className={styles.usernameLeft}>
            <div className={styles.usernameIconBox}>
              <User size={20} className={styles.usernameIcon} />
            </div>
            <div className={styles.usernameInfo}>
              <span className={styles.usernameLabel}>用户名</span>
              <span className={styles.usernameValue}>{username || '未设置'}</span>
            </div>
          </div>
          <div className={styles.copyIconWrapper}>
            <Copy size={18} className={styles.copyIcon} />
          </div>
        </div>

        <div className={styles.menuList}>
          <div className={styles.menuItem} onClick={() => navigate('/security/password')}>
            <div className={styles.itemLeft}>
              <div className={styles.iconBox}>
                <Lock size={20} className={styles.menuIcon} />
              </div>
              <span className={styles.menuLabel}>修改登录密码</span>
            </div>
            <ChevronRight size={16} className={styles.arrow} />
          </div>
          <div className={styles.menuItem} onClick={handlePhoneClick}>
            <div className={styles.itemLeft}>
              <div className={styles.iconBox}>
                <Smartphone size={20} className={styles.menuIcon} />
              </div>
              <span className={styles.menuLabel}>绑定手机号</span>
            </div>
            <div className={styles.itemRight}>
              {userPhone && (
                <span className={styles.phoneValue}>{maskPhone(userPhone)}</span>
              )}
              <ChevronRight size={16} className={styles.arrow} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SecurityCenter;

