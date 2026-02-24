import React, { InputHTMLAttributes, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import styles from './Input.module.css';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  error?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  leftIcon,
  rightIcon,
  error,
  type = 'text',
  className = '',
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className={`${styles.container} ${className}`}>
      {label && <label className={styles.label}>{label}</label>}
      
      <div className={`${styles.wrapper} ${error ? styles.errorWrapper : ''}`}>
        {leftIcon && <div className={styles.leftIcon}>{leftIcon}</div>}
        
        <input
          type={inputType}
          className={styles.input}
          {...props}
        />
        
        {isPassword ? (
          <button
            type="button"
            className={styles.rightBtn}
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        ) : (
          rightIcon && <div className={styles.rightIcon}>{rightIcon}</div>
        )}
      </div>
      
      {error && <div className={styles.errorText}>{error}</div>}
    </div>
  );
};
