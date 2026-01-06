
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Edit3 } from 'lucide-react';

/**
 * 单条跟进记录事件
 */
interface FollowUpEvent {
  // id: string; // 已删除
  type: 'visit' | 'status' | 'out' | 'online'; // 跟进类型
  title: string;               // 记录标题
  date: string;                // 记录日期
  content?: string;            // 具体记录文字内容
  details: {
    label: string;             // 详情标签
    value: string | string[];  // 详情内容
  }[];
}

/**
 * 喜好状态项
 */
interface PreferenceStatus {
  count: number;
  cover: string;
}

/**
 * 客户详细资料数据模型 (所有字段均由后端配置)
 */
interface CustomerDetailData {
  // --- 头部基础信息 ---
  avatar: string;              // 客户头像
  name: string;                // 客户姓名
  gender: string;              // 客户性别（先生/女士）
  tags: { text: string; color: string }[]; // 客户标签（含文本与颜色）
  
  // --- 基本信息模块 ---
  phone: string;               // 联系电话
  firstReceptionDate: string;  // 首次接待日期
  projectAddress: string;      // 项目地址
  profession: string;          // 职业
  recognition: string;         // 客户认知（描述客户对装修/环保的看法）
  aesthetic: string;           // 客户审美（描述客户的穿着、品味）
  granularity: string;         // 颗粒度描述（细节控、要求颗粒度极高）

  // --- 支付/财务状态模块 ---
  paymentStatus: {
    title: string;             // 模块标题（如：全款未送货）
    brickScheme: string;       // 用砖方案
    confirmDate: string;       // 确认方案日期
    paymentTime: string;       // 交款时间
    totalAmount: string;       // 交款总额
  };

  // --- 房子信息 (已改为字符串数组) ---
  houseInfo: string[];

  // --- 工地信息 ---
  siteInfo: {
    visitCount: number;        // 已去工地次数
    info: string[];            // 工地描述信息列表 (如: ["开工前-洽谈设计公司-开工时间-2025-12-16"])
    otherBrands: string;       // 其他已选材料品牌描述
    siteImages: string[];      // 工地实拍图 URL 列表
  };

  // --- 客户喜好模块 ---
  preferences: {
    like: PreferenceStatus;     // 喜欢的产品统计及封面图
    hesitant: PreferenceStatus; // 犹豫的产品统计及封面图
    dislike: PreferenceStatus;  // 不喜欢的产品统计及封面图
    intentions: {
      spaceName: string;       // 空间名称 (客厅/卫生间)
      products: string[];      // 意向产品系列名
      description: string;     // 客户具体需求描述
    }[];
  };

  // --- 关键时间轴网格 ---
  keyDates: {
    label: string;             // 时间标签名
    value: string;             // 时间值
  }[];

  // --- 跟进过程统计 ---
  followUpStats: {
    title: string;             // 统计标题 (如：外出)
    type: string;              // 统计类型 (如：out)
    count: string;             // 统计次数描述 (如：1次)
  }[];

  // --- 跟进记录列表 ---
  followUpList: FollowUpEvent[];
}

// Reusable UI Components
const SectionHeader = ({ title, onEdit }: { title: string; onEdit?: () => void }) => (
  <div className="flex items-center justify-between mb-4 flex-shrink-0">
    <h3 className="text-[15px] font-bold text-gray-800">{title}</h3>
    {onEdit && (
      <button onClick={onEdit} className="text-[#4096ff] text-[13px] hover:opacity-70">修改</button>
    )}
  </div>
);

const InfoCard = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`bg-white border border-gray-100 rounded-xl p-5 shadow-sm flex flex-col h-[300px] overflow-hidden ${className}`}>
    {children}
  </div>
);

