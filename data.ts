
import { Category } from './types';

export const HIERARCHICAL_DATA: Category[] = [
  {
    id: "cat_color",
    name: "色彩系统",
    children: [
      { id: "c_01", name: "CREA-LA" },
      { id: "c_02", name: "马卡龙" },
      { id: "c_03", name: "KIKO" },
      { id: "c_04", name: "巧克力" },
      { id: "c_05", name: "雕刻时光" },
      { id: "c_06", name: "雅致" },
      { id: "c_07", name: "文艺复兴" },
      { id: "c_08", name: "法多" },
      { id: "c_09", name: "凡登" },
      { id: "c_10", name: "紫金" },
      { id: "c_11", name: "四季" },
      { id: "c_12", name: "艾格玛" },
      { id: "c_13", name: "孔雀" },
      { id: "c_14", name: "庞贝" },
      { id: "c_15", name: "IMOLA 1874B" },
      { id: "c_16", name: "IMOLA 1874V" },
      { id: "c_17", name: "塞隆" },
      { id: "c_18", name: "岩石" },
      { id: "c_19", name: "BUBBLE" },
      { id: "c_20", name: "STILE" }
    ]
  },
  {
    id: "cat_stone",
    name: "名贵石材",
    children: [
      { id: "s_01", name: "卡拉拉" },
      { id: "s_02", name: "大理石" },
      { id: "s_03", name: "爵士白" },
      { id: "s_04", name: "鱼肚白" }
    ]
  },
  {
    id: "cat_design",
    name: "多元设计",
    children: [
      { id: "d_01", name: "现代简约" },
      { id: "d_02", name: "工业风" },
      { id: "d_03", name: "复古风" }
    ]
  },
  {
    id: "cat_art",
    name: "艺术之美",
    children: [
      { id: "a_01", name: "手绘系列" },
      { id: "a_02", name: "雕塑系列" }
    ]
  }
];

// Legacy exports for compatibility if needed, though we will move to HIERARCHICAL_DATA
export const CATEGORIES = HIERARCHICAL_DATA.map(({id, name}) => ({id, name}));
export const PRODUCTS = HIERARCHICAL_DATA.flatMap(cat => 
  cat.children.map(p => ({ ...p, categoryId: cat.id }))
);
