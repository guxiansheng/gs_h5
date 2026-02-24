/**
 * 格式化工具函数
 * 符合USDT精度显示要求：所有USDT金额强制保留两位小数
 */

/**
 * 格式化USDT金额，强制保留两位小数
 * @param value 数值（number或string）
 * @returns 格式化后的字符串，如 "100.00"
 */
export const formatUSDT = (value: number | string | undefined | null): string => {
  if (value === undefined || value === null) return '0.00';
  
  const numValue = typeof value === 'string' ? parseFloat(value) : value;
  
  if (isNaN(numValue)) return '0.00';
  
  return numValue.toFixed(2);
};

/**
 * 格式化百分比，去除无效的0
 * @param value 数值（number或string）
 * @param decimals 保留小数位数，默认2位
 * @returns 格式化后的字符串，如 "1.5" 或 "1"
 */
export const formatPercent = (value: number | string, decimals: number = 2): string => {
  const numValue = typeof value === 'string' ? parseFloat(value) : value;
  
  if (isNaN(numValue)) return '0';
  
  // 先转换为指定小数位数
  const fixed = numValue.toFixed(decimals);
  
  // 去除尾部无效的0
  return parseFloat(fixed).toString();
};

/**
 * 格式化数字，添加千分位分隔符
 * @param value 数值
 * @returns 格式化后的字符串，如 "1,234.56"
 */
export const formatNumber = (value: number | string): string => {
  const numValue = typeof value === 'string' ? parseFloat(value) : value;
  
  if (isNaN(numValue)) return '0';
  
  return numValue.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  });
};

/**
 * 格式化日期时间
 * @param dateString ISO 8601 格式的日期时间字符串（如 "2026-01-07T06:28:13.840Z"）
 * @param format 格式类型：'datetime' 日期+时间，'date' 仅日期，'time' 仅时间
 * @returns 格式化后的字符串，如 "2026-01-07 14:28"
 */
export const formatDateTime = (
  dateString: string | undefined | null,
  format: 'datetime' | 'date' | 'time' = 'datetime'
): string => {
  if (!dateString) return '--';
  
  try {
    const date = new Date(dateString);
    
    // 检查日期是否有效
    if (isNaN(date.getTime())) return '--';
    
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    
    switch (format) {
      case 'date':
        return `${year}-${month}-${day}`;
      case 'time':
        return `${hours}:${minutes}`;
      case 'datetime':
      default:
        return `${year}-${month}-${day} ${hours}:${minutes}`;
    }
  } catch (error) {
    console.error('日期格式化错误:', error);
    return '--';
  }
};



