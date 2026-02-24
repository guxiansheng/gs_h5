import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Play, Pause, Maximize, Minimize, Volume2, VolumeX, SkipForward, SkipBack } from 'lucide-react';
import styles from './VideoPlayer.module.css';

interface VideoPlayerProps {
  videoId: string;
  videoUrl: string;
  title: string;
  onClose: () => void;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ videoUrl, title, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [volume, setVolume] = useState(1);
  const [buffered, setBuffered] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showPlaybackRateMenu, setShowPlaybackRateMenu] = useState(false);
  const hideControlsTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTapTime = useRef<number>(0);

  // 自动播放
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play().catch(error => {
        console.error('自动播放失败:', error);
      });
    }

    // 进入全屏
    if (containerRef.current) {
      if (containerRef.current.requestFullscreen) {
        containerRef.current.requestFullscreen().catch(error => {
          console.error('全屏失败:', error);
        });
      }
    }

    // 监听全屏变化
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
      if (!document.fullscreenElement) {
        onClose();
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(error => {
          console.error('退出全屏失败:', error);
        });
      }
    };
  }, [onClose]);

  // 自动隐藏控制条
  useEffect(() => {
    if (showControls && isPlaying) {
      hideControlsTimer.current = setTimeout(() => {
        setShowControls(false);
      }, 3000);
    }

    return () => {
      if (hideControlsTimer.current) {
        clearTimeout(hideControlsTimer.current);
      }
    };
  }, [showControls, isPlaying]);

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
    }
  };

  const handleMuteToggle = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
      
      // 更新缓冲进度
      if (videoRef.current.buffered.length > 0) {
        const bufferedEnd = videoRef.current.buffered.end(videoRef.current.buffered.length - 1);
        setBuffered((bufferedEnd / videoRef.current.duration) * 100);
      }
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
      setVolume(videoRef.current.volume);
    }
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (videoRef.current) {
      const rect = e.currentTarget.getBoundingClientRect();
      const percent = (e.clientX - rect.left) / rect.width;
      videoRef.current.currentTime = percent * duration;
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.volume = newVolume;
      setVolume(newVolume);
      setIsMuted(newVolume === 0);
    }
  };

  const handleSkipForward = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = Math.min(videoRef.current.currentTime + 10, duration);
    }
  };

  const handleSkipBackward = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = Math.max(videoRef.current.currentTime - 10, 0);
    }
  };

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement && containerRef.current) {
      containerRef.current.requestFullscreen().catch(error => {
        console.error('进入全屏失败:', error);
      });
    } else if (document.fullscreenElement) {
      document.exitFullscreen().catch(error => {
        console.error('退出全屏失败:', error);
      });
    }
  };

  const handlePlaybackRateChange = (rate: number) => {
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
      setPlaybackRate(rate);
      setShowPlaybackRateMenu(false);
    }
  };

  const playbackRates = [0.5, 0.75, 1, 1.25, 1.5, 2];

  const handleContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // 排除点击控制条本身
    if ((e.target as HTMLElement).closest(`.${styles.controls}`)) {
      return;
    }

    // 双击检测
    const now = Date.now();
    const timeSinceLastTap = now - lastTapTime.current;
    
    if (timeSinceLastTap < 300 && timeSinceLastTap > 0) {
      // 双击
      handlePlayPause();
      lastTapTime.current = 0;
    } else {
      // 单击
      setShowControls(true);
      lastTapTime.current = now;
    }
  };

  const handleClose = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(error => {
        console.error('退出全屏失败:', error);
      });
    }
    onClose();
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return createPortal(
    <div 
      ref={containerRef}
      className={styles.container} 
      onClick={handleContainerClick}
    >
      <video
        ref={videoRef}
        className={styles.video}
        src={videoUrl}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        playsInline
        preload="metadata"
      />

      {/* 控制条 */}
      <div className={`${styles.controls} ${showControls ? styles.visible : ''}`}>
        {/* 顶部栏 */}
        <div className={styles.topBar}>
          <h3 className={styles.title}>{title}</h3>
          <button className={styles.closeBtn} onClick={handleClose} aria-label="关闭">
            <X size={24} />
          </button>
        </div>

        {/* 底部控制条 */}
        <div className={styles.bottomBar}>
          {/* 进度条 */}
          <div className={styles.progressWrapper} onClick={handleProgressClick}>
            <div className={styles.progressBar}>
              {/* 缓冲进度 */}
              <div 
                className={styles.progressBuffered}
                style={{ width: `${buffered}%` }}
              />
              {/* 播放进度 */}
              <div 
                className={styles.progressFilled}
                style={{ width: `${(currentTime / duration) * 100}%` }}
              >
                <div className={styles.progressThumb} />
              </div>
            </div>
          </div>

          {/* 控制按钮 */}
          <div className={styles.controlsBar}>
            <div className={styles.leftControls}>
              <button className={styles.controlBtn} onClick={handlePlayPause} aria-label={isPlaying ? '暂停' : '播放'}>
                {isPlaying ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}
              </button>
              <button className={styles.controlBtn} onClick={handleSkipBackward} aria-label="后退10秒">
                <SkipBack size={20} />
              </button>
              <button className={styles.controlBtn} onClick={handleSkipForward} aria-label="前进10秒">
                <SkipForward size={20} />
              </button>
              <span className={styles.timeDisplay}>
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            <div className={styles.rightControls}>
              {/* 音量控制 */}
              <div className={styles.volumeControl}>
                <button className={styles.controlBtn} onClick={handleMuteToggle} aria-label={isMuted ? '取消静音' : '静音'}>
                  {isMuted || volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={volume}
                  onChange={handleVolumeChange}
                  className={styles.volumeSlider}
                  aria-label="音量"
                />
              </div>
              
              {/* 播放速率 */}
              <div className={styles.playbackRateWrapper}>
                <button 
                  className={`${styles.controlBtn} ${styles.rateBtn}`} 
                  onClick={() => setShowPlaybackRateMenu(!showPlaybackRateMenu)}
                  aria-label="播放速率"
                >
                  {playbackRate}x
                </button>
                {showPlaybackRateMenu && (
                  <div className={styles.playbackRateMenu}>
                    {playbackRates.map(rate => (
                      <button
                        key={rate}
                        className={`${styles.rateOption} ${rate === playbackRate ? styles.active : ''}`}
                        onClick={() => handlePlaybackRateChange(rate)}
                      >
                        {rate}x
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button className={styles.controlBtn} onClick={handleToggleFullscreen} aria-label={isFullscreen ? '退出全屏' : '全屏'}>
                {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 中央播放按钮（仅在暂停时显示） */}
      {!isPlaying && (
        <button className={styles.centerPlayBtn} onClick={handlePlayPause}>
          <Play size={48} fill="currentColor" />
        </button>
      )}
    </div>,
    document.body
  );
};

export default VideoPlayer;

