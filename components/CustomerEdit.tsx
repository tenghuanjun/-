import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { 
  ChevronLeft, 
  ChevronUp, 
  ChevronDown, 
  Plus, 
  X, 
  Check,
  Loader2,
  Camera
} from 'lucide-react';
import { request } from '../utils/request';
import SelectProduct from '../SelectProduct';
import { DEFAULT_EDIT_CONFIG, DEFAULT_STATUS_CONFIG } from '../data';

// --- 类型定义 ---
interface ProductItem {
  id: string;
  name: string;
}

interface GalleryImage {
  url: string;
  [key: string]: any;
}

interface PreferenceSpace {
  id: string;
  space: string; 
  products: ProductItem[];
  images: GalleryImage[];
  requirement?: string;
}

interface CustomerEditProps {
  onBack: () => void;
  onSave: (data: any) => void;
}

// --- 自定义 UI 组件 ---

const CustomPicker: React.FC<{ 
  visible: boolean; 
  title: string; 
  options: string[]; 
  value: string; 
  onConfirm: (val: string) => void; 
  onClose: () => void; 
}> = ({ visible, title, options, value, onConfirm, onClose }) => {
  if (!visible) return null;
  return (
    <div className="fixed inset-0 z-[110] flex flex-col justify-end">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-t-2xl flex flex-col max-h-[60vh] animate-in slide-in-from-bottom duration-300 shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <button onClick={onClose} className="text-gray-400">取消</button>
          <span className="font-bold text-gray-800">{title}</span>
          <div className="w-10" />
        </div>
        <div className="overflow-y-auto py-2">
          {(options || []).map((opt) => (
            <button 
              key={opt}
              onClick={() => { onConfirm(opt); onClose(); }}
              className={`w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors ${value === opt ? 'text-[#4F81BD] font-bold bg-blue-50/30' : 'text-gray-600'}`}
            >
              <span>{opt}</span>
              {value === opt && <Check size={18} />}
            </button>
          ))}
        </div>
        <div className="h-safe-bottom" />
      </div>
    </div>
  );
};

