import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Play } from 'lucide-react';
import styles from './VideoList.module.css';
import { getVideos, getVideoDetail } from '@/services/college';
import { Video as VideoType, VideoCategory } from '@/types';
import VideoPlayer from '@/components/VideoPlayer';

interface VideoCourse {
  id: string;
  title: string;
  desc: string;
  coverColor: string;
  views: string;
  duration: string;
}

// 格式化播放次数
const formatPlayCount = (count: number): string => {
  if (count >= 10000) {
    return `${(count / 10000).toFixed(1)}w`;
  }
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}k`;
  }
  return count.toString();
};

// 格式化时长（秒转为 mm:ss 格式）
const formatDuration = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

// 将API视频转换为本地格式
const convertVideoToLocal = (video: VideoType, defaultColor: string): VideoCourse => {
  return {
    id: video.id,
    title: video.title,
    desc: video.description,
    coverColor: video.coverUrl || defaultColor, // 优先使用API的coverUrl，否则使用默认颜色
    views: formatPlayCount(video.playCount),
    duration: formatDuration(video.duration),
  };
};

const CATEGORY_TITLES: Record<string, string> = {
  recommended: '视频推荐',
  market_outlook: '市场展望',
  trading_tutorial: '广场教学',
};

const CATEGORY_COLORS: Record<string, string[]> = {
  recommended: ['#2B90F5', '#F472B6', '#2DD4BF', '#FB923C', '#60A5FA', '#A78BFA'],
  market_outlook: ['#60A5FA', '#A78BFA', '#818CF8', '#C084FC', '#2B90F5', '#F472B6'],
  trading_tutorial: ['#FBBF24', '#34D399', '#A3E635', '#F87171', '#2DD4BF', '#FB923C'],
};

const VideoList: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const category = (searchParams.get('category') || 'recommended') as VideoCategory;
  const [isScrolled, setIsScrolled] = useState(() => window.scrollY > 20);
  const [videos, setVideos] = useState<VideoCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [playingVideo, setPlayingVideo] = useState<VideoType | null>(null);

  // 加载视频数据
  const loadVideos = async (pageNum: number, isLoadMore = false) => {
    try {
      if (!isLoadMore) {
        setLoading(true);
      }

      const response = await getVideos({
        page: pageNum,
        pageSize: 20,
        category,
      });

      if (response && response.list) {
        const colorPalette = CATEGORY_COLORS[category] || ['#2B90F5', '#F472B6', '#2DD4BF'];
        const newVideos = response.list.map((video, index) =>
          convertVideoToLocal(video, colorPalette[index % colorPalette.length])
        );

        if (isLoadMore) {
          setVideos(prev => [...prev, ...newVideos]);
        } else {
          setVideos(newVideos);
        }

        setHasMore(pageNum < response.totalPages);
      }
    } catch (error) {
      // 错误已在 request 拦截器中处理并显示
      console.error('加载视频失败:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
    setVideos([]);
    setHasMore(true);
    loadVideos(1, false);
  }, [category]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);

      // 滚动到底部时加载更多
      if (
        !loading &&
        hasMore &&
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 100
      ) {
        const nextPage = page + 1;
        setPage(nextPage);
        loadVideos(nextPage, true);
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [loading, hasMore, page]);

  const title = CATEGORY_TITLES[category] || '视频列表';

  // 点击视频卡片，加载视频详情并播放
  const handleVideoClick = async (videoId: string) => {
    try {
      const videoDetail = await getVideoDetail(videoId);
      setPlayingVideo(videoDetail);
    } catch (error) {
      // 错误已在 request 拦截器中处理并显示
      console.error('获取视频详情失败:', error);
    }
  };

  // 关闭视频播放器
  const handleClosePlayer = () => {
    setPlayingVideo(null);
  };

  return (
    <div className={styles.container}>
      <header className={`${styles.header} ${isScrolled ? styles.scrolled : ''}`}>
        <button onClick={() => navigate(-1)} className={styles.backButton}>
          <ArrowLeft size={24} />
        </button>
        <div className={styles.title}>
          {title}
        </div>
        <div style={{ width: '40px' }} /> 
      </header>

      <div className={styles.videoList}>
        {videos.map(video => (
          <div key={video.id} className={styles.videoCard} onClick={() => handleVideoClick(video.id)}>
            <div 
              className={styles.videoCover} 
              style={{ 
                background: video.coverColor.startsWith('#') 
                  ? video.coverColor 
                  : `url(${video.coverColor})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center'
              }}
            >
               <Play size={24} className={styles.playIcon} fill="rgba(255,255,255,0.8)" />
               <span className={styles.duration}>{video.duration}</span>
            </div>
            <div className={styles.videoInfo}>
              <h4 className={styles.videoTitle}>{video.title}</h4>
              <p className={styles.videoDesc}>{video.desc}</p>
              <div className={styles.videoMeta}>
                 <span>{video.views} 次播放</span>
              </div>
            </div>
          </div>
        ))}
        
        {loading && videos.length === 0 && (
          <div style={{ textAlign: 'center', color: 'var(--text-secondary)', marginTop: 40 }}>
            加载中...
          </div>
        )}

        {!loading && videos.length === 0 && (
          <div style={{ textAlign: 'center', color: 'var(--text-secondary)', marginTop: 40 }}>
            暂无视频
          </div>
        )}

        {loading && videos.length > 0 && (
          <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '20px 0' }}>
            加载更多...
          </div>
        )}

        {!loading && !hasMore && videos.length > 0 && (
          <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '20px 0' }}>
            没有更多了
          </div>
        )}
      </div>

      {/* 视频播放器 */}
      {playingVideo && (
        <VideoPlayer
          videoId={playingVideo.id}
          videoUrl={playingVideo.videoUrl}
          title={playingVideo.title}
          onClose={handleClosePlayer}
        />
      )}
    </div>
  );
};

export default VideoList;

