import React from 'react';
import { Outlet } from 'react-router-dom';
import Tabbar from '../Tabbar';
import styles from './Layout.module.css';

const Layout: React.FC = () => {
  return (
    <div className={styles.layout}>
      <div className={styles.content}>
        <Outlet />
      </div>
      <Tabbar />
    </div>
  );
};

export default Layout;

