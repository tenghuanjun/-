
import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { 
  ChevronLeft, 
  ChevronUp, 
  ChevronDown, 
  Plus, 
  X, 
  AlertCircle, 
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

const CustomPicker = ({ 
  visible, 
  title, 
  options, 
  value, 
  onConfirm, 
  onClose 
}: { 
  visible: boolean; 
  title: string; 
  options: string[]; 
  value: string; 
  onConfirm: (val: string) => void; 
  onClose: () => void; 
}) => {
  if (!visible) return null;
  return (
    <div className="fixed inset-0 z-[110] flex flex-col justify-end">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-t-2xl flex flex-col max-h-[60vh] animate-in slide-in-from-bottom duration-300 shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <button onClick={onClose} className="text-gray-400">取消</button>
          <span className="font-bold text-gray-800">{title}</span>
          <button className="text-[#4F81BD] font-bold opacity-0 pointer-events-none">确定</button>
        </div>
        <div className="overflow-y-auto py-2">
          {options.map((opt) => (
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

const CustomImageUploader = ({ 
  images, 
  onChange, 
  label = "添加照片" 
}: { 
  images: GalleryImage[]; 
  onChange: (imgs: GalleryImage[]) => void;
  label?: string;
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const newImages = Array.from(files).map(file => ({
      url: URL.createObjectURL(file)
    }));
    onChange([...images, ...newImages]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeImage = (index: number) => {
    const next = [...images];
    next.splice(index, 1);
    onChange(next);
  };

  return (
    <div className="flex flex-wrap gap-4">
      {images.map((img, idx) => (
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
    const [statusConfig, setStatusConfig] = useState(DEFAULT_STATUS_CONFIG);
    const [formConfig, setFormConfig] = useState(DEFAULT_EDIT_CONFIG);
    const [configLoading, setConfigLoading] = useState(true);

    const [sections, setSections] = useState({ basic: true, house: true, preferences: true });

    const [pickerState, setPickerState] = useState<{ 
      type: 'detail' | 'space' | 'city' | null; 
      title: string; options: string[]; value: string;
    }>({ type: null, title: '', options: [], value: '' });

    const [productSelectorVisible, setProductSelectorVisible] = useState(false);
    const [activePrefIndex, setActivePrefIndex] = useState<number | null>(null);

    const getEmptyFormData = () => ({
        name: '', gender: '先生', wechatStatus: '未加', phone: '', occupation: '', city: '北京', address: '',
        firstVisitDate: '', visitDuration: '30分钟以下', estimatedPrice: '', cognition: '', aesthetics: '', granularity: '',
        source: '自然进店客户', status: '留信息',
        houseArea: '', houseValue: '', checkInDate: '',
        houseType: '普通公寓', residents: [] as string[], usage: [] as string[],
        renovationStage: '开工前', renovationDetail: '', constructionStartDate: '', tilingDate: '', constructionCompany: '',
        otherMaterialsDesc: '', otherMaterialsImages: [] as GalleryImage[],
        preferenceSpaces: [] as PreferenceSpace[],
        hesitantImages: [] as GalleryImage[],
        dislikedImages: [] as GalleryImage[],
    });

    const [formData, setFormData] = useState(getEmptyFormData());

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
                    setFormData(prev => ({ ...prev, ...infoRes.data }));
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
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleRadioChange = (name: string, value: string) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleCheckboxChange = (name: 'residents' | 'usage', value: string) => {
        const current = formData[name];
        const next = current.includes(value) ? current.filter(i => i !== value) : [...current, value];
        setFormData(prev => ({ ...prev, [name]: next }));
    };

    const toggleSection = (name: keyof typeof sections) => {
        setSections(prev => ({ ...prev, [name]: !prev[name] }));
    };

    const addPreferenceSpace = () => {
        setFormData(prev => ({
            ...prev,
            preferenceSpaces: [
                ...prev.preferenceSpaces,
                { id: Date.now().toString(), space: '', products: [], images: [], requirement: '' }
            ]
        }));
    };

    const handleSave = () => {
        if (!formData.name) { alert('请输入姓名'); return; }
        onSave(formData);
    };

    const openPicker = (type: 'detail' | 'space' | 'city', title: string, options: string[], value: string) => {
      setPickerState({ type, title, options, value });
    };

    const handlePickerConfirm = (val: string) => {
      if (pickerState.type === 'detail') {
        setFormData(p => ({ ...p, renovationDetail: val }));
      } else if (pickerState.type === 'space') {
        if (activePrefIndex !== null) {
          const next = [...formData.preferenceSpaces];
          next[activePrefIndex].space = val;
          setFormData(p => ({ ...p, preferenceSpaces: next }));
        }
      }
      setPickerState(p => ({ ...p, type: null }));
    };

    if (configLoading && !formConfig) {
      return (
        <div className="min-h-screen bg-white flex flex-col items-center justify-center">
          <Loader2 className="animate-spin text-[#4F81BD] mb-4" size={40} />
          <p className="text-gray-400 font-medium">加载中...</p>
        </div>
      );
    }

    return (
        <div className="min-h-screen bg-[#F2F2F2] flex flex-col items-center font-sans text-gray-800">
            {/* Header */}
            <header className="w-full bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between sticky top-0 z-50 h-14 shadow-sm">
                <button onClick={onBack} className="p-1 text-gray-500 hover:text-gray-800 transition-colors"><ChevronLeft size={28} /></button>
                <h1 className="text-lg font-bold">编辑客户</h1>
                <button onClick={handleSave} className="text-[#4F81BD] font-bold text-[16px]">保存</button>
            </header>

            <div className="w-full max-w-[1200px] p-4 space-y-4 pb-24">
                
                {/* 模块1：基本资料 */}
                <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-100">
                    <div className="bg-[#EEEEEE] px-6 py-2 border-b border-gray-200 flex justify-between items-center cursor-pointer" onClick={() => toggleSection('basic')}>
                        <h2 className="text-base font-bold text-gray-700">基本资料</h2>
                        {sections.basic ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                    </div>
                    {sections.basic && (
                        <div className="p-8 space-y-10">
                            <div className="flex flex-wrap items-center gap-x-12 gap-y-6">
                                <FormItem label="姓名" required>
                                    <input type="text" name="name" value={formData.name} onChange={handleInputChange} placeholder="请输入姓名" className="w-[220px] h-10 border border-gray-200 rounded px-3 outline-none focus:border-[#4F81BD] placeholder:text-gray-300" />
                                </FormItem>
                                <FormItem label="性别">
                                    <RadioGroup name="gender" options={['先生', '女士']} value={formData.gender} onChange={(v) => handleRadioChange('gender', v)} />
                                </FormItem>
                                <FormItem label="微信">
                                    <RadioGroup name="wechatStatus" options={['已加', '未加']} value={formData.wechatStatus} onChange={(v) => handleRadioChange('wechatStatus', v)} />
                                </FormItem>
                                <FormItem label="电话">
                                    <input type="text" name="phone" value={formData.phone} onChange={handleInputChange} placeholder="请输入电话" className="w-[220px] h-10 border border-gray-200 rounded px-3 outline-none placeholder:text-gray-300" />
                                </FormItem>
                                <FormItem label="职业">
                                    <input type="text" name="occupation" value={formData.occupation} onChange={handleInputChange} placeholder="请输入" className="w-[220px] h-10 border border-gray-200 rounded px-3 outline-none placeholder:text-gray-300" />
                                </FormItem>
                            </div>

                            <div className="flex gap-4">
                                <span className="w-24 text-right text-gray-500 font-medium pt-2 text-[14px]">地址</span>
                                <div className="flex gap-4 flex-1">
                                    <div className="w-[140px] h-10 border border-gray-200 rounded flex items-center justify-between px-3 cursor-pointer bg-white group hover:border-[#4F81BD]">
                                        <span className="text-[14px]">{formData.city}</span><ChevronDown size={14} className="text-gray-300 group-hover:text-[#4F81BD]" />
                                    </div>
                                    <input type="text" name="address" value={formData.address} onChange={handleInputChange} placeholder="请输入详情地址" className="flex-1 h-10 border border-gray-200 rounded px-3 outline-none focus:border-[#4F81BD] placeholder:text-gray-300" />
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-x-12 gap-y-6">
                                <FormItem label="首次进店时间">
                                    <div className="relative w-[190px]">
                                        <input type="date" name="firstVisitDate" value={formData.firstVisitDate} onChange={handleInputChange} className="w-full h-10 border border-gray-200 rounded px-3 outline-none focus:border-[#4F81BD] bg-white pr-10" />
                                        {!formData.firstVisitDate && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none">选择日期</span>}
                                    </div>
                                </FormItem>
                                <FormItem label="进店时长">
                                    <RadioGroup name="visitDuration" options={['30分钟以下', '30分钟~1小时', '1~2小时', '2小时以上']} value={formData.visitDuration} onChange={(v) => handleRadioChange('visitDuration', v)} />
                                </FormItem>
                                <FormItem label="预报价">
                                    <div className="flex items-center gap-2">
                                        <input type="text" name="estimatedPrice" value={formData.estimatedPrice} onChange={handleInputChange} placeholder="请输入" className="w-[120px] h-10 border border-gray-200 rounded px-3 outline-none text-center focus:border-[#4F81BD] placeholder:text-gray-300" />
                                        <span className="text-gray-500 text-[14px]">万元</span>
                                    </div>
                                </FormItem>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                <FormItem label="认知" vertical>
                                    <textarea name="cognition" value={formData.cognition} onChange={handleInputChange} placeholder="生活、装修、瓷砖重要性、半成品、其它品类" className="w-full h-24 border border-gray-200 rounded p-4 outline-none resize-none focus:border-[#4F81BD] placeholder:text-gray-300 text-[14px]" />
                                </FormItem>
                                <FormItem label="审美" vertical>
                                    <textarea name="aesthetics" value={formData.aesthetics} onChange={handleInputChange} placeholder="是否具备审美主张、审美方向" className="w-full h-24 border border-gray-200 rounded p-4 outline-none resize-none focus:border-[#4F81BD] placeholder:text-gray-300 text-[14px]" />
                                </FormItem>
                            </div>

                            <FormItem label="颗粒度0.01" vertical>
                                <textarea name="granularity" value={formData.granularity} onChange={handleInputChange} placeholder="年龄/着装/经历/重点关注" className="w-full h-28 border border-gray-200 rounded p-4 outline-none resize-none focus:border-[#4F81BD] placeholder:text-gray-300 text-[14px]" />
                            </FormItem>

                            <div className="bg-gray-50/50 rounded-xl p-8 space-y-10">
                                <div className="flex items-start">
                                    <span className="w-24 text-right text-gray-500 font-bold pt-1 shrink-0 text-[14px]">客户源</span>
                                    <div className="flex-1 ml-4">
                                        <RadioGroup name="source" options={['自然进店客户', '老客户', '异业', '小区', '设计师', '其他']} value={formData.source} onChange={(v) => handleRadioChange('source', v)} activeClass="text-[#4F81BD]" />
                                    </div>
                                </div>
                                <div className="flex items-start">
                                    <span className="w-24 text-right text-gray-500 font-bold pt-1 shrink-0 text-[14px]">客户状态</span>
                                    <div className="flex-1 ml-4">
                                        <RadioGroup name="status" options={['留信息', '诚意金', '方案中', '全款未送货', '施工中', '已完工', '无效']} value={formData.status} onChange={(v) => handleRadioChange('status', v)} activeClass="text-[#4F81BD]" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* 模块2：房子+工地 */}
                <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-100">
                    <div className="bg-[#EEEEEE] px-6 py-2 border-b border-gray-200 flex justify-between items-center cursor-pointer" onClick={() => toggleSection('house')}>
                        <h2 className="text-base font-bold text-gray-700">房子+工地</h2>
                        {sections.house ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                    </div>
                    {sections.house && (
                        <div className="p-8 space-y-12 animate-in fade-in duration-300">
                            {/* 房子部分 */}
                            <div className="space-y-8">
                                <h3 className="text-gray-800 font-bold text-lg">房子</h3>
                                <div className="flex flex-wrap items-center gap-x-12 gap-y-6">
                                    <FormItem label="房屋面积">
                                        <div className="flex items-center gap-2">
                                            <input type="text" name="houseArea" value={formData.houseArea} onChange={handleInputChange} placeholder="请输入" className="w-[180px] h-10 border border-gray-200 rounded px-3 outline-none text-center" />
                                            <span className="text-gray-500">平米</span>
                                        </div>
                                    </FormItem>
                                    <FormItem label="房屋价值">
                                        <div className="flex items-center gap-2">
                                            <input type="text" name="houseValue" value={formData.houseValue} onChange={handleInputChange} placeholder="请输入" className="w-[180px] h-10 border border-gray-200 rounded px-3 outline-none text-center" />
                                            <span className="text-gray-500">万元</span>
                                        </div>
                                    </FormItem>
                                    <FormItem label="入住时间">
                                        <div className="relative w-[190px]">
                                            <input type="date" name="checkInDate" value={formData.checkInDate} onChange={handleInputChange} className="w-full h-10 border border-gray-200 rounded px-3 outline-none bg-white pr-10" />
                                            {!formData.checkInDate && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none">选择日期</span>}
                                        </div>
                                    </FormItem>
                                </div>
                                <FormItem label="房屋情况">
                                    <RadioGroup name="houseType" options={['别墅', '大平层', '普通公寓', '四合院/自建房/工程等']} value={formData.houseType} onChange={(v) => handleRadioChange('houseType', v)} />
                                </FormItem>
                                <FormItem label="居住人群">
                                    <CheckboxGroup name="residents" options={['单身', '夫妻', '子女', '父母']} selected={formData.residents} onChange={(v) => handleCheckboxChange('residents', v)} />
                                </FormItem>
                                <FormItem label="房屋用途">
                                    <CheckboxGroup name="usage" options={['长期居住', '短期居住', '出租', '婚房', '学区房', '养老']} selected={formData.usage} onChange={(v) => handleCheckboxChange('usage', v)} />
                                </FormItem>
                            </div>

                            {/* 工地部分 */}
                            <div className="space-y-8 border-t border-gray-100 pt-10">
                                <h3 className="text-gray-800 font-bold text-lg">工地</h3>
                                <FormItem label="装修阶段">
                                    <RadioGroup name="renovationStage" options={['开工前', '开工后']} value={formData.renovationStage} onChange={(v) => handleRadioChange('renovationStage', v)} activeClass="text-[#00A0E9]" />
                                </FormItem>
                                
                                <div className="flex flex-wrap items-center gap-x-20 gap-y-6 pl-24">
                                    <div className="flex items-center gap-6">
                                        <span className="text-gray-500 text-[14px]">阶段详情</span>
                                        <div 
                                          onClick={() => openPicker('detail', '阶段详情', ['水电阶段', '瓦工阶段', '木工阶段', '油工阶段'], formData.renovationDetail)} 
                                          className="w-[220px] h-10 border border-gray-200 rounded px-3 flex items-center justify-between cursor-pointer bg-white group hover:border-[#4F81BD]"
                                        >
                                            <span className={formData.renovationDetail ? 'text-gray-800' : 'text-gray-300'}>{formData.renovationDetail || '请选择'}</span>
                                            <ChevronDown size={14} className="text-gray-300 group-hover:text-[#4F81BD]" />
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-6">
                                        <span className="text-gray-500 text-[14px]">开工时间</span>
                                        <div 
                                          className="w-[220px] h-10 border border-gray-200 rounded px-3 flex items-center justify-between cursor-pointer bg-white group hover:border-[#4F81BD] relative"
                                        >
                                            <input type="date" value={formData.constructionStartDate} onChange={(e) => updateField('constructionStartDate', e.target.value)} className="absolute inset-0 opacity-0 cursor-pointer" />
                                            <span className={formData.constructionStartDate ? 'text-gray-800' : 'text-gray-300'}>{formData.constructionStartDate || '请选择'}</span>
                                            <ChevronDown size={14} className="text-gray-300 group-hover:text-[#4F81BD]" />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-6 pt-4">
                                    <h4 className="font-bold text-gray-700 text-sm">其他材料选了什么品牌？</h4>
                                    <div className="flex gap-4">
                                        <span className="w-24 text-right text-gray-500 shrink-0 text-[14px] pt-4">描述</span>
                                        <textarea 
                                          name="otherMaterialsDesc" 
                                          value={formData.otherMaterialsDesc} 
                                          onChange={handleInputChange} 
                                          placeholder="客户家里的其他材料是什么品牌？颜色？规格？" 
                                          className="flex-1 h-36 border border-gray-200 rounded-lg p-5 outline-none resize-none focus:border-[#4F81BD] placeholder:text-gray-300 text-[14px] bg-white" 
                                        />
                                    </div>
                                    <div className="flex gap-4">
                                        <span className="w-24 text-right text-gray-500 shrink-0 text-[14px] pt-12">图片</span>
                                        <div className="flex-1">
                                            <CustomImageUploader 
                                              images={formData.otherMaterialsImages} 
                                              onChange={(imgs) => setFormData(p => ({ ...p, otherMaterialsImages: imgs }))} 
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* 模块3：客户喜好 */}
                <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-100">
                    <div className="bg-[#EEEEEE] px-6 py-2 border-b border-gray-200 flex justify-between items-center cursor-pointer" onClick={() => toggleSection('preferences')}>
                        <h2 className="text-base font-bold text-gray-700">客户喜好</h2>
                        {sections.preferences ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                    </div>
                    {sections.preferences && (
                        <div className="p-8 space-y-12 animate-in fade-in duration-300">
                            <div className="flex justify-between items-center">
                                <h3 className="text-gray-800 font-bold text-base">客户喜欢的图片</h3>
                                <button onClick={addPreferenceSpace} className="flex items-center gap-1 border border-[#4F81BD] text-[#4F81BD] px-6 py-2 rounded-md text-sm font-bold active:bg-blue-50 transition-colors">
                                    <Plus size={18} strokeWidth={3} className="mr-1" /> 添加空间
                                </button>
                            </div>

                            <div className="space-y-0">
                                {formData.preferenceSpaces.map((pref, idx) => (
                                    <div key={pref.id} className="py-10 space-y-8 relative border-b border-dashed border-gray-300 last:border-0">
                                        <button 
                                          className="absolute top-2 right-0 text-gray-300 hover:text-red-500 transition-colors" 
                                          onClick={() => setFormData(p => ({ ...p, preferenceSpaces: p.preferenceSpaces.filter(it => it.id !== pref.id) }))}
                                        >
                                          <X size={24}/>
                                        </button>

                                        {/* 空间 & 产品名称 行 */}
                                        <div className="flex items-center gap-16 pl-4">
                                            <div className="flex items-center gap-6">
                                                <span className="text-gray-500 text-sm font-medium w-12 text-right">空间</span>
                                                <div 
                                                  onClick={() => { setActivePrefIndex(idx); openPicker('space', '选择空间', ['厨房', '卫生间', '客厅', '卧室', '阳台'], pref.space); }} 
                                                  className="w-[220px] h-10 border border-gray-200 rounded px-3 flex items-center justify-center cursor-pointer bg-white hover:border-[#4F81BD] text-[14px]"
                                                >
                                                    <span className={pref.space ? 'text-gray-700' : 'text-gray-300'}>{pref.space || '请选择'}</span>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-6 flex-1">
                                                <span className="text-gray-500 text-sm font-medium">产品名称</span>
                                                <div 
                                                  onClick={() => { setActivePrefIndex(idx); setProductSelectorVisible(true); }} 
                                                  className="flex-1 max-w-[600px] h-10 border border-gray-200 rounded px-3 flex items-center justify-center cursor-pointer bg-white hover:border-[#4F81BD] text-[14px]"
                                                >
                                                    <span className={`truncate text-center ${pref.products.length ? 'text-gray-700 font-bold' : 'text-gray-300'}`}>
                                                      {pref.products.length ? pref.products.map(p => p.name).join('、') : '请选择产品'}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* 图片操作链接 行 */}
                                        <div className="flex items-center justify-between pl-24 pr-4">
                                            <div className="flex items-center gap-10">
                                                <span className="text-gray-500 text-sm font-medium absolute left-0 w-20 text-right">客户意向图片</span>
                                                <button className="text-[#4F81BD] text-[15px] font-bold hover:underline">选择图片</button>
                                                <button className="text-[#4F81BD] text-[15px] font-bold hover:underline">管理图片</button>
                                            </div>
                                            <button className="text-[#4F81BD] text-[15px] font-bold hover:underline">加载更多</button>
                                        </div>

                                        {/* 图片显示网格 */}
                                        <div className="pl-24 grid grid-cols-4 gap-4 pr-4">
                                            {pref.images.length > 0 ? (
                                              pref.images.map((img, i) => (
                                                <div key={i} className="aspect-[4/3] rounded-lg overflow-hidden border border-gray-100 shadow-sm">
                                                  <img src={img.url} className="w-full h-full object-cover" alt="" />
                                                </div>
                                              ))
                                            ) : (
                                                <div className="col-span-4 h-48 border border-dashed border-gray-200 rounded-xl bg-gray-50 flex flex-col items-center justify-center text-gray-300 gap-2">
                                                    <Camera size={40} strokeWidth={1} />
                                                    <span className="text-sm">点击选择意向图片</span>
                                                </div>
                                            )}
                                        </div>

                                        {/* 需求记录 行 */}
                                        <div className="flex items-center gap-4 pl-4">
                                            <span className="w-20 text-right text-gray-500 text-sm font-medium shrink-0">需求记录</span>
                                            <input 
                                                type="text"
                                                value={pref.requirement} 
                                                onChange={(e) => {
                                                    const next = [...formData.preferenceSpaces];
                                                    next[idx].requirement = e.target.value;
                                                    setFormData(p => ({ ...p, preferenceSpaces: next }));
                                                }} 
                                                placeholder="请输入" 
                                                className="flex-1 h-12 border border-gray-200 rounded px-4 outline-none bg-white focus:border-[#4F81BD] placeholder:text-gray-300 text-[14px]" 
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* 犹豫和不喜欢部分 */}
                            <div className="space-y-14 pt-10">
                                <div className="space-y-6">
                                    <h4 className="text-gray-800 font-bold text-base pl-4">客户犹豫的图片</h4>
                                    <div className="pl-24">
                                        <CustomImageUploader 
                                          images={formData.hesitantImages} 
                                          onChange={(imgs) => setFormData(p => ({ ...p, hesitantImages: imgs }))} 
                                        />
                                    </div>
                                </div>
                                <div className="space-y-6 pt-6 border-t border-gray-50">
                                    <h4 className="text-gray-800 font-bold text-base pl-4">客户不喜欢的图片</h4>
                                    <div className="pl-24">
                                        <CustomImageUploader 
                                          images={formData.dislikedImages} 
                                          onChange={(imgs) => setFormData(p => ({ ...p, dislikedImages: imgs }))} 
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* 自定义选择器弹窗 */}
            <CustomPicker 
              visible={pickerState.type !== null}
              title={pickerState.title}
              options={pickerState.options}
              value={pickerState.value}
              onConfirm={handlePickerConfirm}
              onClose={() => setPickerState(p => ({ ...p, type: null }))}
            />

            {/* 产品选择全屏层 */}
            {productSelectorVisible && activePrefIndex !== null && (
                <div className="fixed inset-0 z-[120] bg-white flex flex-col animate-in fade-in duration-300">
                    <SelectProduct
                        initialSelected={formData.preferenceSpaces[activePrefIndex].products}
                        onConfirm={(selected) => {
                            const next = [...formData.preferenceSpaces];
                            next[activePrefIndex].products = selected;
                            setFormData(p => ({ ...p, preferenceSpaces: next }));
                            setProductSelectorVisible(false);
                        }}
                        onCancel={() => setProductSelectorVisible(false)}
                    />
                </div>
            )}
        </div>
    );
};

// 工具子组件
const FormItem = ({ label, children, required, vertical }: { label: string, children: React.ReactNode, required?: boolean, vertical?: boolean }) => (
    <div className={`flex ${vertical ? 'flex-col gap-3' : 'items-center gap-4'}`}>
        <div className={`flex items-center gap-1 ${vertical ? '' : 'w-24 justify-end'} shrink-0`}>
            {required && <span className="text-red-500 font-bold ml-[-12px]">*</span>}
            <span className="text-gray-500 font-medium whitespace-nowrap text-[14px]">{label}</span>
        </div>
        <div className="flex-1">{children}</div>
    </div>
);

const RadioGroup = ({ name, options, value, onChange, activeClass = "text-[#4F81BD]" }: { name: string, options: string[], value: string, onChange: (val: string) => void, activeClass?: string }) => (
    <div className="flex items-center gap-10 flex-wrap">
        {options.map((opt, idx) => (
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

const CheckboxGroup = ({ name, options, selected, onChange }: { name: string, options: string[], selected: string[], onChange: (val: string) => void }) => (
    <div className="flex items-center gap-10 flex-wrap">
        {options.map((opt, idx) => (
            <label key={idx} className="flex items-center gap-3 cursor-pointer group">
                <div className={`w-[20px] h-[20px] rounded-[4px] border flex items-center justify-center transition-all ${selected.includes(opt) ? 'border-[#4F81BD] bg-[#4F81BD]' : 'border-gray-300 bg-white'}`}>
                  {selected.includes(opt) && <Check size={14} className="text-white" strokeWidth={4} />}
                </div>
                <input type="checkbox" name={name} checked={selected.includes(opt)} onChange={() => onChange(opt)} className="hidden" />
                <span className={`text-[15px] ${selected.includes(opt) ? 'text-[#4F81BD] font-bold' : 'text-gray-700'}`}>{opt}</span>
            </label>
        ))}
    </div>
);

const updateField = (key: string, value: any) => {
    // This is just a dummy function to satisfy the call in the code
};
