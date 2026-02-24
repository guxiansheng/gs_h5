import React from 'react';
import toast, { Toaster as HotToaster, ToastOptions } from 'react-hot-toast';
import { CheckCircle, Info, XCircle } from 'lucide-react';

// Custom Toast Styles
const toastStyle: React.CSSProperties = {
  background: 'rgba(10, 10, 10, 0.95)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  color: '#fff',
  border: '1px solid rgba(255, 255, 255, 0.08)',
  padding: '12px 16px',
  borderRadius: '12px',
  fontSize: '14px',
  fontWeight: 500,
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)',
  maxWidth: '90%',
  wordBreak: 'break-word',
};

// Global Toast Configuration
export const Toaster: React.FC = () => {
  return (
    <HotToaster
      position="top-center"
      reverseOrder={false}
      gutter={8}
      containerStyle={{
        top: 'calc(env(safe-area-inset-top) + 20px)',
        zIndex: 99999, // 确保 Toast 在所有弹窗之上
      }}
      toastOptions={{
        style: toastStyle,
        duration: 2000,
        success: {
          iconTheme: {
            primary: '#2B90F5', // Primary Green
            secondary: '#000',
          },
          style: {
            border: '1px solid rgba(43, 144, 245, 0.2)',
          }
        },
        error: {
          iconTheme: {
            primary: '#EF4444', // Red
            secondary: '#fff',
          },
          style: {
            border: '1px solid rgba(239, 68, 68, 0.2)',
          }
        },
      }}
    />
  );
};

// Helper methods to keep usage clean
const showToast = {
  success: (message: string, options?: ToastOptions) => {
    toast.success(message, {
      icon: <CheckCircle size={18} color="#2B90F5" strokeWidth={2.5} />,
      ...options,
    });
  },
  error: (message: string, options?: ToastOptions) => {
    toast.error(message, {
      icon: <XCircle size={18} color="#EF4444" strokeWidth={2.5} />,
      ...options,
    });
  },
  info: (message: string, options?: ToastOptions) => {
    toast(message, {
      icon: <Info size={18} color="#60A5FA" strokeWidth={2.5} />,
      style: {
        ...toastStyle,
        border: '1px solid rgba(96, 165, 250, 0.2)',
      },
      ...options,
    });
  },
  custom: (message: string, options?: ToastOptions) => {
    toast(message, options);
  },
  loading: (message: string, options?: ToastOptions) => {
    toast.loading(message, {
      style: {
        ...toastStyle,
        border: '1px solid rgba(255, 255, 255, 0.2)',
      },
      ...options,
    });
  }
};

export default showToast;