const TimelineItem = ({ event }: { event: FollowUpEvent }) => (
  <div className="relative pl-7 pb-6 last:pb-2 group">
    <div className="absolute left-[3px] top-[22px] bottom-0 w-[1.5px] bg-gray-100 group-last:hidden"></div>
    <div className={`absolute left-0 top-[6px] w-2 h-2 rounded-full border-[1.5px] bg-white border-[#4096ff]`}></div>
    
    <div className="flex justify-between items-center mb-3">
      <h4 className="text-[15px] font-bold text-[#4080ca]">{event.title}</h4>
      <span className="text-gray-400 text-[13px]">{event.date}</span>
    </div>
    
    <div className="bg-[#f5f6f7] rounded-lg p-4 space-y-3 text-[14px]">
      {event.details.map((d, i) => (
        <div key={i} className="flex">
          <span className="text-gray-700 w-[96px] flex-shrink-0">{d.label}：</span>
          <span className="text-gray-800 flex-1">
            {Array.isArray(d.value) ? d.value.join('、') : d.value}
          </span>
        </div>
      ))}
      {event.content && (
        <div className="flex">
          <span className="text-gray-700 w-[96px] flex-shrink-0">具体内容：</span>
          <span className="text-gray-800 flex-1 leading-relaxed">{event.content}</span>
        </div>
      )}
    </div>
  </div>
);

