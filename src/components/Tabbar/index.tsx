import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home, Package, BookOpen, Megaphone, User } from 'lucide-react';
import { isAuthenticated } from '@/services/auth';
import styles from './Tabbar.module.css';

interface TabItem {
  path: string;
  label: string;
  Icon: React.ElementType;
  requireAuth: boolean; // 是否需要登录
}

const tabItems: TabItem[] = [
  {
    path: '/',
    label: '首页',
    Icon: Home,
    requireAuth: false,
  },
  {
    path: '/product',
    label: '产品',
    Icon: Package,
    requireAuth: false,
  },
  {
    path: '/academy',
    label: '学院',
    Icon: BookOpen,
    requireAuth: true,
  },
  {
    path: '/promotion',
    label: '推广',
    Icon: Megaphone,
    requireAuth: true,
  },
  {
    path: '/profile',
    label: '我的',
    Icon: User,
    requireAuth: true,
  },
];

const Tabbar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleTabClick = (path: string, requireAuth: boolean): void => {
    // 如果需要登录但用户未登录，跳转到登录页
    if (requireAuth && !isAuthenticated()) {
      navigate('/login', { state: { from: location } });
      return;
    }
    
    navigate(path);
  };

  const isActive = (path: string): boolean => {
    return location.pathname === path;
  };

  return (
    <div className={styles.tabbar}>
      {tabItems.map((item) => {
        const active = isActive(item.path);
        const { Icon } = item;
        return (
          <div
            key={item.path}
            className={`${styles.tabItem} ${active ? styles.active : ''}`}
            onClick={() => handleTabClick(item.path, item.requireAuth)}
          >
            <Icon 
              className={styles.icon}
              size={24}
              strokeWidth={2}
            />
            <span className={styles.label}>{item.label}</span>
          </div>
        );
      })}
    </div>
  );
};

export default Tabbar;

