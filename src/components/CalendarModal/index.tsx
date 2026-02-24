import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import styles from './CalendarModal.module.css';

interface CalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (dateStr: string) => void;
  title?: string;
  initialDate?: string; // Format: YYYY-MM-DD
}

const CalendarModal: React.FC<CalendarModalProps> = ({
  isOpen,
  onClose,
  onSelect,
  title = '选择日期',
  initialDate
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState(initialDate || '');

  // Initialize currentDate based on initialDate when opened
  useEffect(() => {
    if (isOpen) {
      if (initialDate) {
        // Handle timezone issues by treating date string as local YYYY-MM-DD
        const [y, m, d] = initialDate.split('-').map(Number);
        setCurrentDate(new Date(y, m - 1, d)); // Month is 0-indexed
        setSelectedDateStr(initialDate);
      } else {
        setCurrentDate(new Date());
        setSelectedDateStr('');
      }
    }
  }, [isOpen, initialDate]);

  if (!isOpen) return null;

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const handleSelectDay = (day: number) => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth() + 1;
    
    // Future date check
    const selectedDate = new Date(year, month - 1, day);
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Normalize today to start of day
    
    if (selectedDate > today) {
      return; // Disable future dates
    }

    const formattedDate = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
    onSelect(formattedDate);
    onClose();
  };

  const handleClear = () => {
    onSelect('');
    onClose();
  };

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  
  // Week days header
  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

  // Today for highlighting
  const today = new Date();
  const isToday = (d: number) => {
    return today.getDate() === d && today.getMonth() === month && today.getFullYear() === year;
  };
  
  // Check if date is in the future
  const isFuture = (d: number) => {
    const checkDate = new Date(year, month, d);
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return checkDate > now;
  };

  const isSelected = (d: number) => {
    if (!selectedDateStr) return false;
    const [sy, sm, sd] = selectedDateStr.split('-').map(Number);
    return sy === year && sm === month + 1 && sd === d;
  };

  // Generate grid cells
  const renderDays = () => {
    const cells = [];
    
    // Empty cells for days before the first day of month
    for (let i = 0; i < firstDay; i++) {
      cells.push(<div key={`empty-${i}`} className={`${styles.dayCell} ${styles.empty}`} />);
    }
    
    // Day cells
    for (let d = 1; d <= daysInMonth; d++) {
      const future = isFuture(d);
      cells.push(
        <div 
          key={d} 
          className={`
            ${styles.dayCell} 
            ${isToday(d) ? styles.today : ''} 
            ${isSelected(d) ? styles.selected : ''}
            ${future ? styles.disabled : ''}
          `}
          onClick={() => !future && handleSelectDay(d)}
          style={future ? { opacity: 0.3, cursor: 'not-allowed' } : {}}
        >
          {d}
        </div>
      );
    }
    
    return cells;
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.header}>
          <h3 className={styles.title}>{title}</h3>
          <button className={styles.closeBtn} onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className={styles.content}>
          <div className={styles.calendarHeader}>
            <button className={styles.navBtn} onClick={handlePrevMonth}>
              <ChevronLeft size={20} />
            </button>
            <span className={styles.currentMonth}>
              {year}年{month + 1}月
            </span>
            <button className={styles.navBtn} onClick={handleNextMonth}>
              <ChevronRight size={20} />
            </button>
          </div>

          <div className={styles.weekDays}>
            {weekDays.map(day => (
              <div key={day} className={styles.weekDay}>{day}</div>
            ))}
          </div>

          <div className={styles.daysGrid}>
            {renderDays()}
          </div>
        </div>
        
        <div className={styles.footer}>
          <button className={styles.clearBtn} onClick={handleClear}>
            清空已选
          </button>
        </div>
      </div>
    </div>
  );
};

export default CalendarModal;

