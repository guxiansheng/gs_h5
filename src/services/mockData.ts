export type MarketType = 'US' | 'HK' | 'CRYPTO';

export interface Quote {
  id: string;
  name: string;
  symbol: string;
  price: number;
  changePercent: number;
  trend: number[];
  // Extra details for Detail Page
  high?: number;
  low?: number;
  volume?: string;
  marketCap?: string;
  description?: string;
  // Key Data Fields
  peRatio?: string; // P/E (TTM)
  dividendYield?: string;
  turnoverRate?: string; // Turnover
  amplitude?: string; // Amplitude
  totalShares?: string; // Total Shares
  circulationValue?: string; // Circulation Value
}

export const MOCK_QUOTES: Record<MarketType, Quote[]> = {
  US: [
    { 
      id: '1', name: 'NVIDIA', symbol: 'NVDA', price: 485.60, changePercent: 3.8, trend: [450, 460, 470, 465, 475, 480, 482, 485],
      high: 488.50, low: 480.10, volume: '42.5M', marketCap: '1.2T', 
      description: 'NVIDIA Corporation 是一家人工智能计算公司。该公司分为两个部分：GPU 和 Tegra 处理器。GPU 部门包括产品品牌，针对专业可视化、数据中心和汽车市场。NVIDIA 的技术正在改变交通、医疗保健和制造业等全球最大的行业。',
      peRatio: '65.40', dividendYield: '0.03%', turnoverRate: '2.1%', amplitude: '3.5%', totalShares: '2.4B', circulationValue: '1.2T'
    },
    { 
      id: '2', name: 'Apple', symbol: 'AAPL', price: 192.35, changePercent: 1.25, trend: [180, 185, 182, 188, 190, 192, 191, 192],
      high: 193.50, low: 190.20, volume: '55.2M', marketCap: '2.9T', 
      description: 'Apple Inc. 设计、制造和销售智能手机、个人电脑、平板电脑、可穿戴设备和配件，并销售各种相关服务。该公司以其创新的硬件产品而闻名，包括iPhone、iPad、Mac和Apple Watch。',
      peRatio: '31.20', dividendYield: '0.51%', turnoverRate: '1.2%', amplitude: '2.1%', totalShares: '15.6B', circulationValue: '2.9T'
    },
    { 
      id: '3', name: 'Tesla', symbol: 'TSLA', price: 254.12, changePercent: -2.4, trend: [260, 258, 255, 250, 252, 254, 253, 254],
      high: 261.00, low: 250.50, volume: '105M', marketCap: '800B', 
      description: 'Tesla, Inc. 设计、开发、制造、租赁和销售高性能全电动汽车以及能源生成和存储系统。该公司的目标是加速世界向可持续能源的过渡。',
      peRatio: '78.50', dividendYield: '0.00%', turnoverRate: '4.5%', amplitude: '5.2%', totalShares: '3.1B', circulationValue: '800B'
    },
    { 
      id: '4', name: 'Microsoft', symbol: 'MSFT', price: 374.58, changePercent: 0.5, trend: [370, 372, 371, 373, 374, 374, 375, 374],
      high: 376.00, low: 372.10, volume: '22M', marketCap: '2.8T', 
      description: 'Microsoft Corporation 开发、许可和支持软件、服务、设备和解决方案。该公司的产品包括操作系统；跨设备生产力应用程序；服务器应用程序；商业解决方案工具；桌面和服务器管理工具；以及视频游戏。',
      peRatio: '36.80', dividendYield: '0.75%', turnoverRate: '0.8%', amplitude: '1.8%', totalShares: '7.4B', circulationValue: '2.8T'
    },
    { 
      id: '5', name: 'Amazon', symbol: 'AMZN', price: 153.42, changePercent: 1.8, trend: [148, 150, 149, 151, 152, 153, 153, 153],
      high: 154.50, low: 151.20, volume: '38M', marketCap: '1.6T', 
      description: 'Amazon.com, Inc. 从事向消费者、销售商、内容创作者、企业和开发商提供在线零售购物服务。该公司还提供云计算服务，是全球最大的电子商务和云服务提供商之一。',
      peRatio: '80.12', dividendYield: '0.00%', turnoverRate: '1.5%', amplitude: '2.8%', totalShares: '10.3B', circulationValue: '1.6T'
    },
    { 
      id: '6', name: 'Google', symbol: 'GOOGL', price: 142.80, changePercent: -0.3, trend: [143, 144, 143, 142, 142.5, 142, 143, 142.8],
      high: 144.00, low: 141.50, volume: '25M', marketCap: '1.8T', 
      description: 'Alphabet Inc. 是一家控股公司，其主要业务是 Google。Google 的核心产品包括搜索、广告、地图、应用商店、YouTube 和 Android。Alphabet 还在自动驾驶、健康科技等前沿领域进行投资。',
      peRatio: '25.60', dividendYield: '0.00%', turnoverRate: '0.9%', amplitude: '2.0%', totalShares: '6.2B', circulationValue: '1.8T'
    },
    { 
      id: '7', name: 'Meta', symbol: 'META', price: 354.83, changePercent: 2.1, trend: [340, 345, 348, 350, 352, 354, 355, 354],
      high: 356.20, low: 348.50, volume: '18M', marketCap: '900B', 
      description: 'Meta Platforms, Inc. 开发让人们能够通过移动设备、个人电脑、虚拟现实耳机和可穿戴设备与朋友和家人联系和分享的产品。其应用程序系列包括 Facebook、Instagram、Messenger 和 WhatsApp。',
      peRatio: '28.90', dividendYield: '0.00%', turnoverRate: '1.8%', amplitude: '3.1%', totalShares: '2.6B', circulationValue: '900B'
    },
  ],
  HK: [
    { 
      id: 'hk1', name: '腾讯控股', symbol: '0700.HK', price: 320.4, changePercent: 0.8, trend: [315, 318, 320, 319, 321, 320, 322, 320],
      high: 322.00, low: 316.50, volume: '15M', marketCap: '3.1T', 
      description: '腾讯控股有限公司是一家中国的投资控股公司，主要提供增值服务（VAS）和在线广告服务。该公司通过其社交平台微信和QQ，以及数字内容服务，连接了数亿用户。',
      peRatio: '13.50', dividendYield: '1.1%', turnoverRate: '0.8%', amplitude: '2.5%', totalShares: '9.5B', circulationValue: '3.1T'
    },
    { 
      id: 'hk2', name: '阿里巴巴', symbol: '9988.HK', price: 72.5, changePercent: -1.2, trend: [75, 74, 73, 72, 73, 72, 71, 72.5],
      high: 74.00, low: 71.50, volume: '28M', marketCap: '1.5T', 
      description: '阿里巴巴集团控股有限公司提供在线和移动商务业务。该公司运营着淘宝、天猫等领先的电商平台，并拥有云计算、数字媒体和娱乐等多元化业务。',
      peRatio: '10.20', dividendYield: '1.4%', turnoverRate: '1.5%', amplitude: '3.2%', totalShares: '21B', circulationValue: '1.5T'
    },
    { 
      id: 'hk3', name: '美团', symbol: '3690.HK', price: 82.1, changePercent: -3.5, trend: [88, 86, 85, 84, 83, 82, 81, 82],
      high: 85.00, low: 81.00, volume: '22M', marketCap: '500B', 
      description: '美团是一家中国的科技零售公司。该公司的平台使用技术将消费者与商家联系起来，提供外卖、酒店预订、旅游、网约车等多种服务，旨在帮助人们吃得更好，生活更好。',
      peRatio: '35.40', dividendYield: '0.00%', turnoverRate: '2.8%', amplitude: '4.5%', totalShares: '6.2B', circulationValue: '500B'
    },
    { 
      id: 'hk4', name: '小米集团', symbol: '1810.HK', price: 15.6, changePercent: 1.4, trend: [14, 14.5, 15, 15.2, 15.4, 15.5, 15.6, 15.6],
      high: 15.80, low: 15.20, volume: '45M', marketCap: '380B', 
      description: '小米集团是一家以手机、智能硬件和IoT平台为核心的互联网公司。小米致力于让全球每个人都能享受科技带来的美好生活，以极具性价比的产品闻名。',
      peRatio: '18.60', dividendYield: '0.00%', turnoverRate: '1.2%', amplitude: '2.8%', totalShares: '25B', circulationValue: '380B'
    },
    { 
      id: 'hk5', name: '京东集团', symbol: '9618.HK', price: 102.3, changePercent: -0.9, trend: [105, 104, 103, 102, 103, 102, 101, 102],
      high: 104.50, low: 101.80, volume: '12M', marketCap: '320B', 
      description: '京东集团是中国领先的技术驱动型电商公司和供应链基础设施服务商。京东以其强大的自建物流网络和正品保证而受到消费者信赖。',
      peRatio: '12.80', dividendYield: '1.8%', turnoverRate: '1.1%', amplitude: '2.2%', totalShares: '3.1B', circulationValue: '320B'
    },
    { 
      id: 'hk6', name: '比亚迪', symbol: '1211.HK', price: 208.6, changePercent: 2.5, trend: [200, 202, 204, 205, 206, 208, 208, 208.6],
      high: 210.00, low: 204.50, volume: '8M', marketCap: '600B', 
      description: '比亚迪股份有限公司主要从事二次充电电池、光伏业务、手机部件及组装业务，以及包含传统燃油汽车及新能源汽车在内的汽车业务。',
      peRatio: '22.40', dividendYield: '0.8%', turnoverRate: '1.6%', amplitude: '3.8%', totalShares: '2.9B', circulationValue: '600B'
    },
  ],
  CRYPTO: [
    { 
      id: 'c1', name: 'Bitcoin', symbol: 'BTC', price: 43250.5, changePercent: 5.2, trend: [40000, 41000, 40500, 41500, 42000, 42500, 43000, 43250],
      high: 44000.00, low: 42100.00, volume: '25B', marketCap: '850B', 
      description: 'Bitcoin (比特币) 是第一个去中心化的点对点加密货币网络，由中本聪在2009年创立。它被设计为一种价值储存手段和交换媒介，不受任何中央银行或政府的控制。',
      peRatio: '-', dividendYield: '-', turnoverRate: '15.2%', amplitude: '8.5%', totalShares: '19.6M', circulationValue: '850B'
    },
    { 
      id: 'c2', name: 'Ethereum', symbol: 'ETH', price: 2280.1, changePercent: 2.1, trend: [2100, 2150, 2200, 2180, 2220, 2250, 2260, 2280],
      high: 2300.00, low: 2240.00, volume: '12B', marketCap: '270B', 
      description: 'Ethereum (以太坊) 是一个开源的、基于区块链的分布式计算平台，具有智能合约功能。它支持去中心化应用程序 (DApps) 的开发，是DeFi和NFT生态系统的基石。',
      peRatio: '-', dividendYield: '3.5%', turnoverRate: '8.5%', amplitude: '5.6%', totalShares: '120M', circulationValue: '270B'
    },
    { 
      id: 'c3', name: 'Solana', symbol: 'SOL', price: 82.4, changePercent: 8.5, trend: [65, 70, 72, 75, 74, 76, 78, 82],
      high: 85.00, low: 78.50, volume: '3B', marketCap: '35B', 
      description: 'Solana 是一个高性能的底层区块链协议，旨在提供快速、安全且可扩展的去中心化应用和市场。其独特的历史证明 (PoH) 共识机制使其能够处理大量交易。',
      peRatio: '-', dividendYield: '6.8%', turnoverRate: '12.5%', amplitude: '10.2%', totalShares: '430M', circulationValue: '35B'
    },
    { 
      id: 'c4', name: 'BNB', symbol: 'BNB', price: 265.8, changePercent: 1.2, trend: [250, 255, 260, 258, 262, 264, 265, 265.8],
      high: 268.00, low: 262.00, volume: '800M', marketCap: '40B', 
      description: 'BNB (币安币) 是Binance生态系统的原生代币，用于支付交易费用、参与代币销售以及在Binance智能链 (BSC) 上进行各种DeFi操作。',
      peRatio: '-', dividendYield: '-', turnoverRate: '3.5%', amplitude: '4.2%', totalShares: '153M', circulationValue: '40B'
    },
    { 
      id: 'c5', name: 'XRP', symbol: 'XRP', price: 0.62, changePercent: -1.5, trend: [0.65, 0.64, 0.63, 0.62, 0.63, 0.62, 0.61, 0.62],
      high: 0.64, low: 0.61, volume: '1.2B', marketCap: '33B', 
      description: 'XRP 是 Ripple 网络的原生数字资产，旨在促进快速、低成本的跨境支付和货币兑换。它被金融机构用于即时清算和结算。',
      peRatio: '-', dividendYield: '-', turnoverRate: '5.2%', amplitude: '6.1%', totalShares: '54B', circulationValue: '33B'
    },
    { 
      id: 'c6', name: 'Cardano', symbol: 'ADA', price: 0.58, changePercent: 4.2, trend: [0.50, 0.52, 0.54, 0.55, 0.56, 0.57, 0.58, 0.58],
      high: 0.60, low: 0.56, volume: '500M', marketCap: '20B', 
      description: 'Cardano 是一个第三代区块链平台，由以太坊联合创始人查尔斯·霍斯金森创立。它基于同行评审的科学研究，旨在解决区块链的可扩展性、互操作性和可持续性问题。',
      peRatio: '-', dividendYield: '2.9%', turnoverRate: '4.1%', amplitude: '5.5%', totalShares: '35B', circulationValue: '20B'
    },
    { 
      id: 'c7', name: 'Avalanche', symbol: 'AVAX', price: 42.5, changePercent: 10.5, trend: [35, 38, 40, 39, 41, 42, 42, 42.5],
      high: 44.00, low: 40.00, volume: '800M', marketCap: '15B', 
      description: 'Avalanche 是一个开源平台，用于启动高度去中心化的应用程序、新的金融原语和新的可互操作的区块链。它具有极快的交易确认速度和低廉的费用。',
      peRatio: '-', dividendYield: '8.5%', turnoverRate: '9.2%', amplitude: '12.5%', totalShares: '365M', circulationValue: '15B'
    },
  ]
};
