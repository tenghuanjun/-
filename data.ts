
import { Category, FollowConfig } from './types';

export const HIERARCHICAL_DATA: Category[] = [
  {
    id: 'cat_01',
    name: '1913系列',
    children: [
      { id: '1913_01', name: '1913纯白 60x120' },
      { id: '1913_02', name: '1913米黄 60x120' },
      { id: '1913_03', name: '1913浅灰 60x120' },
      { id: '1913_04', name: '1913深灰 60x120' }
    ]
  },
  {
    id: 'cat_02',
    name: '缪斯系列',
    children: [
      { id: 'muse_01', name: '缪斯白 40x120' },
      { id: 'muse_02', name: '缪斯粉 40x120' },
      { id: 'muse_03', name: '缪斯蓝 40x120' },
      { id: 'muse_04', name: '缪斯花片A' },
      { id: 'muse_05', name: '缪斯花片B' }
    ]
  },
  {
    id: 'cat_03',
    name: '艺术系列',
    children: [
      { id: 'art_01', name: '马卡龙 10x10' },
      { id: 'art_02', name: '彩色生活 20x20' },
      { id: 'art_03', name: '凡戴克' },
      { id: 'art_04', name: '紫金' }
    ]
  },
  {
    id: 'cat_04',
    name: '丛林系列',
    children: [
      { id: 'jungle_01', name: '丛林深灰 20x120' },
      { id: 'jungle_02', name: '丛林浅棕 20x120' },
      { id: 'jungle_03', name: '丛林自然木 20x120' }
    ]
  }
];

export const DEFAULT_FOLLOW_CONFIG: FollowConfig = {
  followTypes: ['进店', '外出', '线上触达'],
  collaborators: ['品牌管家', '渠道', '设计师', '项目经理', '客户经理'],
  durations: ['30分钟以下', '1-2小时', '2小时以上'],
  customerStatuses: ['留信息', '诚意金', '方案中', '全款未送货', '施工中', '已完工', '无效'],
  inStoreDirections: ['选样', '汇报方案', '找感觉', '确认合同', '售后'],
  outDirections: ['工地测量', '送样', '回访', '施工指导', '售后'],
  stores: ['金源店', '北居然店', '南居然店', '十里河店', '大明宫店'],
  locations: ['客户家中', '装饰公司', '施工工地', '咖啡厅', '其他'],
  invalidReasons: ['购买其他品牌', '网购', '预算不符', '设计风格不符', '暂时不装修'],
  presenceOptions: ['在场', '不在场'],
  yesNoOptions: ['是', '否'],
  brickUsageOptions: ['全案', '局部'],
  statusReminders: {
    '诚意金': '已支付诚意金，需尽快跟进量房与初步方案。',
    '方案中': '正在深化方案，注意确认产品库存与交期。',
    '全款未送货': '已支付全款，请协调库房锁定货物，确认识工进度。',
    '施工中': '施工关键期，注意跟进铺贴指导与增补需求。',
    '已完工': '客户家已完工，可申请实景拍摄并邀约转介绍。',
    '无效': '客户已流失，请标记流失原因并保持礼貌关注。'
  }
};
