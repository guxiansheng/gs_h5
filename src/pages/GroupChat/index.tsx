import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, User, Image as ImageIcon, Send, X, VolumeX, Volume2 } from 'lucide-react';
import styles from './GroupChat.module.css';
import { 
  getGroupMessages, 
  sendGroupMessage, 
  getGroupInfo,
  kickGroupMember,
  setGroupMute,
  SendMessageRequest,
  uploadImage,
  GroupInfo
} from '@/services/chat';
import Toast from '@/components/Toast';
import KickMemberModal from '@/components/KickMemberModal';
import storage from '@/utils/storage';
import { UserInfo, StorageKeys } from '@/types';
import wsManager, { GroupMessage } from '@/services/websocket';

interface Message {
  id: string;
  type: 'text' | 'image';
  content: string;
  isSelf: boolean;
  time: string;
  username: string;
  avatar: string | null;
  timestamp: number; // for sorting
  senderId: string; // 发送者ID，用于踢人功能
}

// 格式化时间为月日时分
const formatMessageTime = (timestamp: number): string => {
  const date = new Date(timestamp);
  if (isNaN(date.getTime())) return '';
  
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  
  return `${month}-${day} ${hours}:${minutes}`;
};

// URL 正则表达式，匹配 http、https 开头的链接
const URL_REGEX = /(https?:\/\/[^\s]+)/g;

// 检测文本中是否包含链接
const containsUrl = (text: string): boolean => {
  return URL_REGEX.test(text);
};

