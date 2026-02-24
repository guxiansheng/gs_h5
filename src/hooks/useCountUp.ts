import { useState, useEffect } from 'react';

// 简单的数字增长 Hook
export const useCountUp = (end: string, duration: number = 2000, shouldStart: boolean = true) => {
  const [count, setCount] = useState('0'); // 初始显示0

  useEffect(() => {
    // 如果还没开始，保持初始状态（或者你可以决定显示 end 还是 0，通常动画前显示0或者起始值）
    // 这里我们假设动画前显示 0 或者其他占位符，一旦 shouldStart 为 true，才开始从 0 -> end 的动画
    if (!shouldStart) {
      // 保持为 '0.00' 这种格式或者空，视需求而定。
      // 为了体验更好，可以在动画开始前显示 0.00 (根据 end 的格式)
      const numericPart = end.replace(/[^0-9.]/g, '');
      const prefix = end.replace(/[0-9.].*$/, '');
      const suffix = end.replace(/^.*[0-9.]/, '');
      
      if (!numericPart) {
         setCount(end);
         return;
      }
      
      const hasDecimal = numericPart.includes('.');
      const decimals = hasDecimal ? numericPart.split('.')[1].length : 0;
      const zeroStr = (0).toFixed(decimals);
      
      setCount(`${prefix}${zeroStr}${suffix}`);
      return;
    }

    // 提取数字部分
    const numericPart = end.replace(/[^0-9.]/g, '');
    const prefix = end.replace(/[0-9.].*$/, '');
    const suffix = end.replace(/^.*[0-9.]/, '');
    
    if (!numericPart) {
      setCount(end);
      return;
    }

    const endVal = parseFloat(numericPart);
    const startTime = Date.now();

    const update = () => {
      const now = Date.now();
      const progress = Math.min((now - startTime) / duration, 1);
      // Ease out quart
      const ease = 1 - Math.pow(1 - progress, 4);
      
      const current = endVal * ease;
      
      // 格式化处理：保留原有的小数位数
      const hasDecimal = numericPart.includes('.');
      const decimals = hasDecimal ? numericPart.split('.')[1].length : 0;
      
      // 简单千分位格式化
      const formatted = current.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      
      setCount(`${prefix}${formatted}${suffix}`);

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        setCount(end);
      }
    };

    requestAnimationFrame(update);
  }, [end, duration, shouldStart]);

  return count;
};
