import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Bell, ChevronDown, ChevronUp } from 'lucide-react';
import styles from './AnnouncementList.module.css';
import { getAnnouncementList } from '@/services/announcement';
import { Announcement } from '@/types';
import showToast from '@/components/Toast';

const AnnouncementList: React.FC = () => {
  const navigate = useNavigate();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [isScrolled, setIsScrolled] = useState(() => window.scrollY > 20);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const fetchAnnouncements = async () => {
    setIsLoading(true);
    try {
      const data = await getAnnouncementList();
      setAnnouncements(data.list);
    } catch (error) {
      console.error('获取公告列表失败:', error);
      showToast.error('获取公告列表失败');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  return (
    <div className={styles.container}>
      {/* Header - 完全参考 VideoList 设计 */}
      <header className={`${styles.header} ${isScrolled ? styles.scrolled : ''}`}>
        <button onClick={() => navigate(-1)} className={styles.backButton}>
          <ArrowLeft size={24} />
        </button>
        <div className={styles.title}>系统公告</div>
        <div style={{ width: '40px' }} /> 
      </header>

      {/* Announcement List */}
      <div className={styles.list}>
        {announcements.map((announcement) => {
          const isExpanded = expandedIds.has(announcement.id);
          const shouldShowExpandButton = announcement.content.length > 100;

          return (
            <div 
              key={announcement.id} 
              className={styles.item}
            >
              <div className={styles.itemHeader}>
                <h3 className={styles.itemTitle}>{announcement.title}</h3>
                <span className={styles.itemDate}>
                  {formatDate(announcement.createdAt)}
                </span>
              </div>
              <div 
                className={`${styles.itemContent} ${isExpanded ? styles.itemExpanded : ''}`}
              >
                {announcement.content}
              </div>
              {shouldShowExpandButton && (
                <button 
                  className={styles.expandButton}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleExpand(announcement.id);
                  }}
                >
                  {isExpanded ? (
                    <>
                      收起 <ChevronUp size={14} />
                    </>
                  ) : (
                    <>
                      展开 <ChevronDown size={14} />
                    </>
                  )}
                </button>
              )}
            </div>
          );
        })}
        
        {/* Loading State */}
        {isLoading && (
          <div style={{ textAlign: 'center', color: 'var(--text-secondary)', marginTop: 40 }}>
            加载中...
          </div>
        )}

        {/* Empty State */}
        {!isLoading && announcements.length === 0 && (
          <div className={styles.empty}>
            <Bell size={48} className={styles.emptyIcon} color="var(--text-tertiary)" />
            <p className={styles.emptyText}>暂无公告</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AnnouncementList;
