import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Play, 
  Clock, 
  Users,
  Video,
  BarChart,
  GraduationCap,
  ChevronRight,
  BrainCircuit,
  MessageCircle
} from 'lucide-react';
import styles from './Academy.module.css';
import { getVideos, getLatestBroadcast, getVideoDetail } from '@/services/college';
import { Video as VideoType, Broadcast, BroadcastStatus } from '@/types';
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

// 格式化直播时间
const formatLiveTime = (isoString: string): string => {
  const date = new Date(isoString);
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const hour = date.getHours().toString().padStart(2, '0');
  const minute = date.getMinutes().toString().padStart(2, '0');
  return `${year}-${month}-${day} ${hour}:${minute}`;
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

const Academy: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [broadcast, setBroadcast] = useState<Broadcast | null>(null);
  const [recommendVideos, setRecommendVideos] = useState<VideoCourse[]>([]);
  const [marketVideos, setMarketVideos] = useState<VideoCourse[]>([]);
  const [tutorialVideos, setTutorialVideos] = useState<VideoCourse[]>([]);
  const [playingVideo, setPlayingVideo] = useState<VideoType | null>(null);

  // 加载数据
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);

        // 并行加载所有数据
        const [broadcastData, recommendData, marketData, tutorialData] = await Promise.all([
          getLatestBroadcast().catch(() => null),
          getVideos({ page: 1, pageSize: 2, category: 'recommended' }).catch(() => null),
          getVideos({ page: 1, pageSize: 2, category: 'market_outlook' }).catch(() => null),
          getVideos({ page: 1, pageSize: 2, category: 'trading_tutorial' }).catch(() => null),
        ]);

        // 设置直播数据
        if (broadcastData) {
          setBroadcast(broadcastData);
        }

        // 设置推荐视频（每个颜色不同）
        const colorPalette1 = ['#2B90F5', '#F472B6', '#2DD4BF', '#FB923C'];
        if (recommendData && recommendData.list.length > 0) {
          setRecommendVideos(
            recommendData.list.map((video, index) =>
              convertVideoToLocal(video, colorPalette1[index % colorPalette1.length])
            )
          );
        }

        // 设置市场展望视频
        const colorPalette2 = ['#60A5FA', '#A78BFA', '#818CF8', '#C084FC'];
        if (marketData && marketData.list.length > 0) {
          setMarketVideos(
            marketData.list.map((video, index) =>
              convertVideoToLocal(video, colorPalette2[index % colorPalette2.length])
            )
          );
        }

        // 设置广场教学视频
        const colorPalette3 = ['#FBBF24', '#34D399', '#A3E635', '#F87171'];
        if (tutorialData && tutorialData.list.length > 0) {
          setTutorialVideos(
            tutorialData.list.map((video, index) =>
              convertVideoToLocal(video, colorPalette3[index % colorPalette3.length])
            )
          );
        }
      } catch (error) {
        // 错误已在 request 拦截器中处理并显示
        console.error('加载学院数据失败:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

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

  // Live Button Component
  const LiveButton = ({ status }: { status: BroadcastStatus }) => {
    if (status === 'in_progress') {
      return (
        <button className={`${styles.liveBtn} ${styles.isLive}`}>
          <span className={styles.liveIndicator}>
            <span className={styles.dot}></span>
            <span className={styles.dot}></span>
            <span className={styles.dot}></span>
          </span>
          LIVE NOW
        </button>
      );
    }
    return null;
  };

  // 如果正在加载，显示加载状态
  if (loading) {
    return (
      <div className={styles.academy}>
        <div className={styles.header}>
          <div className={styles.headerIconBox}>
            <BrainCircuit size={24} strokeWidth={1.5} className={styles.headerIcon} />
          </div>
          <div className={styles.headerText}>
            <h1 className={styles.title}>智慧学院</h1>
            <p className={styles.subtitle}>AI INTELLIGENCE</p>
          </div>
        </div>
        <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-secondary)' }}>
          加载中...
        </div>
      </div>
    );
  }

  return (
    <div className={styles.academy}>
      {/* AI Tech Header - Compact */}
      <div className={styles.header}>
        <div className={styles.headerIconBox}>
          <BrainCircuit size={24} strokeWidth={1.5} className={styles.headerIcon} />
        </div>
        <div className={styles.headerText}>
          <h1 className={styles.title}>智慧学院</h1>
          <p className={styles.subtitle}>AI INTELLIGENCE</p>
        </div>
      </div>

      {/* Live Entrance - 仅当有直播时显示 */}
      {broadcast && (
        <div className={styles.liveSection}>
          <div className={styles.sectionHeader}>
             <h2 className={styles.sectionTitle}>
               <span className={styles.titleDecor}></span>
               直播课堂
             </h2>
          </div>
          
          <div 
            className={styles.liveCard} 
            style={{ 
              backgroundImage: broadcast.coverUrl 
                ? `url(${broadcast.coverUrl})` 
                : 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
          >
            <div className={styles.liveOverlay}>
              <div className={styles.liveTagBadge}>
                {broadcast.status === 'in_progress' ? '正在直播' : '直播预告'}
              </div>
              
              <div className={styles.liveContent}>
                <h3 className={styles.liveTitle}>{broadcast.title}</h3>
                
                <div className={styles.liveMeta}>
                  {broadcast.status === 'in_progress' ? (
                     <span className={styles.metaItem}>
                       <Users size={14} /> {broadcast.viewerCount} 人观看
                     </span>
                  ) : (
                     <span className={styles.metaItem}>
                       <Clock size={14} /> {formatLiveTime(broadcast.liveTime)}
                     </span>
                  )}
                </div>

                <div className={styles.liveActions}>
                  <LiveButton status={broadcast.status} />
                  {broadcast.status === 'in_progress' && (
                    <button className={styles.playBtn}>
                      <Play size={20} fill="currentColor" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Community Entrance */}
      <div className={styles.section} style={{ marginBottom: '24px' }}>
        <div className={styles.communityCard}>
          <div className={styles.communityLeft}>
            <div className={styles.communityIconBox}>
              <MessageCircle size={24} />
            </div>
            <div className={styles.communityText}>
              <h3 className={styles.communityTitle}>学院在线讨论</h3>
              <p className={styles.communityDesc}>加入社群，与导师学员实时交流</p>
            </div>
          </div>
          <button className={styles.joinBtn} onClick={() => navigate('/chat')}>进入群聊</button>
        </div>
      </div>

      {/* Video Sections */}
      {recommendVideos.length > 0 && (
        <div className={styles.videoSection}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>
              <Video size={18} className={styles.sectionIcon} />
              视频推荐
            </h2>
            <span 
              className={styles.moreLink} 
              onClick={() => navigate('/videos?category=recommended')}
            >
              更多 <ChevronRight size={14} />
            </span>
          </div>
          <div className={styles.videoList}>
            {recommendVideos.map(video => (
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
          </div>
        </div>
      )}

      {marketVideos.length > 0 && (
        <div className={styles.videoSection}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>
              <BarChart size={18} className={styles.sectionIcon} />
              市场展望
            </h2>
            <span 
              className={styles.moreLink}
              onClick={() => navigate('/videos?category=market_outlook')}
            >
              更多 <ChevronRight size={14} />
            </span>
          </div>
          <div className={styles.videoList}>
            {marketVideos.map(video => (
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
          </div>
        </div>
      )}

      {tutorialVideos.length > 0 && (
        <div className={styles.videoSection}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>
              <GraduationCap size={18} className={styles.sectionIcon} />
              广场教学
            </h2>
            <span 
              className={styles.moreLink}
              onClick={() => navigate('/videos?category=trading_tutorial')}
            >
              更多 <ChevronRight size={14} />
            </span>
          </div>
          <div className={styles.videoList}>
            {tutorialVideos.map(video => (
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
          </div>
        </div>
      )}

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

export default Academy;