const CustomImageUploader: React.FC<{ 
  images: GalleryImage[]; 
  onChange: (imgs: GalleryImage[]) => void;
  label?: string;
}> = ({ images, onChange, label = "添加照片" }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const newImages = Array.from(files).map(file => ({
      url: URL.createObjectURL(file)
    }));
    onChange([...(images || []), ...newImages]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeImage = (index: number) => {
    const next = [...(images || [])];
    next.splice(index, 1);
    onChange(next);
  };

  const safeImages = images || [];

  return (
    <div className="flex flex-wrap gap-4">
      {safeImages.map((img, idx) => (
        <div key={idx} className="relative w-32 h-32 rounded-md overflow-hidden border border-gray-100 shadow-sm bg-gray-50">
          <img src={img.url} className="w-full h-full object-cover" alt="" />
          <button 
            onClick={() => removeImage(idx)}
            className="absolute top-1 right-1 w-5 h-5 bg-black/50 rounded-full flex items-center justify-center text-white"
          >
            <X size={12} />
          </button>
        </div>
      ))}
      <button 
        onClick={() => fileInputRef.current?.click()}
        className="w-32 h-32 rounded-md border border-dashed border-gray-200 flex flex-col items-center justify-center text-gray-400 gap-2 hover:border-[#4F81BD] hover:text-[#4F81BD] transition-all bg-white"
      >
        <Plus size={32} strokeWidth={1} />
        <span className="text-[14px]">{label}</span>
      </button>
      <input type="file" ref={fileInputRef} onChange={handleFileChange} multiple accept="image/*" className="hidden" />
    </div>
  );
};

// --- 主组件 ---
export const CustomerEdit: React.FC<CustomerEditProps> = ({ onBack, onSave }) => {
  const { id } = useParams();
  const [configLoading, setConfigLoading] = useState(true);
  const [sections, setSections] = useState({ basic: true, house: true, preferences: true });

  const [pickerState, setPickerState] = useState<{ 
    type: 'detail' | 'space' | 'city' | null; 
    title: string; options: string[]; value: string;
  }>({ type: null, title: '', options: [], value: '' });

  const [productSelectorVisible, setProductSelectorVisible] = useState(false);
  const [activePrefIndex, setActivePrefIndex] = useState<number | null>(null);

  const [statusConfig, setStatusConfig] = useState<any[]>(DEFAULT_STATUS_CONFIG);
  const [formConfig, setFormConfig] = useState<any>(DEFAULT_EDIT_CONFIG);

  const getEmptyFormData = () => ({
  "name": "滕小滕",
  "gender": "先生",
  "wechatStatus": "未加",
  "phone": "17315147552",
  "occupation": "设计师",
  "city": "北京",
  "cityCode": "110000",
  "address": "江苏苏州",
  "firstVisitDate": "2025-11-27",
  "visitDuration": "30分钟~1小时",
  "estimatedPrice": "20",
  "cognition": "自助装修",
  "aesthetics": "现代风",
  "granularity": "找设计师设计，装修入驻",
  "source": "自然进店客户",
  "oldCustomerType": "转介绍",
  "channelName": "",
  "designerName": "",
  "designerAttitude": "主推",
  "status": "诚意金",
  "statusAmount": "20",
  "statusPaymentDate": "2026-01-11",
  "isMeasuringHouse": "是",
  "tilingMethod": "全案",
  "reportingPlanDate": "",
  "confirmingPlanDate": "",
  "deliveryDate": "",
  "isAdditionalOrder": "否",
  "completionDate": "",
  "finalAmount": "",
  "invalidReason": "购买其他品牌",
  "houseArea": "",
  "houseValue": "",
  "checkInDate": "",
  "houseType": "普通公寓",
  "residents": [
    "夫妻"
  ],
  "usage": [
    "长期居住"
  ],
  "renovationStage": "开工前",
  "renovationDetail": "水电、木工等",
  "constructionStartDate": "2026-01-11",
  "tilingDate": "2026-01-11",
  "constructionCompany": "",
  "otherMaterialsDesc": "",
  "otherMaterialsImages": [
    {
      "key": "imola_wxa/gallery/1767521042512_dm25ueg9.jpeg",
      "size": 3376712,
      "type": "image/jpeg",
      "hash": "FjyIq1dBykDW7dX2Dh-JpiBNHHF8",
      "width": 6000,
      "height": 4000,
      "orientation": null,
      "color": null,
      "videoDuration": "",
      "videoWidth": 6000,
      "videoHeight": 4000,
      "videoRotate": null,
      "url": "http://static.imolacn.com/imola_wxa/gallery/1767521042512_dm25ueg9.jpeg!wxa",
      "originalUrl": "http://static.imolacn.com/imola_wxa/gallery/1767521042512_dm25ueg9.jpeg!3000",
      "downloadUrl": "http://static.imolacn.com/imola_wxa/gallery/1767521042512_dm25ueg9.jpeg"
    }
  ],
  "preferences": [
    {
      "id": "1741160350000",
      "space": "厨房",
      "requirement": "需求记录需求记录需求记录需求记录",
      "products": [
        {
          "id": "c_02",
          "name": "马卡龙"
        },
        {
          "id": "c_10",
          "name": "紫金"
        },
        {
          "id": "s_02",
          "name": "大理石"
        },
        {
          "id": "a_01",
          "name": "手绘系列"
        }
      ],
      "images": [
        {
          "key": "sample-1",
          "type": "image/jpeg",
          "size": 0,
          "width": 0,
          "height": 0,
          "orientation": "",
          "url": "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=300",
          "originalUrl": "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=300",
          "downloadUrl": "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=300",
          "gid": "gid-sample-1"
        },
        {
          "key": "sample-2",
          "type": "image/jpeg",
          "size": 0,
          "width": 0,
          "height": 0,
          "orientation": "",
          "url": "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&q=80&w=300",
          "originalUrl": "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&q=80&w=300",
          "downloadUrl": "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&q=80&w=300",
          "gid": "gid-sample-2"
        },
        {
          "key": "sample-3",
          "type": "image/jpeg",
          "size": 0,
          "width": 0,
          "height": 0,
          "orientation": "",
          "url": "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=300",
          "originalUrl": "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=300",
          "downloadUrl": "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=300",
          "gid": "gid-sample-3"
        },
        {
          "key": "sample-4",
          "type": "image/jpeg",
          "size": 0,
          "width": 0,
          "height": 0,
          "orientation": "",
          "url": "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&q=80&w=300",
          "originalUrl": "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&q=80&w=300",
          "downloadUrl": "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&q=80&w=300",
          "gid": "gid-sample-4"
        }
      ]
    }
  ],
  "hesitantImages": [
    {
      "key": "sample-4",
      "type": "image/jpeg",
      "size": 0,
      "width": 0,
      "height": 0,
      "orientation": "",
      "url": "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&q=80&w=300",
      "originalUrl": "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&q=80&w=300",
      "downloadUrl": "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&q=80&w=300",
      "gid": "gid-sample-4"
    }
  ],
  "dislikedImages": [
    {
      "key": "sample-4",
      "type": "image/jpeg",
      "size": 0,
      "width": 0,
      "height": 0,
      "orientation": "",
      "url": "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&q=80&w=300",
      "originalUrl": "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&q=80&w=300",
      "downloadUrl": "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&q=80&w=300",
      "gid": "gid-sample-4"
    }
  ]
});

  const [formData, setFormData] = useState<any>(getEmptyFormData());

  useEffect(() => {
    const init = async () => {
      setConfigLoading(true);
      try {
        const [configRes, infoRes] = await Promise.all([
          request('https://yapi.zc0901.com/mock/107/api/ipad/imola/v202601/customer/editItems').catch(() => null),
          id && id !== '0' ? request(`https://yapi.zc0901.com/mock/107/api/ipad/imola/v202601/customer/info?id=${id}`).catch(() => null) : Promise.resolve(null)
        ]);
        if (configRes?.data) {
          setFormConfig(configRes.data.formConfig || DEFAULT_EDIT_CONFIG);
          setStatusConfig(configRes.data.statusConfig || DEFAULT_STATUS_CONFIG);
        }
        if (infoRes?.data) {
          setFormData((prev: any) => ({ ...prev, ...infoRes.data }));
        }
      } catch (e) {
        console.warn('Initialization partially failed');
      } finally {
        setConfigLoading(false);
      }
    };
    init();
  }, [id]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev: any) => ({ ...prev, [name]: value }));
  };

  const handleRadioChange = (name: string, value: string) => {
    setFormData((prev: any) => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (name: string, value: string) => {
    const current = formData[name] || [];
    const next = current.includes(value) ? current.filter((i: any) => i !== value) : [...current, value];
    setFormData((prev: any) => ({ ...prev, [name]: next }));
  };

  const toggleSection = (name: keyof typeof sections) => {
    setSections(prev => ({ ...prev, [name]: !prev[name] }));
  };

  const addPreferenceSpace = () => {
    setFormData((prev: any) => ({
      ...prev,
      preferences: [
        ...(prev.preferences || []),
        { id: Date.now().toString(), space: '', products: [], images: [], requirement: '' }
      ]
    }));
  };

  const handleSave = () => {
    if (!formData.name) {
      alert('请输入姓名');
      return;
    }
    onSave(formData);
  };

  const openPicker = (type: 'detail' | 'space' | 'city', title: string, options: string[], value: string) => {
    setPickerState({ type, title, options, value });
  };

  const handlePickerConfirm = (val: string) => {
    if (pickerState.type === 'detail') {
      setFormData((p: any) => ({ ...p, renovationDetail: val }));
    } else if (pickerState.type === 'space') {
      if (activePrefIndex !== null) {
        const next = [...(formData.preferences || [])];
        next[activePrefIndex].space = val;
        setFormData((p: any) => ({ ...p, preferences: next }));
      }
    }
    setPickerState(p => ({ ...p, type: null }));
  };

  if (configLoading && !formData.name) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center">
        <Loader2 className="animate-spin text-[#4F81BD] mb-4" size={40} />
        <p className="text-gray-400 font-medium">加载中...</p>
      </div>
    );
  }

  // 获取状态提醒消息
  const statusReminder = (statusConfig || []).find(item => item.value === formData.status)?.message;

  return (
    <div className="min-h-screen bg-[#F2F2F2] flex flex-col items-center font-sans text-gray-800">
      <header className="w-full bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between sticky top-0 z-50 h-14 shadow-sm">
        <button onClick={onBack} className="p-1 text-gray-500 hover:text-gray-800 transition-colors"><ChevronLeft size={28} /></button>
        <h1 className="text-lg font-bold">编辑客户</h1>
        <button onClick={handleSave} className="text-[#4F81BD] font-bold text-[16px]">保存</button>
      </header>

      <div className="w-full max-w-[1200px] p-4 space-y-4 pb-24">
        {/* 基本资料 */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-100">
          <div className="bg-[#EEEEEE] px-6 py-2 border-b border-gray-200 flex justify-between items-center cursor-pointer" onClick={() => toggleSection('basic')}>
            <h2 className="text-base font-bold text-gray-700">基本资料</h2>
            {sections.basic ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </div>
          {sections.basic && (
            <div className="p-8 space-y-10">
              <div className="flex flex-wrap items-center gap-x-12 gap-y-6">
                <FormItem label="姓名" required>
                  <input type="text" name="name" value={formData.name || ''} onChange={handleInputChange} placeholder="请输入姓名" className="w-[220px] h-10 border border-gray-200 rounded px-3 outline-none focus:border-[#4F81BD] placeholder:text-gray-300" />
                </FormItem>
                <FormItem label="性别">
                  <RadioGroup name="gender" options={formConfig.gender || []} value={formData.gender} onChange={(v) => handleRadioChange('gender', v)} />
                </FormItem>
                <FormItem label="微信">
                  <RadioGroup name="wechatStatus" options={formConfig.wechatStatus || []} value={formData.wechatStatus} onChange={(v) => handleRadioChange('wechatStatus', v)} />
                </FormItem>
                <FormItem label="电话">
                  <input type="text" name="phone" value={formData.phone || ''} onChange={handleInputChange} placeholder="请输入电话" className="w-[220px] h-10 border border-gray-200 rounded px-3 outline-none placeholder:text-gray-300" />
                </FormItem>
                <FormItem label="职业">
                  <input type="text" name="occupation" value={formData.occupation || ''} onChange={handleInputChange} placeholder="请输入职业" className="w-[220px] h-10 border border-gray-200 rounded px-3 outline-none placeholder:text-gray-300" />
                </FormItem>
              </div>

              <div className="flex gap-4">
                <span className="w-24 text-right text-gray-500 font-medium pt-2 text-[14px]">地址</span>
                <div className="flex gap-4 flex-1">
                  <div className="w-[140px] h-10 border border-gray-200 rounded flex items-center justify-between px-3 cursor-pointer bg-white group hover:border-[#4F81BD]">
                    <span className="text-[14px]">{formData.city || '北京'}</span><ChevronDown size={14} className="text-gray-300 group-hover:text-[#4F81BD]" />
                  </div>
                  <input type="text" name="address" value={formData.address || ''} onChange={handleInputChange} placeholder="请输入详情地址" className="flex-1 h-10 border border-gray-200 rounded px-3 outline-none focus:border-[#4F81BD] placeholder:text-gray-300" />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-12 gap-y-6">
                <FormItem label="首次进店时间">
                  <input type="date" name="firstVisitDate" value={formData.firstVisitDate || ''} onChange={handleInputChange} className="w-[190px] h-10 border border-gray-200 rounded px-3 outline-none focus:border-[#4F81BD] bg-white" />
                </FormItem>
                <FormItem label="进店时长">
                  <RadioGroup name="visitDuration" options={formConfig.visitDuration || []} value={formData.visitDuration} onChange={(v) => handleRadioChange('visitDuration', v)} />
                </FormItem>
                <FormItem label="预报价">
                  <div className="flex items-center gap-2">
                    <input type="text" name="estimatedPrice" value={formData.estimatedPrice || ''} onChange={handleInputChange} className="w-[120px] h-10 border border-gray-200 rounded px-3 outline-none text-center" />
                    <span className="text-gray-500">万元</span>
                  </div>
                </FormItem>
              </div>

              <div className="grid grid-cols-2 gap-10">
                <FormItem label="认知" vertical>
                  <textarea name="cognition" value={formData.cognition || ''} onChange={handleInputChange} placeholder="客户认知..." className="w-full h-24 border border-gray-200 rounded p-4 outline-none resize-none focus:border-[#4F81BD]" />
                </FormItem>
                <FormItem label="审美" vertical>
                  <textarea name="aesthetics" value={formData.aesthetics || ''} onChange={handleInputChange} placeholder="客户审美..." className="w-full h-24 border border-gray-200 rounded p-4 outline-none resize-none focus:border-[#4F81BD]" />
                </FormItem>
              </div>

              <FormItem label="颗粒度0.01" vertical>
                <textarea name="granularity" value={formData.granularity || ''} onChange={handleInputChange} placeholder="细节控、审美要求..." className="w-full h-28 border border-gray-200 rounded p-4 outline-none resize-none focus:border-[#4F81BD] placeholder:text-gray-300 text-[14px]" />
              </FormItem>

              <div className="bg-gray-50/50 rounded-xl p-8 space-y-6">
                <div className="flex items-start">
                  <span className="w-24 text-right text-gray-500 font-bold pt-1 shrink-0 text-[14px]">客户源</span>
                  <div className="flex-1 ml-4">
                    <RadioGroup name="source" options={formConfig.source || []} value={formData.source} onChange={(v) => handleRadioChange('source', v)} activeClass="text-[#4F81BD]" />
                  </div>
                </div>
                <div className="flex items-start">
                  <span className="w-24 text-right text-gray-500 font-bold pt-1 shrink-0 text-[14px]">客户状态</span>
                  <div className="flex-1 ml-4 space-y-6">
                    <RadioGroup name="status" options={formConfig.status || []} value={formData.status} onChange={(v) => handleRadioChange('status', v)} activeClass="text-[#4F81BD]" />
                    
                    {/* 状态相关提醒 */}
                    {statusReminder && (
                      <div className="flex items-center gap-3 bg-white p-4 rounded-lg border border-red-50 animate-in fade-in duration-300">
                        <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center text-red-500 font-bold text-xs">!</div>
                        <p className="text-gray-800 text-[14px] font-bold">提醒：{statusReminder}</p>
                      </div>
                    )}

                    {/* 客户状态动态表单 */}
                    <div className="pt-2">
                      {formData.status === '诚意金' && (
                        <div className="flex gap-10 items-center">
                          <div className="flex items-center gap-2">
                            <span className="text-gray-500 text-[13px]">金额</span>
                            <input type="text" name="statusAmount" value={formData.statusAmount} onChange={handleInputChange} className="w-24 border-b border-gray-200 px-2 outline-none text-center" />
                            <span className="text-gray-500 text-[13px]">万元</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-gray-500 text-[13px]">交款时间</span>
                            <input type="date" name="statusPaymentDate" value={formData.statusPaymentDate} onChange={handleInputChange} className="outline-none text-[13px]" />
                          </div>
                        </div>
                      )}

                      {formData.status === '方案中' && (
                        <div className="space-y-4">
                          <div className="flex gap-10 items-center">
                            <FormItem label="是否量房" vertical={false}><RadioGroup name="isMeasuringHouse" options={formConfig.isMeasuringHouse || []} value={formData.isMeasuringHouse} onChange={v => handleRadioChange('isMeasuringHouse', v)} /></FormItem>
                            <FormItem label="用砖方式" vertical={false}><RadioGroup name="tilingMethod" options={formConfig.tilingMethod || []} value={formData.tilingMethod} onChange={v => handleRadioChange('tilingMethod', v)} /></FormItem>
                          </div>
                          <div className="flex gap-10 items-center">
                            <div className="flex items-center gap-2"><span className="text-gray-500 text-[13px]">汇报方案时间</span><input type="date" name="reportingPlanDate" value={formData.reportingPlanDate} onChange={handleInputChange} className="outline-none text-[13px]" /></div>
                            <div className="flex items-center gap-2"><span className="text-gray-500 text-[13px]">确认方案时间</span><input type="date" name="confirmingPlanDate" value={formData.confirmingPlanDate} onChange={handleInputChange} className="outline-none text-[13px]" /></div>
                          </div>
                        </div>
                      )}

                      {formData.status === '全款未送货' && (
                        <div className="flex gap-10 items-center">
                          <div className="flex items-center gap-2"><span className="text-gray-500 text-[13px]">确认方案时间</span><input type="date" name="confirmingPlanDate" value={formData.confirmingPlanDate} onChange={handleInputChange} className="outline-none text-[13px]" /></div>
                          <FormItem label="用砖方式" vertical={false}><RadioGroup name="tilingMethod" options={formConfig.tilingMethod || []} value={formData.tilingMethod} onChange={v => handleRadioChange('tilingMethod', v)} /></FormItem>
                          <div className="flex items-center gap-2"><span className="text-gray-500 text-[13px]">交款时间</span><input type="date" name="statusPaymentDate" value={formData.statusPaymentDate} onChange={handleInputChange} className="outline-none text-[13px]" /></div>
                        </div>
                      )}

                      {formData.status === '施工中' && (
                        <div className="flex gap-10 items-center">
                          <div className="flex items-center gap-2"><span className="text-gray-500 text-[13px]">送货时间</span><input type="date" name="deliveryDate" value={formData.deliveryDate} onChange={handleInputChange} className="outline-none text-[13px]" /></div>
                          <FormItem label="是否增单" vertical={false}><RadioGroup name="isAdditionalOrder" options={formConfig.isAdditionalOrder || []} value={formData.isAdditionalOrder} onChange={v => handleRadioChange('isAdditionalOrder', v)} /></FormItem>
                        </div>
                      )}

                      {formData.status === '已完工' && (
                        <div className="flex gap-10 items-center">
                          <div className="flex items-center gap-2"><span className="text-gray-500 text-[13px]">完工日期</span><input type="date" name="completionDate" value={formData.completionDate} onChange={handleInputChange} className="outline-none text-[13px]" /></div>
                          <div className="flex items-center gap-2"><span className="text-gray-500 text-[13px]">最终确认金额</span><input type="text" name="finalAmount" value={formData.finalAmount} onChange={handleInputChange} className="w-24 border-b border-gray-200 px-2 outline-none text-center" /><span className="text-gray-500 text-[13px]">万元</span></div>
                        </div>
                      )}

                      {formData.status === '无效' && (
                        <div className="flex gap-10 items-center">
                          <FormItem label="无效原因" vertical={false}><RadioGroup name="invalidReason" options={formConfig.invalidReason || []} value={formData.invalidReason} onChange={v => handleRadioChange('invalidReason', v)} /></FormItem>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 房子+工地 */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-100">
          <div className="bg-[#EEEEEE] px-6 py-2 border-b border-gray-200 flex justify-between items-center cursor-pointer" onClick={() => toggleSection('house')}>
            <h2 className="text-base font-bold text-gray-700">房子+工地</h2>
            {sections.house ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </div>
          {sections.house && (
            <div className="p-8 space-y-12">
              <div className="space-y-8">
                <h3 className="text-gray-800 font-bold text-lg">房子</h3>
                <div className="flex flex-wrap items-center gap-x-12 gap-y-6">
                  <FormItem label="房屋面积">
                    <div className="flex items-center gap-2">
                      <input type="text" name="houseArea" value={formData.houseArea || ''} onChange={handleInputChange} placeholder="请输入" className="w-[180px] h-10 border border-gray-200 rounded px-3 outline-none text-center" />
                      <span className="text-gray-500">平米</span>
                    </div>
                  </FormItem>
                  <FormItem label="房屋价值">
                    <div className="flex items-center gap-2">
                      <input type="text" name="houseValue" value={formData.houseValue || ''} onChange={handleInputChange} placeholder="请输入" className="w-[180px] h-10 border border-gray-200 rounded px-3 outline-none text-center" />
                      <span className="text-gray-500">万元</span>
                    </div>
                  </FormItem>
                  <FormItem label="入住时间">
                    <input type="date" name="checkInDate" value={formData.checkInDate || ''} onChange={handleInputChange} className="w-[190px] h-10 border border-gray-200 rounded px-3 outline-none focus:border-[#4F81BD] bg-white" />
                  </FormItem>
                </div>
                <FormItem label="房屋情况">
                  <RadioGroup name="houseType" options={formConfig.houseType || []} value={formData.houseType} onChange={(v) => handleRadioChange('houseType', v)} />
                </FormItem>
                <FormItem label="居住人群">
                  <CheckboxGroup name="residents" options={formConfig.residents || []} selected={formData.residents || []} onChange={(v) => handleCheckboxChange('residents', v)} />
                </FormItem>
                <FormItem label="房屋用途">
                  <CheckboxGroup name="usage" options={formConfig.usage || []} selected={formData.usage || []} onChange={(v) => handleCheckboxChange('usage', v)} />
                </FormItem>
              </div>

              <div className="space-y-8 border-t border-gray-100 pt-10">
                <h3 className="text-gray-800 font-bold text-lg">工地</h3>
                <div className="flex items-center">
                  <span className="w-24 text-right text-gray-500 font-medium text-[15px] shrink-0">装修阶段</span>
                  <div className="ml-4">
                    <RadioGroup 
                      name="renovationStage" 
                      options={formConfig.renovationStage || []} 
                      value={formData.renovationStage} 
                      onChange={(v) => handleRadioChange('renovationStage', v)} 
                      activeClass="text-[#00A0E9]" 
                    />
                  </div>
                </div>
                
                <div className="space-y-6">
                  <div className="flex items-center gap-16 pl-24">
                    <div className="flex items-center gap-4">
                      <span className="text-gray-800 text-[15px] font-medium w-16 text-right">阶段详情</span>
                      <div 
                        onClick={() => openPicker('detail', '阶段详情', (formConfig.renovationDetails || []).map((d: any) => d.label), formData.renovationDetail || '')} 
                        className="w-[200px] h-11 border border-gray-200 rounded px-4 flex items-center justify-center cursor-pointer bg-white group hover:border-[#4F81BD]"
                      >
                        <span className={formData.renovationDetail ? 'text-gray-800' : 'text-gray-300'}>{formData.renovationDetail || '请选择'}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-gray-800 text-[15px] font-medium w-20 text-right">{formData.renovationStage === '开工前' ? '开工时间' : '用砖时间'}</span>
                      <input 
                        type="date" 
                        value={formData.renovationStage === '开工前' ? (formData.constructionStartDate || '') : (formData.tilingDate || '')} 
                        onChange={(e) => setFormData((p: any) => ({ ...p, [formData.renovationStage === '开工前' ? 'constructionStartDate' : 'tilingDate']: e.target.value }))} 
                        className="w-[200px] h-11 border border-gray-200 rounded px-4 outline-none bg-white focus:border-[#4F81BD]" 
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-4 pl-24">
                    <span className="text-gray-800 text-[15px] font-medium w-16 text-right">施工公司</span>
                    <input type="text" name="constructionCompany" value={formData.constructionCompany || ''} onChange={handleInputChange} placeholder="请输入施工公司名称" className="flex-1 h-11 border border-gray-200 rounded px-4 outline-none focus:border-[#4F81BD]" />
                  </div>
                </div>

                <div className="space-y-6 pt-10 border-t border-gray-50">
                  <h4 className="font-bold text-gray-700 text-[15px] mb-4">其他材料选了什么品牌？</h4>
                  <div className="flex gap-4">
                    <span className="w-24 text-right text-gray-500 shrink-0 text-[14px] pt-4 font-medium">描述</span>
                    <textarea 
                      name="otherMaterialsDesc" 
                      value={formData.otherMaterialsDesc || ''} 
                      onChange={handleInputChange} 
                      placeholder="其他材料品牌、颜色、规格..." 
                      className="flex-1 h-36 border border-gray-200 rounded-lg p-5 outline-none resize-none focus:border-[#4F81BD] placeholder:text-gray-300 text-[14px] bg-white shadow-sm" 
                    />
                  </div>
                  <div className="flex gap-4">
                    <span className="w-24 text-right text-gray-500 shrink-0 text-[14px] pt-12 font-medium">图片</span>
                    <div className="flex-1">
                      <CustomImageUploader 
                        images={formData.otherMaterialsImages || []} 
                        onChange={(imgs) => setFormData((p: any) => ({ ...p, otherMaterialsImages: imgs }))} 
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 客户喜好 */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-100">
          <div className="bg-[#EEEEEE] px-6 py-2 border-b border-gray-200 flex justify-between items-center cursor-pointer" onClick={() => toggleSection('preferences')}>
            <h2 className="text-base font-bold text-gray-700">客户喜好</h2>
            {sections.preferences ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </div>
          {sections.preferences && (
            <div className="p-8 space-y-12">
              <div className="flex justify-between items-center">
                <h3 className="text-gray-800 font-bold text-base">客户喜欢的图片</h3>
                <button onClick={addPreferenceSpace} className="flex items-center gap-1 border border-[#4F81BD] text-[#4F81BD] px-6 py-2 rounded-md text-sm font-bold active:bg-blue-50 transition-colors">
                  <Plus size={18} strokeWidth={3} className="mr-1" /> 添加空间
                </button>
              </div>

              <div className="space-y-0">
                {(formData.preferences || []).map((pref: any, idx: number) => (
                  <div key={pref.id} className="py-10 space-y-8 relative border-b border-dashed border-gray-300 last:border-0">
                    <button 
                      className="absolute top-2 right-0 text-gray-300 hover:text-red-500 transition-colors" 
                      onClick={() => setFormData((p: any) => ({ ...p, preferences: (p.preferences || []).filter((it: any) => it.id !== pref.id) }))}
                    >
                      <X size={24}/>
                    </button>

                    <div className="flex items-center gap-16 pl-4">
                      <div className="flex items-center gap-6">
                        <span className="text-gray-500 text-sm font-medium w-12 text-right">空间</span>
                        <div 
                          onClick={() => { setActivePrefIndex(idx); openPicker('space', '选择空间', (formConfig.spaces || []).map((s: any) => s.label), pref.space); }} 
                          className="w-[220px] h-10 border border-gray-200 rounded px-3 flex items-center justify-center cursor-pointer bg-white hover:border-[#4F81BD] text-[14px]"
                        >
                          <span className={pref.space ? 'text-gray-700' : 'text-gray-300'}>{pref.space || '请选择'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 pl-4">
                      <span className="w-20 text-right text-gray-500 text-sm font-medium shrink-0">需求记录</span>
                      <input 
                        type="text"
                        value={pref.requirement || ''} 
                        onChange={(e) => {
                          const next = [...(formData.preferences || [])];
                          next[idx].requirement = e.target.value;
                          setFormData((p: any) => ({ ...p, preferences: next }));
                        }} 
                        placeholder="请输入需求内容" 
                        className="flex-1 h-12 border border-gray-200 rounded px-4 outline-none bg-white focus:border-[#4F81BD] placeholder:text-gray-300 text-[14px]" 
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* 犹豫和不喜欢的图片 */}
              <div className="space-y-10 pt-6">
                <div className="flex gap-4">
                  <span className="w-24 text-right text-gray-500 shrink-0 text-[14px] pt-10 font-medium">客户犹豫的图片</span>
                  <div className="flex-1">
                    <CustomImageUploader 
                      images={formData.hesitantImages || []} 
                      onChange={(imgs) => setFormData((p: any) => ({ ...p, hesitantImages: imgs }))} 
                    />
                  </div>
                </div>
                <div className="flex gap-4">
                  <span className="w-24 text-right text-gray-500 shrink-0 text-[14px] pt-10 font-medium">客户不喜欢的图片</span>
                  <div className="flex-1">
                    <CustomImageUploader 
                      images={formData.dislikedImages || []} 
                      onChange={(imgs) => setFormData((p: any) => ({ ...p, dislikedImages: imgs }))} 
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <CustomPicker 
        visible={pickerState.type !== null}
        title={pickerState.title}
        options={pickerState.options || []}
        value={pickerState.value}
        onConfirm={handlePickerConfirm}
        onClose={() => setPickerState(p => ({ ...p, type: null }))}
      />
    </div>
  );
};

// 工具子组件
const FormItem: React.FC<{ label: string, children: React.ReactNode, required?: boolean, vertical?: boolean }> = ({ label, children, required, vertical }) => {
  return (
    <div className={`flex ${vertical ? 'flex-col gap-3' : 'items-center gap-4'}`}>
      <div className={`flex items-center gap-1 ${vertical ? '' : 'w-24 justify-end'} shrink-0`}>
        {required && <span className="text-red-500 font-bold ml-[-12px]">*</span>}
        <span className="text-gray-500 font-medium whitespace-nowrap text-[14px]">{label}</span>
      </div>
      <div className="flex-1">{children}</div>
    </div>
  );
};

const RadioGroup: React.FC<{ name: string, options: string[], value: string, onChange: (val: string) => void, activeClass?: string }> = ({ name, options, value, onChange, activeClass = "text-[#4F81BD]" }) => {
  return (
    <div className="flex items-center gap-10 flex-wrap">
      {(options || []).map((opt, idx) => (
        <label key={idx} className="flex items-center gap-3 cursor-pointer group">
          <div className={`w-[20px] h-[20px] rounded-full border flex items-center justify-center transition-all ${value === opt ? 'border-[#4F81BD]' : 'border-gray-300 bg-white group-hover:border-[#4F81BD]'}`}>
            {value === opt && <div className="w-[12px] h-[12px] rounded-full bg-[#4F81BD]" />}
          </div>
          <input type="radio" name={name} checked={value === opt} onChange={() => onChange(opt)} className="hidden" />
          <span className={`text-[15px] ${value === opt ? `${activeClass} font-bold` : 'text-gray-700'}`}>{opt}</span>
        </label>
      ))}
    </div>
  );
};

const CheckboxGroup: React.FC<{ name: string, options: string[], selected: string[], onChange: (val: string) => void }> = ({ name, options, selected, onChange }) => {
  return (
    <div className="flex items-center gap-10 flex-wrap">
      {(options || []).map((opt, idx) => (
        <label key={idx} className="flex items-center gap-3 cursor-pointer group">
          <div className={`w-[20px] h-[20px] rounded-[4px] border flex items-center justify-center transition-all ${(selected || []).includes(opt) ? 'border-[#4F81BD] bg-[#4F81BD]' : 'border-gray-300 bg-white'}`}>
            {(selected || []).includes(opt) && <Check size={14} className="text-white" strokeWidth={4} />}
          </div>
          <input type="checkbox" name={name} checked={(selected || []).includes(opt)} onChange={() => onChange(opt)} className="hidden" />
          <span className={`text-[15px] ${(selected || []).includes(opt) ? 'text-[#4F81BD] font-bold' : 'text-gray-700'}`}>{opt}</span>
        </label>
      ))}
    </div>
  );
};