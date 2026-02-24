import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Shield, FileText } from 'lucide-react';
import styles from './AgreementDetail.module.css';

// Mock Content
const AGREEMENTS = {
  'privacy': {
    title: '隐私协议',
    icon: Shield,
    updateTime: '2024-05-20',
    content: `
      ### 1. 信息收集
      我们收集您的信息是为了向您提供更好、更优、更个性化的服务。我们收集信息的方式如下：
      - **您向我们提供的信息**：当您注册账户、使用我们的服务或与我们联系时，我们会收集您提供的个人信息。
      - **我们在您使用服务过程中收集的信息**：我们会收集关于您使用的服务以及使用方式的信息，如设备信息、日志信息、位置信息等。

      ### 2. 信息使用
      我们将收集到的信息用于以下用途：
      - 提供、维护、保护和改进我们的服务。
      - 开发新的服务。
      - 保护我们的用户。
      - 向您发送通知。

      ### 3. 信息共享
      除非征得您的同意，我们不会与任何第三方分享您的个人信息，但以下情况除外：
      - 向您提供我们的服务。
      - 出于法律原因。

      ### 4. 信息安全
      我们努力为用户的信息安全提供保障，以防止信息的丢失、不当使用、未经授权访问或披露。我们使用各种安全技术和程序来保护您的个人信息。
    `
  },
  'user': {
    title: '用户协议',
    icon: FileText,
    updateTime: '2024-01-15',
    content: `
      ### 1. 服务条款的确认和接纳
      本服务条款是您与平台之间关于您使用平台服务所订立的协议。您通过平台注册、登录、使用平台服务，即表示您已阅读、了解并同意接受本服务条款的约束。

      ### 2. 用户注册
      您在注册账号时，应提供真实、准确、完整、合法的个人资料。如果您的个人资料发生变化，您应及时更新。

      ### 3. 用户行为规范
      您在使用平台服务时，应遵守法律法规、社会主义制度、国家利益、公民合法权益、公共秩序、社会道德风尚和信息真实性等“七条底线”。

      ### 4. 免责声明
      平台不保证服务一定能满足您的要求，也不保证服务不会中断，对服务的及时性、安全性、准确性也不作担保。

      ### 5. 协议修改
      平台有权在必要时修改本协议条款。您可以在相关服务页面查阅最新版本的协议条款。
    `
  }
};

const AgreementDetail: React.FC = () => {
  const { type } = useParams<{ type: string }>();
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(() => window.scrollY > 20);

  useEffect(() => {
    // Reset scroll position when entering the page
    window.scrollTo(0, 0);

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [type]);

  const agreement = AGREEMENTS[type as keyof typeof AGREEMENTS];

  if (!agreement) {
    return <div className={styles.container}>协议不存在</div>;
  }

  const { title, updateTime, content, icon: Icon } = agreement;

  // Simple Markdown Renderer
  const renderContent = (text: string) => {
    return text.split('\n').filter(line => line.trim() !== '').map((line, idx) => {
      const trimmed = line.trim();
      if (trimmed.startsWith('### ')) {
        return <h3 key={idx} className={styles.sectionTitle}>{trimmed.replace('### ', '')}</h3>;
      } else if (trimmed.startsWith('- ')) {
        return (
          <ul key={idx} className={styles.list}>
            <li className={styles.listItem}>{trimmed.replace('- ', '').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').split(/<strong>(.*?)<\/strong>/).map((part, i) => i % 2 === 1 ? <strong key={i}>{part}</strong> : part)}</li>
          </ul>
        );
      } else {
        return <p key={idx} className={styles.paragraph}>{trimmed}</p>;
      }
    });
  };

  return (
    <div className={styles.container}>
      {/* Header - Matches QuoteDetail Style */}
      <header className={`${styles.header} ${isScrolled ? styles.scrolled : ''}`}>
        <button onClick={() => navigate(-1)} className={styles.backButton}>
          <ArrowLeft size={24} />
        </button>
        <div className={styles.headerTitle}>
          {title}
        </div>
        <div style={{ width: '40px' }} /> 
      </header>

      <div className={styles.content}>
        <div className={styles.titleBox}>
          <div className={styles.iconBox}>
            <Icon size={32} className={styles.titleIcon} />
          </div>
          <h1 className={styles.mainTitle}>{title}</h1>
          <p className={styles.updateTime}>最后更新：{updateTime}</p>
        </div>

        <div className={styles.articleCard}>
          {renderContent(content)}
        </div>
      </div>
    </div>
  );
};

export default AgreementDetail;

