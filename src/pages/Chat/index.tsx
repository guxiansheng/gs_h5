import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Users, ChevronRight, MessageCircle, Plus, UserPlus, Copy } from 'lucide-react';
import styles from './Chat.module.css';
import { getMyGroups, ChatGroup, createGroup, joinGroup } from '@/services/chat';
import showToast from '@/components/Toast';
import CreateGroupModal from '@/components/CreateGroupModal';
import JoinGroupModal from '@/components/JoinGroupModal';
import storage from '@/utils/storage';
import { UserInfo, StorageKeys } from '@/types';
import wsManager from '@/services/websocket';

const Chat: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [groups, setGroups] = useState<ChatGroup[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [joinLoading, setJoinLoading] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string>('');

  // 获取当前用户信息
  useEffect(() => {
    const userInfo = storage.getItem<UserInfo>(StorageKeys.USER_INFO);
    if (userInfo) {
      setCurrentUserId(userInfo.id);
    }
  }, []);

  // 加载群聊列表
  const loadGroups = async () => {
    try {
      setLoading(true);
      const data = await getMyGroups();
      setGroups(data);
    } catch (error) {
      // 错误提示已在 request.ts 中统一处理，这里只记录日志
      console.error('获取群聊列表失败:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGroups();
    
    // 连接 WebSocket
    if (!wsManager.isConnected()) {
      wsManager.connect();
    }
    
    // 监听群组删除事件
    const unsubscribe = wsManager.onGroupDeleted((data) => {
      console.log('收到群组删除通知:', data);
      showToast.info('群组已被删除');
      // 刷新列表
      loadGroups();
    });
    
    return () => {
      // 清理监听器
      unsubscribe();
    };
  }, []);

  // 格式化时间
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) {
      return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
    } else if (days === 1) {
      return '昨天';
    } else if (days < 7) {
      return `${days}天前`;
    } else {
      return `${date.getMonth() + 1}-${date.getDate()}`;
    }
  };

  // 点击群聊，进入聊天室
  const handleGroupClick = (groupId: string) => {
    navigate(`/chat/group/${groupId}`);
  };

  // 复制邀请码
  const handleCopyInviteCode = (e: React.MouseEvent, inviteCode: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    // 使用 clipboard API 复制
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(inviteCode)
        .then(() => {
          showToast.success('复制邀请码成功');
        })
        .catch((err) => {
          console.error('复制失败:', err);
          showToast.error('复制失败，请重试');
        });
    } else {
      // 降级方案：使用传统方法
      try {
        const textArea = document.createElement('textarea');
        textArea.value = inviteCode;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        showToast.success('复制邀请码成功');
      } catch (err) {
        console.error('复制失败:', err);
        showToast.error('复制失败，请重试');
      }
    }
  };

  // 创建群组
  const handleCreateGroup = async (groupName: string) => {
    try {
      setCreateLoading(true);
      await createGroup({ name: groupName });
      showToast.success('群组创建成功');
      setShowCreateModal(false);
      await loadGroups(); // 刷新列表
    } catch (error) {
      // 错误提示已在 request.ts 中统一处理，这里只记录日志
      console.error('创建群组失败:', error);
    } finally {
      setCreateLoading(false);
    }
  };

  // 加入群聊
  const handleJoinGroup = async (inviteCode: string) => {
    try {
      setJoinLoading(true);
      await joinGroup({ inviteCode });
      showToast.success('加入群聊成功');
      setShowJoinModal(false);
      await loadGroups(); // 刷新列表
    } catch (error) {
      // 错误提示已在 request.ts 中统一处理，这里只记录日志
      console.error('加入群聊失败:', error);
    } finally {
      setJoinLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      {/* Header */}
      <header className={styles.header}>
        <button onClick={() => navigate(-1)} className={styles.backButton}>
          <ArrowLeft size={24} />
        </button>
        <div className={styles.title}>学院在线讨论</div>
        <div className={styles.headerActions}>
          <button onClick={() => setShowJoinModal(true)} className={styles.actionBtn}>
            <UserPlus size={20} />
          </button>
          <button onClick={() => setShowCreateModal(true)} className={styles.actionBtn}>
            <Plus size={20} />
          </button>
        </div>
      </header>

      {/* Content */}
      <div className={styles.content}>
        {loading ? (
          <div className={styles.loadingContainer}>
            <p className={styles.loadingText}>加载中...</p>
          </div>
        ) : groups.length === 0 ? (
          <div className={styles.emptyContainer}>
            <MessageCircle size={64} className={styles.emptyIcon} />
            <p className={styles.emptyText}>暂无群聊</p>
            <p className={styles.emptyDesc}>您还没有加入任何群聊</p>
          </div>
        ) : (
          <div className={styles.groupList}>
            {groups.map((group) => (
              <div
                key={group.id}
                className={styles.groupItem}
                onClick={() => handleGroupClick(group.id)}
              >
                <div className={styles.groupAvatar}>
                  {group.avatar ? (
                    <img src={group.avatar} alt={group.name} className={styles.avatarImage} />
                  ) : (
                    <Users size={24} />
                  )}
                </div>
                <div className={styles.groupInfo}>
                  <div className={styles.groupTop}>
                    <h3 className={styles.groupName}>{group.name}</h3>
                  </div>
                  <div className={styles.groupBottom}>
                    <div className={styles.groupMeta}>
                      <Users size={12} />
                      <span>{group.memberCount}人</span>
                    </div>
                  </div>
                </div>
                <div className={styles.groupRight}>
                  <span className={styles.groupTime}>{formatTime(group.joinedAt)}</span>
                  {group.creatorId === currentUserId && (
                    <button 
                      className={styles.inviteCodeWrapper}
                      onClick={(e) => handleCopyInviteCode(e, group.inviteCode)}
                      onTouchStart={(e) => e.stopPropagation()}
                      type="button"
                    >
                      <span className={styles.inviteCodeLabel}>邀请码:</span>
                      <span className={styles.inviteCode}>{group.inviteCode}</span>
                      <Copy size={12} className={styles.copyIcon} />
                    </button>
                  )}
                </div>
                <ChevronRight size={20} className={styles.groupArrow} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      <CreateGroupModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onConfirm={handleCreateGroup}
        loading={createLoading}
      />
      <JoinGroupModal
        isOpen={showJoinModal}
        onClose={() => setShowJoinModal(false)}
        onConfirm={handleJoinGroup}
        loading={joinLoading}
      />
    </div>
  );
};

export default Chat;
