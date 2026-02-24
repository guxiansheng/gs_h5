import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/global.css';
import { PrivacyProvider } from './context/PrivacyContext';

// iOS PWA 链接点击修复
if (
  ('standalone' in window.navigator && (window.navigator as any).standalone) ||
  window.matchMedia('(display-mode: standalone)').matches
) {
  window.addEventListener(
    'click',
    (e) => {
      const target = e.target as HTMLElement;
      // 查找最近的 a 标签祖先
      const anchor = target.closest('a');
      
      if (anchor) {
        const href = anchor.getAttribute('href');
        // 如果是站内链接且不是 hash 链接
        if (href && href.startsWith('/') && !href.startsWith('#')) {
          e.preventDefault();
          // 使用 React Router 或 History API 处理跳转
          // 注意：这里是全局捕获，主要是为了防止意外的 a 标签导致跳出 PWA
          // 对于 React Router 的 Link 组件，它本身会阻止默认行为，所以这个逻辑主要是兜底
          window.history.pushState(null, '', href);
          // 触发 popstate 事件以便 React Router 感知（如果使用的是 BrowserRouter）
          const navEvent = new PopStateEvent('popstate');
          window.dispatchEvent(navEvent);
        }
      }
    },
    false
  );
}

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element not found');
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <PrivacyProvider>
      <App />
    </PrivacyProvider>
  </React.StrictMode>
);
