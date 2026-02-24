import React, { useEffect, useState } from 'react';
import styles from './Launcher.module.css';

interface LauncherProps {
  onFinished: () => void;
}

const Launcher: React.FC<LauncherProps> = ({ onFinished }) => {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    // 基础动画展示时间：由 1650ms 延长至 2000ms 展现更多细节
    const SHOW_DURATION = 2000;
    // 退出过渡时间：保持 750ms
    const FADE_OUT_DURATION = 750;
    // 动画结束后的额外停顿延时：1200ms
    const FINAL_DELAY = 1200;

    const exitTimer = setTimeout(() => {
      setExiting(true);
    }, SHOW_DURATION);

    const finishTimer = setTimeout(() => {
      onFinished();
    }, SHOW_DURATION + FADE_OUT_DURATION + FINAL_DELAY);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(finishTimer);
    };
  }, [onFinished]);

  return (
    <div className={`${styles.launcher} ${exiting ? styles.exiting : ''}`}>
      <div className={styles.content}>
        <div className={styles.logoContainer}>
          <img src="/logo3.png" alt="寰球智投 Logo" className={styles.logo} />
        </div>
        <div className={styles.titleWrapper}>
          <h1 className={styles.title}>寰球智投</h1>
          <div className={styles.scanLight}></div>
        </div>
        <p className={styles.slogan}>FUTURE INVESTMENT</p>
      </div>
    </div>
  );
};

export default Launcher;