export default function CustomerDetail() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<string>('all');
  
  // 各模块查看更多状态
  const [showMoreBasic, setShowMoreBasic] = useState(false);
  const [showMorePayment, setShowMorePayment] = useState(false);
  const [showMoreHouse, setShowMoreHouse] = useState(false);
  const [showMorePrefs, setShowMorePrefs] = useState(false);

  // 所有数据由后端配置，以下为模拟数据
  const [data, setData] = useState<CustomerDetailData | null>(null);

  useEffect(() => {
    // 模拟从后端接口获取客户全量详情
    setTimeout(() => {
      setData({
        avatar: "https://picsum.photos/seed/customer_avatar_1/200",
        name: "客户姓名",
        gender: "先生/女士",
        tags: [
          { text: "已加微信", color: "#07c160" },
          { text: "自然进店客户", color: "#ff9900" }
        ],
        phone: "+86 130 0000 0000",
        firstReceptionDate: "2025-10-01",
        projectAddress: "北京市 朝阳区东土城路建达大厦24层",
        profession: "律师",
        recognition: "女方特别注重装修,特别注重环保，比较有主见….",
        aesthetic: "穿的都是名牌衣物，拎名牌包，完美主义….",
        granularity: "该客户比较有主见，细节控，非常有审美，要求颗粒度极高。该客户比较有主见，细节控，非常有审美，要求颗粒度极高。该客户比较有主见，细节控，非常有审美，要求颗粒度极高。该客户比较有主见，细节控，非常有审美，要求颗粒度极高。该客户比较有主见，细节控，非常有审美，要求颗粒度极高。该客户比较有主见，细节控，非常有审美，要求颗粒度极高。该客户比较有主见，细节控，非常有审美，要求颗粒度极高。该客户比较有主见，细节控，非常有审美，要求颗粒度极高。该客户比较有主见，细节控，非常有审美，要求颗粒度极高。该客户比较有主见，细节控，非常有审美，要求颗粒度极高。",
        paymentStatus: {
          title: "全款未送货",
          brickScheme: "全案",
          confirmDate: "2025-12-20",
          paymentTime: "10,000元",
          totalAmount: "10万元"
        },
        houseInfo: [
          "400m²",
          "1600万",
          "别墅",
          "父母",
          "养老",
          "入住时间:2026-01-30"
        ],
        siteInfo: {
          visitCount: 5,
          info: ["开工前 - 洽谈设计公司 - 开工时间：2025-12-16"],
          otherBrands: "橱柜选的是顾家；家里的沙发是法国进口的；还有这家的摆件都是从国外著名设计师款，价格贵",
          siteImages: ["https://picsum.photos/seed/41/200", "https://picsum.photos/seed/42/200", "https://picsum.photos/seed/43/200"]
        },
        preferences: {
          like: { count: 10, cover: "https://picsum.photos/seed/101/200" },
          hesitant: { count: 5, cover: "https://picsum.photos/seed/102/200" },
          dislike: { count: 3, cover: "https://picsum.photos/seed/103/200" },
          intentions: [
            { spaceName: "客厅", products: ["TEH ROOM", "65度", "KIKO"], description: "想要温暖舒适的感觉，要浅色哑光的，而且和他订购的浴缸搭配要协调" },
            { spaceName: "卫生间", products: ["TEH ROOM", "ONE", "PADIKA", "DISTRICT"], description: "家里有老人，要防滑效果好的砖" }
          ]
        },
        keyDates: [
          { label: "首次接待时间", value: "2025-10-01" },
          { label: "开工时间", value: "2025-10-30" },
          { label: "诚意金时间", value: "2025-10-10" },
          { label: "汇报方案时间", value: "2025-10-15" },
          { label: "收全款时间", value: "2025-10-20" },
          { label: "用砖时间", value: "2025-10-30" },
          { label: "完工时间", value: "2025-11-31" },
          { label: "入住时间", value: "2026-01-31" }
        ],
        followUpStats: [
          { title: "全部", type: "all", count: "100次" },
          { title: "外出", type: "out", count: "1次" },
          { title: "进店", type: "visit", count: "2次" },
          { title: "线上触达", type: "online", count: "2次" }
        ],
        followUpList: [
          { 
            type: "out", title: "外出跟进", date: "2021年12月31日", 
            details: [
              { label: "外出地点", value: "工地  客户在场" },
              { label: "跟进类型", value: "沟通方案、铺贴指导" },
              { label: "配合人", value: "品牌管家" }
            ],
            content: "帮客户指导铺贴，交代注意事项"
          },
          { type: "status", title: "状态变更", date: "2021年12月31日", details: [{ label: "变欢迎", value: "订货款" }] },
          { type: "status", title: "状态变更", date: "2021年12月31日", details: [{ label: "变欢迎", value: "诚意金" }] },
          { 
            type: "visit", title: "客户进店 (门店名称)", date: "2021年12月31日",
            details: [
              { label: "跟进类型", value: "确认产品、沟通方案" },
              { label: "配合人", value: "品牌管家、绘图" },
              { label: "进店人群", value: "客户自己" },
              { label: "送出礼物", value: "生活杂志、品牌书、一本折" }
            ],
            content: "客户对产品风格比较认可，核心疑虑仍然那是价格问题，但交了诚意金"
          },
          {
            type: "visit", title: "客户进店 (北居然店)", date: "2021年12月31日",
            details: [
              { label: "坐谈时长", value: "15~30分钟" },
              { label: "我和我的服务", value: ["概念方案", "交诚意金", "尺寸测量", "深化方案", "绘制排砖图", "铺贴指导"] },
              { label: "品牌差异", value: "石纹砖与大理石的区别、如何保养？" },
              { label: "进店人群", value: "客户自己、和设计师" },
              { label: "送出礼物", value: ["生活杂志", "品牌书", "一本折"] }
            ]
          }
        ]
      });
      setLoading(false);
    }, 500);
  }, []);

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-gray-100 border-t-[#4080ca] rounded-full animate-spin"></div>
      </div>
    );
  }

  // Preference Box Sub-component
  const PreferenceBox = ({ label, status }: { label: string, status: PreferenceStatus }) => (
    <div 
      className="flex-1 h-16 rounded-xl overflow-hidden relative border border-gray-100 shadow-sm flex flex-col items-center justify-center bg-gray-50 transition-transform active:scale-95"
      style={{ 
        backgroundImage: `url(${status.cover})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }}
    >
      <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px]"></div>
      <span className="relative z-10 text-[11px] text-gray-600 font-medium">{label}</span>
      <span className="relative z-10 font-bold text-[15px] text-gray-900">{status.count}</span>
    </div>
  );

  // 根据当前选中的筛选类型过滤跟进记录
  const filteredFollowUpList = data.followUpList.filter(item => {
    if (filterType === 'all') return true;
    return item.type === filterType;
  });

  const handleEditNavigate = () => {
    navigate('/edit');
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex flex-col font-sans text-gray-900">
      <header className="sticky top-0 z-30 bg-white border-b border-gray-100 px-4 h-12 flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="w-8 h-8 flex items-center justify-center hover:opacity-70 transition-opacity">
          <ChevronLeft size={24} className="text-gray-800" />
        </button>
        <h1 className="text-[16px] font-bold">客户详情</h1>
        <div className="w-8"></div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full p-4 lg:p-6 space-y-6 pb-24">
        
        {/* Header Section / Profile Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-2">
          <div className="flex items-center gap-5">
            {/* Avatar Image Rendering */}
            <div className="w-20 h-20 rounded-full flex-shrink-0 shadow-sm overflow-hidden border border-gray-100 bg-gray-200">
              <img src={data.avatar} alt={data.name} className="w-full h-full object-cover" />
            </div>
            
            <div className="space-y-2">
              <h2 className="text-[28px] font-bold text-gray-800 leading-tight">
                {data.name} <span className="font-medium text-gray-700 ml-1">{data.gender}</span>
              </h2>
              <div className="flex flex-wrap gap-3">
                {data.tags.map((tag, idx) => (
                    <span 
                      key={idx} 
                      className="text-[12px] px-4 py-1.5 rounded-full border font-medium bg-transparent"
                      style={{ 
                        color: tag.color,
                        borderColor: tag.color
                      }}
                    >
                      {tag.text}
                    </span>
                ))}
              </div>
            </div>
          </div>
          
          <div className="flex gap-4">
            <button 
              onClick={handleEditNavigate}
              className="w-12 h-12 bg-[#07c160] rounded-xl flex items-center justify-center shadow-sm text-white hover:opacity-90 transition-opacity"
              title="编辑资料"
            >
              <Edit3 size={24} />
            </button>
            <button className="w-12 h-12 bg-[#ffcc00] rounded-xl flex items-center justify-center shadow-sm text-white hover:opacity-90 transition-opacity">
              <i className="fa-solid fa-id-card text-xl"></i>
            </button>
            <button className="w-12 h-12 bg-[#4a90e2] rounded-xl flex items-center justify-center shadow-sm text-white hover:opacity-90 transition-opacity">
              <i className="fa-solid fa-robot text-xl"></i>
            </button>
          </div>
        </div>

        {/* Basic Info Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InfoCard>
            <SectionHeader title="基本信息" onEdit={handleEditNavigate} />
            <div className={`flex-1 ${showMoreBasic ? 'overflow-y-auto' : 'overflow-hidden'} pr-2 scrollbar-hide space-y-3 text-[14px]`}>
              <div className="flex justify-between items-center">
                <div className="flex gap-1 items-baseline">
                  <span className="text-gray-500">联系电话：</span>
                  <span className="text-blue-600 font-medium">{data.phone}</span>
                </div>
                <button className="text-gray-400 text-[12px] underline">复制</button>
              </div>
              <div className="flex gap-1"><span className="text-gray-500">首次接待：</span><span className="text-gray-800">{data.firstReceptionDate}</span></div>
              <div className="flex gap-1"><span className="text-gray-500">项目地址：</span><span className="text-gray-800">{data.projectAddress}</span></div>
              <div className="flex gap-1"><span className="text-gray-500">职业：</span><span className="text-gray-800">{data.profession}</span></div>
              <div className="flex gap-1"><span className="text-gray-500">认知：</span><span className="text-gray-800 leading-relaxed">{data.recognition}</span></div>
              <div className="flex gap-1"><span className="text-gray-500">审美：</span><span className="text-gray-800 leading-relaxed">{data.aesthetic}</span></div>
              <div className="flex gap-1"><span className="text-gray-500">颗粒度0.01：</span><span className="text-gray-800 leading-relaxed">{data.granularity}</span></div>
            </div>
            {!showMoreBasic && (
              <button 
                onClick={() => setShowMoreBasic(true)}
                className="w-full text-center text-gray-400 text-[12px] pt-3 flex-shrink-0 bg-white hover:text-gray-600"
              >
                查看更多
              </button>
            )}
          </InfoCard>

          <InfoCard>
            <SectionHeader title={data.paymentStatus.title} onEdit={handleEditNavigate} />
            <div className={`flex-1 ${showMorePayment ? 'overflow-y-auto' : 'overflow-hidden'} pr-2 scrollbar-hide`}>
              <div className="grid grid-cols-2 gap-y-6 text-[14px]">
                <div className="flex flex-col gap-1"><span className="text-gray-500 text-[13px]">用砖方案</span><span className="text-gray-800 font-bold">{data.paymentStatus.brickScheme}</span></div>
                <div className="flex flex-col gap-1"><span className="text-gray-500 text-[13px]">确认方案日期</span><span className="text-gray-800 font-bold">{data.paymentStatus.confirmDate}</span></div>
                <div className="flex flex-col gap-1"><span className="text-gray-500 text-[13px]">交款时间</span><span className="text-blue-600 font-bold">{data.paymentStatus.paymentTime}</span></div>
                <div className="flex flex-col gap-1"><span className="text-gray-500 text-[13px]">交款总额</span><span className="text-gray-800 font-bold">{data.paymentStatus.totalAmount}</span></div>
              </div>
            </div>
            {!showMorePayment && (
              <button 
                onClick={() => setShowMorePayment(true)}
                className="w-full text-center text-gray-400 text-[12px] pt-3 flex-shrink-0 bg-white hover:text-gray-600"
              >
                查看更多
              </button>
            )}
          </InfoCard>
        </div>

        {/* Property & Site Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InfoCard>
            <SectionHeader title="房子+工地" onEdit={handleEditNavigate} />
            <div className={`flex-1 ${showMoreHouse ? 'overflow-y-auto' : 'overflow-hidden'} pr-2 scrollbar-hide space-y-6 text-[14px]`}>
              <div>
                <h4 className="font-bold text-gray-800 mb-2 flex items-center gap-1.5 before:content-['•'] before:text-gray-400 before:mr-1">房子</h4>
                <div className="flex flex-wrap gap-x-4 gap-y-2 text-gray-800 font-medium pl-4">
                  {data.houseInfo.map((item, idx) => {
                    const isLongInfo = item.includes(':') || item.includes('：');
                    return (
                      <span key={idx} className={isLongInfo ? 'w-full block text-gray-500 font-normal mt-1' : ''}>
                        <span className={isLongInfo ? 'text-gray-800 font-medium' : ''}>
                          {item}
                        </span>
                      </span>
                    );
                  })}
                </div>
              </div>
              <div>
                <h4 className="font-bold text-gray-800 mb-2 flex items-center gap-1.5 before:content-['•'] before:text-gray-400 before:mr-1">
                  工地 <span className="text-blue-500 font-normal text-[12px] bg-blue-50 px-1.5 py-0.5 rounded ml-1">【已去{data.siteInfo.visitCount}次】</span>
                </h4>
                <div className="space-y-1 pl-4">
                  {data.siteInfo.info.map((text, idx) => (
                    <div key={idx} className="text-gray-600">{text}</div>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="font-bold text-gray-800 mb-2 flex items-center gap-1.5 before:content-['•'] before:text-gray-400 before:mr-1">其他材料选了什么品牌</h4>
                <p className="text-gray-600 leading-relaxed text-[13px] pl-4">{data.siteInfo.otherBrands}</p>
                <div className="flex gap-2 mt-4 pl-4 overflow-x-auto scrollbar-hide">
                  {data.siteInfo.siteImages.map((img, i) => (
                    <div key={i} className="flex-shrink-0 w-24 h-24 bg-gray-100 rounded-lg overflow-hidden border border-gray-100">
                      <img src={img} className="w-full h-full object-cover" alt="site" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
            {!showMoreHouse && (
              <button 
                onClick={() => setShowMoreHouse(true)}
                className="w-full text-center text-gray-400 text-[12px] pt-3 flex-shrink-0 bg-white hover:text-gray-600"
              >
                查看更多
              </button>
            )}
          </InfoCard>

          <InfoCard>
            <SectionHeader title="客户喜好" onEdit={handleEditNavigate} />
            <div className={`flex-1 ${showMorePrefs ? 'overflow-y-auto' : 'overflow-hidden'} pr-2 scrollbar-hide`}>
              <div className="flex gap-3 mb-6 flex-shrink-0">
                <PreferenceBox label="喜欢" status={data.preferences.like} />
                <PreferenceBox label="犹豫" status={data.preferences.hesitant} />
                <PreferenceBox label="不喜欢" status={data.preferences.dislike} />
              </div>
              <div className="space-y-6 text-[14px]">
                <h4 className="font-bold text-gray-800 mb-2">客户意向产品</h4>
                <div className="space-y-4 pl-1">
                  {data.preferences.intentions.map((intent, i) => (
                    <div key={i}>
                      <div className="text-gray-400 text-[12px] mb-1 flex items-center">• {intent.spaceName}</div>
                      <div className="flex flex-wrap gap-4 text-gray-800 font-bold pl-3">
                        {intent.products.map(p => <span key={p}>{p}</span>)}
                      </div>
                      <p className="text-gray-500 mt-1 text-[13px] pl-3 leading-snug">{intent.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            {!showMorePrefs && (
              <button 
                onClick={() => setShowMorePrefs(true)}
                className="w-full text-center text-gray-400 text-[12px] pt-3 flex-shrink-0 bg-white hover:text-gray-600"
              >
                查看更多
              </button>
            )}
          </InfoCard>
        </div>

        {/* Key Dates Timeline Grid */}
        <InfoCard className="!p-6 h-auto min-h-[160px]">
          <SectionHeader title="关键时间" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-6 min-w-[600px] py-2">
            {data.keyDates.map(item => (
              <div key={item.label} className="flex items-center gap-1.5 whitespace-nowrap">
                <span className="text-gray-400 text-[13px]">{item.label}：</span>
                <span className="text-gray-800 text-[13px] font-medium">{item.value}</span>
              </div>
            ))}
          </div>
        </InfoCard>

        {/* Follow-up Section */}
        <section className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
           <div className="flex items-center justify-between mb-10">
              <h3 className="text-[17px] font-bold text-gray-900 border-l-[4px] border-[#4080ca] pl-3">客户跟进过程</h3>
              <div className="flex gap-2">
                 {data.followUpStats.map((stat, idx) => (
                   <button 
                    key={idx} 
                    onClick={() => setFilterType(stat.type)}
                    className={`text-[13px] px-4 py-1 rounded-lg transition-all border ${
                      filterType === stat.type 
                      ? 'bg-[#4080ca] text-white border-[#4080ca]' 
                      : 'text-[#4080ca] border-[#4080ca] hover:bg-blue-50'
                    }`}
                   >
                     {stat.title} {stat.count}
                   </button>
                 ))}
              </div>
           </div>
           <div className="follow-up-list space-y-2">
              {filteredFollowUpList.length > 0 ? (
                filteredFollowUpList.map((event, index) => <TimelineItem key={index} event={event} />)
              ) : (
                <div className="text-center py-12 text-gray-400 italic">暂无对应类型的跟进记录</div>
              )}
           </div>
           <div className="text-center py-8">
              <span className="text-gray-300 text-[13px] tracking-widest font-light">没有了</span>
           </div>
        </section>
      </main>

      <footer className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 p-4 z-40 max-w-6xl mx-auto w-full">
        <button onClick={() => navigate('/follow')} className="w-full bg-[#4080ca] text-white py-3.5 rounded-lg text-[16px] font-bold transition-all active:scale-[0.98] shadow-lg shadow-blue-50">
          添加跟进
        </button>
      </footer>
    </div>
  );
}
