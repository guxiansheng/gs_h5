import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Image as ImageIcon, Send, X } from 'lucide-react';
import styles from './FinanceService.module.css';
import { 
  initFinanceServiceChat, 
  getFinanceServiceMessages, 
  readFinanceServiceMessages, 
  sendFinanceServiceMessage, 
  getFaqList, 
  clickFinanceFaq,
  FaqItem,
  uploadImage
} from '@/services/chat';
import Toast from '@/components/Toast';
import storage from '@/utils/storage';
import { UserInfo, StorageKeys } from '@/types';
import wsManager, { ServiceMessage } from '@/services/websocket';

interface Message {
  id: string;
  type: 'text' | 'image';
  content: string;
  isSelf: boolean;
  time: string;
  username: string;
  showQuestions?: boolean;
  timestamp: number; // for sorting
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

const FinanceService: React.FC = () => {
  const navigate = useNavigate();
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

  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [serverMessages, setServerMessages] = useState<Message[]>([]);
  const [welcomeMessage, setWelcomeMessage] = useState<Message | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string>('');
  const currentSessionIdRef = useRef<string>('');
  
  // 初始化加载状态，防止在加载历史消息期间操作导致消息丢失
  const [isInitializing, setIsInitializing] = useState(true);

  // 获取当前用户信息
  useEffect(() => {
    const userInfo = storage.getItem<UserInfo>(StorageKeys.USER_INFO);
    if (userInfo) {
      setCurrentUserId(userInfo.id);
    }
  }, []);

  // 初始化并设置 WebSocket 监听
  useEffect(() => {
    const init = async () => {
      setIsInitializing(true);
      try {
        const sessionData = await initFinanceServiceChat();
        currentSessionIdRef.current = sessionData.sessionId;
        await fetchFaqs();
        await fetchMessages();
        await readFinanceServiceMessages();
      } catch (error) {
        console.error('Chat init failed:', error);
      } finally {
        setIsInitializing(false);
      }
    };
    init();

    if (!currentUserId) {
      return;
    }

    // 连接 WebSocket
    if (!wsManager.isConnected()) {
      wsManager.connect();
    }

    // 加入客服会话房间
    wsManager.joinService(currentUserId);

    // 监听新客服消息
    const unsubscribe = wsManager.onServiceMessage((message: ServiceMessage) => {
      console.log('收到新客服消息:', message);

      // 检查消息是否属于当前会话（根据 sessionID 过滤）
      const sessionId = currentSessionIdRef.current;
      if (sessionId && message.sessionId !== sessionId) {
        console.log('消息 sessionId 不匹配，忽略:', message.sessionId, '当前:', sessionId);
        return;
      }

      // 将 WebSocket 消息转换为本地消息格式并插入
      const newMessage: Message = {
        id: message.id,
        type: message.messageType,
        content: message.content,
        isSelf: message.senderType === 'user',
        time: formatMessageTime(message.sendTimestamp),
        username: message.senderNickname || (message.senderType === 'user' ? 'Me' : '财务客服'),
        timestamp: message.sendTimestamp,
      };

      // 插入新消息（去重）
      setServerMessages(prev => {
        const exists = prev.some(m => m.id === newMessage.id);
        if (exists) {
          return prev;
        }
        return [...prev, newMessage].sort((a, b) => a.timestamp - b.timestamp);
      });

      // 如果是客服的消息，标记为已读
      if (message.senderType !== 'user') {
        readFinanceServiceMessages();
      }
    });

    return () => {
      // 离开客服会话房间
      wsManager.leaveService(currentUserId);
      // 清理监听器
      unsubscribe();
    };
  }, [currentUserId]);

  const fetchFaqs = async () => {
    try {
      const list = await getFaqList();
      setFaqs(list);
      // 创建本地欢迎消息
      const now = Date.now();
      const welcome: Message = {
        id: 'local-welcome-' + now,
        type: 'text',
        content: list.length > 0 ? '大家都在问以下问题，点击可快速咨询：' : '您好，我是财务客服，请问有什么可以帮您？',
        isSelf: false,
        time: formatMessageTime(now),
        username: '财务客服',
        showQuestions: list.length > 0,
        timestamp: now,
      };
      setWelcomeMessage(welcome);
    } catch (error) {
      console.error('Fetch FAQs failed:', error);
    }
  };

  const fetchMessages = async () => {
    try {
      const list = await getFinanceServiceMessages();
      const formattedList = list.map(msg => {
        // 优先使用 createdAt，其次 sendTimestamp
        let timeSource = msg.createdAt || msg.sendTimestamp;
        
        // 特殊处理用户反馈的 026- 开头的年份格式问题
        if (typeof timeSource === 'string' && timeSource.startsWith('026-')) {
          timeSource = '2' + timeSource;
        }

        let dateObj: Date;
        if (typeof timeSource === 'number') {
          dateObj = new Date(timeSource);
        } else {
          // 尝试解析字符串
          const timestampNum = parseInt(timeSource);
          // 如果是纯数字字符串（且位数足够像时间戳），转为数字处理
          if (!isNaN(timestampNum) && /^\d{10,13}$/.test(timeSource)) {
            dateObj = new Date(timestampNum);
          } else {
            dateObj = new Date(timeSource);
          }
        }
        
        // 如果解析失败，给一个默认值或者保持原样
        const isValidDate = !isNaN(dateObj.getTime());
        const finalTimestamp = isValidDate ? dateObj.getTime() : 0;

        return {
          id: msg.id,
          type: msg.messageType,
          content: msg.content,
          isSelf: msg.senderType === 'user',
          time: formatMessageTime(finalTimestamp),
          username: msg.senderNickname || (msg.senderType === 'user' ? 'Me' : '财务客服'),
          timestamp: finalTimestamp,
        };
      }).sort((a, b) => a.timestamp - b.timestamp);
      
      setServerMessages(formattedList);
    } catch (error) {
      console.error('Fetch messages failed:', error);
    }
  };

  // 合并消息并排序
  const messages = [...serverMessages, ...(welcomeMessage ? [welcomeMessage] : [])].sort((a, b) => a.timestamp - b.timestamp);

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
  }, [messages.length, welcomeMessage]);

  // 延迟关闭首次加载标记，确保初始化期间的多次更新都不触发动画
  useEffect(() => {
    const timer = setTimeout(() => {
      isInitialLoadRef.current = false;
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  const handleSend = async (text: string = inputText) => {
    if (!text.trim() || isSending || isInitializing) return;

    setIsSending(true);
    try {
      const result = await sendFinanceServiceMessage({
        messageType: 'text',
        content: text
      });
      
      setInputText('');
      
      // 立即将发送的消息添加到列表显示
      const timestamp = typeof result.sendTimestamp === 'number' ? result.sendTimestamp : Date.parse(result.sendTimestamp as string);
      const newMessage: Message = {
        id: result.id,
        type: result.messageType,
        content: result.content,
        isSelf: result.senderType === 'user',
        time: formatMessageTime(timestamp),
        username: result.senderNickname || 'Me',
        timestamp: timestamp,
      };
      
      setServerMessages(prev => {
        const exists = prev.some(m => m.id === newMessage.id);
        if (exists) {
          return prev;
        }
        return [...prev, newMessage].sort((a, b) => a.timestamp - b.timestamp);
      });
    } catch (error) {
      console.error('Send message failed:', error);
      Toast.error('消息发送失败');
    } finally {
      setIsSending(false);
    }
  };

  const handleQuestionClick = async (faq: FaqItem) => {
    // 初始化期间禁止点击
    if (isInitializing) return;
    
    try {
      await clickFinanceFaq(faq.id);
      // WebSocket 会推送新消息，不需要手动刷新
    } catch (error) {
      console.error('Click FAQ failed:', error);
    }
  };

  const handleImageClick = () => {
    // 初始化期间禁止点击
    if (isInitializing) return;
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

      try {
        setIsUploading(true);
        setUploadProgress(0);

        // 上传图片
        const result = await uploadImage(file, (progress) => {
          setUploadProgress(progress);
        });

        // 上传成功后发送消息
        const messageResult = await sendFinanceServiceMessage({
          messageType: 'image',
          content: result.url
        });

        // 立即将发送的消息添加到列表显示
        const imgTimestamp = typeof messageResult.sendTimestamp === 'number' ? messageResult.sendTimestamp : Date.parse(messageResult.sendTimestamp as string);
        const newMessage: Message = {
          id: messageResult.id,
          type: messageResult.messageType,
          content: messageResult.content,
          isSelf: messageResult.senderType === 'user',
          time: formatMessageTime(imgTimestamp),
          username: messageResult.senderNickname || 'Me',
          timestamp: imgTimestamp,
        };
        
        setServerMessages(prev => {
          const exists = prev.some(m => m.id === newMessage.id);
          if (exists) {
            return prev;
          }
          return [...prev, newMessage].sort((a, b) => a.timestamp - b.timestamp);
        });
        
        Toast.success('图片发送成功');
      } catch (error) {
        console.error('Send image failed:', error);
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

const formatUsername = (username: string) => {
  if (username === 'Me') return '';
  return username; 
};

// URL正则表达式，匹配http(s)://开头的链接
const urlRegex = /(https?:\/\/[^\s]+)/g;

// 复制链接到剪贴板
const copyLink = async (url: string) => {
  try {
    await navigator.clipboard.writeText(url);
    Toast.success('复制链接成功');
  } catch (error) {
    console.error('Copy failed:', error);
    // 降级方案：使用旧版API
    try {
      const textArea = document.createElement('textarea');
      textArea.value = url;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      Toast.success('复制链接成功');
    } catch (fallbackError) {
      console.error('Fallback copy failed:', fallbackError);
      Toast.error('复制失败，请手动复制');
    }
  }
};

// 渲染包含链接的文本
const renderTextWithLinks = (text: string): React.ReactNode => {
  const parts = text.split(urlRegex);
  const matches: string[] = text.match(urlRegex) || [];
  
  return parts.map((part, index) => {
    // 如果这部分是URL
    if (matches.includes(part)) {
      return (
        <span
          key={index}
          className={styles.link}
          onClick={(e) => {
            e.stopPropagation();
            copyLink(part);
          }}
        >
          {part}
        </span>
      );
    }
    return <span key={index}>{part}</span>;
  });
};

  return (
    <div className={styles.container}>
      {/* Header */}
      <header className={`${styles.header} ${isScrolled ? styles.scrolled : ''}`}>
        <button onClick={() => navigate(-1)} className={styles.backButton}>
          <ArrowLeft size={24} />
        </button>
        <div className={styles.title}>财务客服</div>
      </header>

      {/* Chat List */}
      <div className={styles.chatList} ref={chatListRef}>
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`${styles.messageItem} ${msg.isSelf ? styles.messageRight : styles.messageLeft}`}
          >
            <div className={styles.avatar}>
              <User size={20} color="var(--text-secondary)" />
            </div>
            <div className={styles.messageContent}>
              {!msg.isSelf && (
                <span className={styles.username}>{formatUsername(msg.username)}</span>
              )}
              <div className={styles.bubble}>
                {msg.type === 'text' ? (
                  renderTextWithLinks(msg.content)
                ) : (
                  <img 
                    src={msg.content} 
                    alt="chat image" 
                    className={styles.messageImage} 
                    onClick={() => setSelectedImage(msg.content)}
                  />
                )}
              </div>
              
              {/* Render Question List if enabled for this message */}
              {msg.showQuestions && faqs.length > 0 && (
                <div className={styles.questionList}>
                  {faqs.map((faq) => (
                    <div 
                      key={faq.id} 
                      className={`${styles.questionChip} ${isInitializing ? styles.disabled : ''}`}
                      onClick={() => handleQuestionClick(faq)}
                    >
                      {faq.question}
                    </div>
                  ))}
                </div>
              )}

              <span className={styles.time}>{msg.time}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Input Area */}
      <div className={styles.inputArea}>
        <div 
          className={`${styles.uploadBtn} ${isUploading ? styles.uploading : ''} ${isInitializing ? styles.disabled : ''}`} 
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
          disabled={isUploading || isInitializing}
        />
        
        <div className={styles.inputWrapper}>
          <input 
            type="text" 
            className={styles.input} 
            placeholder={isInitializing ? "加载中..." : "发送消息..."}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={isUploading || isSending || isInitializing}
          />
        </div>
        <div 
          className={`${styles.sendBtn} ${(!inputText.trim() || isUploading || isSending || isInitializing) ? styles.disabled : ''}`}
          onClick={() => !isUploading && !isSending && !isInitializing && handleSend()}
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
    </div>
  );
};

export default FinanceService;
