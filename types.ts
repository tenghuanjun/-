
export interface Product {
  id: string;
  name: string;
}

export interface Category {
  id: string;
  name: string;
  children: Product[];
}

export interface SelectedProduct {
  id: string;
  name: string;
}

/**
 * 客户详细资料数据模型 (所有字段均由后端配置)
 */
export interface CustomerDetailData {
  // --- 头部基础信息 ---
  name: string;                // 客户姓名
  gender: string;              // 客户性别（先生/女士）
  tags: string[];              // 客户标签（如：已加微信、自然进店）
  
  // --- 基本信息模块 ---
  phone: string;               // 联系电话
  firstReceptionDate: string;  // 首次接待日期
  projectAddress: string;      // 项目地址
  profession: string;          // 职业
  recognition: string;         // 客户认知（描述客户对装修/环保的看法）
  aesthetic: string;           // 客户审美（描述客户的穿着、品味）
  granularity: string;         // 颗粒度描述（细节控、要求精准度等）

  // --- 支付/财务状态模块 (示例: 全款未送货) ---
  paymentStatus: {
    title: string;             // 模块标题（如：全款未送货）
    brickScheme: string;       // 用砖方案（全案/局部）
    confirmDate: string;       // 确认方案日期
    paymentTime: string;       // 交款时间
    totalAmount: string;       // 交款总额
  };

  // --- 房子信息 ---
  houseInfo: {
    area: string;              // 面积 (m²)
    budget: string;            // 预算 (如：1600万)
    type: string;              // 房屋类型 (别墅/大平层)
    residents: string[];       // 居住人口 (父母/三口之家)
    purpose: string;           // 用途 (自住/养老/投资)
    checkInDate: string;       // 预计入住时间
  };

  // --- 工地信息 ---
  siteInfo: {
    visitCount: number;        // 已去工地次数
    currentStatus: string;     // 当前阶段 (开工前/施工中)
    designStage: string;       // 设计阶段 (洽谈设计/已定设计)
    startDate: string;         // 开工时间
    otherBrands: string;       // 其他已选材料品牌描述
    siteImages: string[];      // 工地实拍图 URL 列表
  };

  // --- 客户喜好模块 ---
  preferences: {
    likeCount: number;         // 喜欢的产品数
    hesitantCount: number;     // 犹豫的产品数
    dislikeCount: number;      // 不喜欢的产品数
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
    outCount: number;          // 外出跟进次数
    visitCount: number;        // 进店跟进次数
    onlineCount: number;       // 线上触达次数
  };

  // --- 跟进记录列表 ---
  followUpList: FollowUpEvent[];
}

/**
 * 单条跟进记录事件
 */
export interface FollowUpEvent {
  id: string;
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
 * 客户跟进表单提交数据结构
 */
export interface FollowFormData {
  followType: string;         // 跟进形式
  collaborators: string[];    // 配合人
  content: string;            // 具体内容
  customerStatus: string;     // 客户状态
  storeName: string;          // 门店名称
  visitDate: string;          // 进店日期
  visitDuration: string;      // 进店时长
  inStoreDirections: string[];// 进店跟进方向
  isCustomerPresent: string;  // 客户是否在场
  outTime: string;            // 外出时间
  outLocation: string;        // 外出地点
  outDirections: string[];    // 外出跟进方向
  amount: string;             // 金额
  paymentTime: string;        // 交款时间
  isMeasured: string;         // 是否量房
  brickUsage: string;         // 用砖方式
  reportTime: string;         // 汇报方案时间
  confirmTime: string;        // 确认方案日期
  deliveryTime: string;       // 送货时间
  isAddOrder: string;         // 是否增单
  completionDate: string;     // 完工日期
  finalAmount: string;        // 金额最终确认
  invalidReason: string;      // 无效原因
}

/**
 * 跟进页面配置项接口
 */
export interface FollowConfig {
  followTypes: string[];            
  collaborators: string[];         
  durations: string[];             
  customerStatuses: string[];      
  inStoreDirections: string[];     
  outDirections: string[];         
  stores: string[];                
  locations: string[];             
  invalidReasons: string[];        
  presenceOptions: string[];       
  yesNoOptions: string[];          
  brickUsageOptions: string[];     
  statusReminders: Record<string, string>; 
}