// 渲染带链接的文本内容
const renderTextWithLinks = (text: string, onLinkClick: (url: string) => void): React.ReactNode => {
  const parts = text.split(URL_REGEX);
  
  return parts.map((part, index) => {
    // 检查是否为 URL
    if (part.match(/^https?:\/\//)) {
      return (
        <span
          key={index}
          className={styles.linkText}
          onClick={(e) => {
            e.stopPropagation();
            onLinkClick(part);
          }}
        >
          {part}
        </span>
      );
    }
    return <span key={index}>{part}</span>;
  });
};

const GroupChat: React.FC = () => {
  const navigate = useNavigate();
  const { groupId } = useParams<{ groupId: string }>();
  const [isScrolled, setIsScrolled] = useState(false);
  const [inputText, setInputText] = useState('');
  const chatListRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Image Modal State
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  // Upload Progress State
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState(false);
  
  // 发送中状态，防止重复点击
  const [isSending, setIsSending] = useState(false);
  
  // 首次加载标记，用于控制是否有滚动动画
  const isInitialLoadRef = useRef(true);

  const [messages, setMessages] = useState<Message[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string>('');
  const [groupName, setGroupName] = useState<string>('群聊');
  
  // 初始化加载状态，防止在加载历史消息期间操作导致消息丢失
  const [isInitializing, setIsInitializing] = useState(true);
  
  // 群组详情状态
  const [groupInfo, setGroupInfo] = useState<GroupInfo | null>(null);
  
  // 踢人弹窗状态
  const [kickModalOpen, setKickModalOpen] = useState(false);
  const [kickTarget, setKickTarget] = useState<{ userId: string; username: string } | null>(null);
  const [isKicking, setIsKicking] = useState(false);
  
  // 禁言切换状态
  const [isTogglingMute, setIsTogglingMute] = useState(false);

  // 获取当前用户信息
  useEffect(() => {
    const userInfo = storage.getItem<UserInfo>(StorageKeys.USER_INFO);
    if (userInfo) {
      setCurrentUserId(userInfo.id);
    }
  }, []);

  // 加载群组信息
  useEffect(() => {
    const loadGroupInfo = async () => {
      if (!groupId) return;
      
      try {
        const info = await getGroupInfo(groupId);
        setGroupInfo(info);
        setGroupName(info.name);
      } catch (error) {
        console.error('获取群组信息失败:', error);
      }
    };

    loadGroupInfo();
  }, [groupId]);

  // 初始化并设置 WebSocket 监听
  useEffect(() => {
    if (!groupId) {
      Toast.error('群组ID不存在');
      navigate(-1);
      return;
    }

    if (!currentUserId) {
      return;
    }

    // 初次加载消息
    const initMessages = async () => {
      setIsInitializing(true);
      try {
        await fetchMessages();
      } finally {
        setIsInitializing(false);
      }
    };
    initMessages();

    // 连接 WebSocket
    if (!wsManager.isConnected()) {
      wsManager.connect();
    }

    // 加入群聊房间
    wsManager.joinGroup(currentUserId, groupId);

    // 监听新消息
    const unsubscribe = wsManager.onGroupMessage((message: GroupMessage) => {
      // 只处理当前群组的消息
      if (message.groupId !== groupId) {
        return;
      }

      console.log('收到新群聊消息:', message);

      // 将 WebSocket 消息转换为本地消息格式并插入
      const newMessage: Message = {
        id: message.id,
        type: message.messageType,
        content: message.content,
        isSelf: message.senderId === currentUserId,
        time: formatMessageTime(message.sendTimestamp),
        username: message.senderNickname || 'Unknown',
        avatar: message.senderAvatar,
        timestamp: message.sendTimestamp,
        senderId: message.senderId,
      };

      // 插入新消息（去重）
      setMessages(prev => {
        const exists = prev.some(m => m.id === newMessage.id);
        if (exists) {
          return prev;
        }
        return [...prev, newMessage].sort((a, b) => a.timestamp - b.timestamp);
      });
    });

    return () => {
      // 离开群聊房间
      wsManager.leaveGroup(currentUserId, groupId);
      // 清理监听器
      unsubscribe();
    };
  }, [groupId, currentUserId, navigate]);

  const fetchMessages = async () => {
    if (!groupId) return;

    try {
      const list = await getGroupMessages(groupId);
      
      if (!Array.isArray(list) || list.length === 0) {
        setMessages([]);
        return;
      }

      const formattedList = list.map(msg => {
        const timestamp = typeof msg.sendTimestamp === 'number' 
          ? msg.sendTimestamp 
          : parseInt(msg.sendTimestamp as string);
        
        const dateObj = new Date(timestamp);
        const isValidDate = !isNaN(dateObj.getTime());
        const finalTimestamp = isValidDate ? dateObj.getTime() : 0;

        return {
          id: msg.id,
          type: msg.messageType,
          content: msg.content,
          isSelf: msg.senderId === currentUserId,
          time: formatMessageTime(finalTimestamp),
          username: msg.senderNickname || 'Unknown',
          avatar: msg.senderAvatar,
          timestamp: finalTimestamp,
          senderId: msg.senderId,
        };
      });

      // 首次加载时替换所有消息
      setMessages(formattedList.sort((a, b) => a.timestamp - b.timestamp));
    } catch (error) {
      console.error('获取群聊消息失败:', error);
      Toast.error('获取消息失败');
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      if (chatListRef.current) {
        setIsScrolled(chatListRef.current.scrollTop > 20);
      }
    };
    
    const chatList = chatListRef.current;
    if (chatList) {
      chatList.addEventListener('scroll', handleScroll);
    }
    
    return () => {
      if (chatList) {
        chatList.removeEventListener('scroll', handleScroll);
      }
    };
  }, []);

  // Auto scroll to bottom when messages change
  useEffect(() => {
    if (!chatListRef.current || messages.length === 0) return;
    
    const scrollToBottom = () => {
      if (chatListRef.current) {
        if (isInitialLoadRef.current) {
          // 首次加载直接设置位置，无滚动动画
          chatListRef.current.scrollTop = chatListRef.current.scrollHeight;
        } else {
          // 后续新消息平滑滚动
          chatListRef.current.scrollTo({
            top: chatListRef.current.scrollHeight,
            behavior: 'smooth'
          });
        }
      }
    };
    
    // 首次加载立即执行，后续延迟执行以确保 DOM 更新完成
    if (isInitialLoadRef.current) {
      scrollToBottom();
    } else {
      const timer = setTimeout(scrollToBottom, 50);
      return () => clearTimeout(timer);
    }
  }, [messages.length]);

  // 延迟关闭首次加载标记，确保初始化期间的多次更新都不触发动画
  useEffect(() => {
    const timer = setTimeout(() => {
      isInitialLoadRef.current = false;
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  // 判断是否可以发送消息（群主/管理员/协管员可以在禁言时发送）
  const canSendMessage = (): boolean => {
    if (!groupInfo) return true; // 未加载完成时允许
    if (!groupInfo.isMuted) return true; // 未禁言时允许
    // 禁言时只有 creator/admin/moderator 可以发送
    return ['creator', 'admin', 'moderator'].includes(groupInfo.myRole);
  };

  const handleSend = async (text: string = inputText) => {
    if (!text.trim() || !groupId || isSending || isInitializing) return;

    // 检查禁言状态
    if (!canSendMessage()) {
      Toast.error('群组禁言中，暂时无法发送消息');
      return;
    }

    setIsSending(true);
    try {
      const request: SendMessageRequest = {
        messageType: 'text',
        content: text
      };

      await sendGroupMessage(groupId, request);
      
      setInputText('');
      // WebSocket 会推送新消息，不需要手动刷新
    } catch (error) {
      console.error('发送消息失败:', error);
      Toast.error('发送失败，请重试');
    } finally {
      setIsSending(false);
    }
  };

  const handleImageClick = () => {
    // 初始化期间禁止点击
    if (isInitializing) return;
    
    // 检查禁言状态
    if (!canSendMessage()) {
      Toast.error('群组禁言中，暂时无法发送消息');
      return;
    }
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // 验证文件类型
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!validTypes.includes(file.type)) {
        Toast.error('仅支持 JPG、PNG、GIF、WEBP 格式的图片');
        return;
      }

      // 验证文件大小（最大5MB）
      const maxSize = 5 * 1024 * 1024;
      if (file.size > maxSize) {
        Toast.error('图片大小不能超过 5MB');
        return;
      }

      if (!groupId) {
        Toast.error('群组ID不存在');
        return;
      }

      try {
        setIsUploading(true);
        setUploadProgress(0);

        // 上传图片
        const result = await uploadImage(file, (progress) => {
          setUploadProgress(progress);
        });

        // 上传成功后发送消息
        await sendGroupMessage(groupId, {
          messageType: 'image',
          content: result.url
        });

        // WebSocket 会推送新消息，不需要手动刷新
        Toast.success('图片发送成功');
      } catch (error) {
        console.error('发送图片失败:', error);
        Toast.error('图片上传失败');
      } finally {
        setIsUploading(false);
        setUploadProgress(0);
      }
    }
    if (event.target.value) event.target.value = '';
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  // 点击头像处理
  const handleAvatarClick = (msg: Message) => {
    // 如果不是群主，不处理
    if (groupInfo?.myRole !== 'creator') return;
    
    // 如果点击的是自己的头像，不处理
    if (msg.senderId === currentUserId) return;
    
    // 打开踢人确认弹窗
    setKickTarget({
      userId: msg.senderId,
      username: msg.username
    });
    setKickModalOpen(true);
  };

  // 确认踢出成员
  const handleKickConfirm = async () => {
    if (!kickTarget || !groupId) return;

    setIsKicking(true);
    try {
      await kickGroupMember(groupId, { targetUserId: kickTarget.userId });
      Toast.success(`已将 ${kickTarget.username} 移出群组`);
      setKickModalOpen(false);
      setKickTarget(null);
      
      // 刷新消息列表（可选：移除被踢用户的消息或保留）
      // 这里选择保留消息，只关闭弹窗
    } catch (error) {
      console.error('踢出成员失败:', error);
      // 错误提示已由 request 拦截器处理，这里不再重复显示
    } finally {
      setIsKicking(false);
    }
  };

  // 关闭踢人弹窗
  const handleKickModalClose = () => {
    if (isKicking) return; // 处理中不允许关闭
    setKickModalOpen(false);
    setKickTarget(null);
  };

  // 切换禁言状态
  const handleToggleMute = async () => {
    if (!groupId || !groupInfo || isTogglingMute) return;
    
    // 只有群主可以操作
    if (groupInfo.myRole !== 'creator') {
      Toast.error('只有群主可以设置禁言');
      return;
    }

    const newMuteStatus = !groupInfo.isMuted;
    setIsTogglingMute(true);
    
    try {
      await setGroupMute(groupId, { isMuted: newMuteStatus });
      
      // 更新本地状态
      setGroupInfo(prev => prev ? { ...prev, isMuted: newMuteStatus } : null);
      
      Toast.success(newMuteStatus ? '已开启全员禁言' : '已关闭全员禁言');
    } catch (error) {
      console.error('设置禁言失败:', error);
      // 错误提示已由 request 拦截器处理，这里不再重复显示
    } finally {
      setIsTogglingMute(false);
    }
  };

  // 处理链接点击，复制到剪贴板
  const handleLinkClick = async (url: string) => {
    try {
      // 使用 Clipboard API 复制链接
      await navigator.clipboard.writeText(url);
      Toast.success('复制链接成功');
    } catch (error) {
      console.error('复制链接失败:', error);
      // 降级方案：使用 document.execCommand
      try {
        const textArea = document.createElement('textarea');
        textArea.value = url;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        const successful = document.execCommand('copy');
        document.body.removeChild(textArea);
        
        if (successful) {
          Toast.success('复制链接成功');
        } else {
          Toast.error('复制失败，请手动复制');
        }
      } catch (fallbackError) {
        console.error('降级复制方案也失败:', fallbackError);
        Toast.error('复制失败，请手动复制');
      }
    }
  };

  return (
    <div className={styles.container}>
      {/* Header */}
      <header className={`${styles.header} ${isScrolled ? styles.scrolled : ''}`}>
        <button onClick={() => navigate(-1)} className={styles.backButton}>
          <ArrowLeft size={24} />
        </button>
        <div className={styles.title} title={groupName}>{groupName}</div>
        
        {/* 群主禁言按钮 */}
        {groupInfo?.myRole === 'creator' && (
          <button 
            className={`${styles.muteButton} ${groupInfo.isMuted ? styles.muted : ''} ${isTogglingMute ? styles.loading : ''}`}
            onClick={handleToggleMute}
            disabled={isTogglingMute}
          >
            {groupInfo.isMuted ? (
              <>
                <VolumeX size={14} />
                <span>已禁言</span>
              </>
            ) : (
              <>
                <Volume2 size={14} />
                <span>禁言</span>
              </>
            )}
          </button>
        )}
      </header>

      {/* Chat List */}
      <div className={styles.chatList} ref={chatListRef}>
        {messages.length === 0 ? (
          <div className={styles.emptyContainer}>
            <p className={styles.emptyText}>暂无消息</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div 
              key={msg.id} 
              className={`${styles.messageItem} ${msg.isSelf ? styles.messageRight : styles.messageLeft}`}
            >
              <div 
                className={`${styles.avatar} ${groupInfo?.myRole === 'creator' && !msg.isSelf ? styles.avatarClickable : ''}`}
                onClick={() => handleAvatarClick(msg)}
              >
                {msg.avatar ? (
                  <img src={msg.avatar} alt={msg.username} className={styles.avatarImage} />
                ) : (
                  <User size={20} color="var(--text-secondary)" />
                )}
              </div>
              <div className={styles.messageContent}>
                {!msg.isSelf && (
                  <span className={styles.username}>{msg.username}</span>
                )}
                <div className={styles.bubble}>
                  {msg.type === 'text' ? (
                    containsUrl(msg.content) ? (
                      renderTextWithLinks(msg.content, handleLinkClick)
                    ) : (
                      msg.content
                    )
                  ) : (
                    <img 
                      src={msg.content} 
                      alt="chat image" 
                      className={styles.messageImage} 
                      onClick={() => setSelectedImage(msg.content)}
                    />
                  )}
                </div>
                <span className={styles.time}>{msg.time}</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Input Area */}
      <div className={styles.inputArea}>
        {/* 禁言提示 */}
        {groupInfo?.isMuted && !canSendMessage() && (
          <div className={styles.mutedTip}>群组禁言中</div>
        )}
        <div 
          className={`${styles.uploadBtn} ${isUploading ? styles.uploading : ''} ${!canSendMessage() ? styles.mutedBtn : ''} ${isInitializing ? styles.disabled : ''}`} 
          onClick={(isUploading || isInitializing) ? undefined : handleImageClick}
        >
          {isUploading ? (
            <div className={styles.uploadProgress}>
              <svg className={styles.progressCircle} viewBox="0 0 36 36">
                <path
                  className={styles.progressCircleBg}
                  d="M18 2.0845
                    a 15.9155 15.9155 0 0 1 0 31.831
                    a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className={styles.progressCircleFill}
                  strokeDasharray={`${uploadProgress}, 100`}
                  d="M18 2.0845
                    a 15.9155 15.9155 0 0 1 0 31.831
                    a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <span className={styles.progressText}>{uploadProgress}%</span>
            </div>
          ) : (
            <ImageIcon size={24} />
          )}
        </div>
        <input 
          type="file" 
          ref={fileInputRef} 
          style={{ display: 'none' }} 
          accept="image/*"
          onChange={handleFileChange}
          disabled={isUploading || !canSendMessage() || isInitializing}
        />
        
        <div className={`${styles.inputWrapper} ${!canSendMessage() ? styles.mutedInput : ''}`}>
          <input 
            type="text" 
            className={styles.input} 
            placeholder={isInitializing ? "加载中..." : (canSendMessage() ? "发送消息..." : "群组禁言中...")}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={isUploading || isSending || !canSendMessage() || isInitializing}
          />
        </div>
        <div 
          className={`${styles.sendBtn} ${(!inputText.trim() || isUploading || isSending || !canSendMessage() || isInitializing) ? styles.disabled : ''} ${!canSendMessage() ? styles.mutedSendBtn : ''}`}
          onClick={() => {
            if (isInitializing) return;
            if (!canSendMessage()) {
              Toast.error('群组禁言中，暂时无法发送消息');
              return;
            }
            if (!isUploading && !isSending) {
              handleSend();
            }
          }}
        >
          <Send size={18} />
        </div>
      </div>

      {/* Fullscreen Image Modal */}
      {selectedImage && (
        <div className={styles.imageModal} onClick={() => setSelectedImage(null)}>
          <div className={styles.closeBtn} onClick={() => setSelectedImage(null)}>
            <X size={24} color="#fff" />
          </div>
          <img src={selectedImage} alt="Fullscreen view" className={styles.fullscreenImage} />
        </div>
      )}

      {/* 踢出成员确认弹窗 */}
      <KickMemberModal
        isOpen={kickModalOpen}
        memberName={kickTarget?.username || ''}
        onClose={handleKickModalClose}
        onConfirm={handleKickConfirm}
        isLoading={isKicking}
      />
    </div>
  );
};

export default GroupChat;
