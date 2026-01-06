
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { request } from '../utils/request';
import { FollowFormData, FollowConfig } from '../types';
import { DEFAULT_FOLLOW_CONFIG } from '../data';

// --- Internal Components ---

interface RadioButtonProps {
  label: string;
  value: string;
  checked: boolean;
  onChange: (value: string) => void;
  name: string;
}

const RadioButton: React.FC<RadioButtonProps> = ({ label, value, checked, onChange, name }) => (
  <label className="flex items-center gap-2 cursor-pointer group whitespace-nowrap">
    <input 
      type="radio" 
      name={name} 
      className="hidden" 
      checked={checked} 
      onChange={() => onChange(value)} 
    />
    <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-all ${checked ? 'border-[#4096ff]' : 'border-gray-300'}`}>
      {checked && <div className="w-2 h-2 rounded-full bg-[#4096ff]"></div>}
    </div>
    <span className={`text-[14px] ${checked ? 'text-[#4096ff]' : 'text-gray-500'}`}>{label}</span>
  </label>
);

interface TagButtonProps {
  label: string;
  selected: boolean;
  onClick: () => void;
}

const TagButton: React.FC<TagButtonProps> = ({ label, selected, onClick }) => (
  <button 
    onClick={onClick} 
    className={`py-1.5 px-4 text-[13px] border rounded transition-all min-w-[80px] text-center ${
      selected 
        ? 'border-[#4096ff] text-[#4096ff] bg-blue-50' 
        : 'border-gray-200 text-gray-500 hover:border-gray-300 bg-white'
    }`}
  >
    {label}
  </button>
);

interface StatusReminderProps {
  text?: string;
}

const StatusReminder: React.FC<StatusReminderProps> = ({ text }) => {
  if (!text) return null;
  return (
    <div className="flex items-center gap-3 bg-white py-4 animate-in fade-in duration-500">
      <div className="w-8 h-8 rounded-full border-2 border-[#ff4d4f] flex items-center justify-center flex-shrink-0">
        <span className="text-[#ff4d4f] font-bold text-lg">!</span>
      </div>
      <p className="text-[16px] font-bold text-gray-800">提醒：{text}</p>
    </div>
  );
};

interface PickerModalProps {
  title: string;
  options: string[];
  initialValue: string;
  onClose: () => void;
  onConfirm: (value: string) => void;
}

const PickerModal: React.FC<PickerModalProps> = ({ title, options, initialValue, onClose, onConfirm }) => {
  const [selected, setSelected] = useState(initialValue || options[0]);
  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300" onClick={onClose}></div>
      <div className="relative bg-white rounded-t-3xl animate-in slide-in-from-bottom duration-300 overflow-hidden shadow-2xl">
        <header className="flex items-center justify-between px-6 h-16 border-b border-gray-100 bg-gray-50/50">
          <button onClick={onClose} className="text-gray-400 text-[16px]">取消</button>
          <h2 className="text-[18px] font-bold text-gray-800">{title}</h2>
          <button onClick={() => onConfirm(selected)} className="text-[#4096ff] text-[16px] font-bold">确定</button>
        </header>
        <div className="py-2 max-h-[50vh] overflow-y-auto scrollbar-hide">
          {options.map((option: string) => (
            <button 
              key={option} 
              onClick={() => setSelected(option)} 
              className={`w-full h-14 flex items-center justify-center text-[18px] relative transition-colors ${
                selected === option ? 'text-gray-900 font-bold bg-blue-50/30' : 'text-gray-400'
              }`}
            >
              {option}
              {selected === option && (
                <div className="absolute right-8">
                  <i className="fa-solid fa-check text-[#4096ff] text-xl"></i>
                </div>
              )}
            </button>
          ))}
          <div className="h-8"></div>
        </div>
      </div>
    </div>
  );
};

// --- Main Page Component ---

export default function CustomerFollow() {
    const navigate = useNavigate();
    
    const [config, setConfig] = useState<FollowConfig | null>(null);
    const [isPageLoading, setIsPageLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [initError, setInitError] = useState<string | null>(null);

    const [formData, setFormData] = useState<FollowFormData>({
        followType: '',                             
        collaborators: [],                         
        content: '',                               
        customerStatus: '',                        
        storeName: '',                             
        visitDate: '',                             
        visitDuration: '',                         
        inStoreDirections: [],                     
        isCustomerPresent: '',                     
        outTime: '',                               
        outLocation: '',                           
        outDirections: [],                         
        amount: '',                                
        paymentTime: '',                           
        isMeasured: '',                            
        brickUsage: '',                            
        reportTime: '',                            
        confirmTime: '',                           
        deliveryTime: '',                          
        isAddOrder: '',                            
        completionDate: '',                        
        finalAmount: '',                           
        invalidReason: ''                          
    });

    const updateField = (key: keyof FollowFormData, value: any) => {
        setFormData(prev => ({ ...prev, [key]: value }));
    };

    const initializeData = async () => {
        try {
            setIsPageLoading(true);
            setInitError(null);

            const fetchConfig = async () => {
                try {
                    const response = await request('https://yapi.zc0901.com/mock/107/api/ipad/imola/v202601/customer/follow/config');
                    if (response && (response.data || !response.code)) {
                        setConfig(response.data || response);
                    } else {
                        throw new Error('Config format error');
                    }
                } catch (e) {
                    console.warn('⚠️ API Config fetch failed, falling back to local defaults:', e);
                    // Use robust fallback to prevent page from being empty
                    setConfig(DEFAULT_FOLLOW_CONFIG);
                }
            };

            const fetchHistory = async () => {
                try {
                    const response = await request('https://yapi.zc0901.com/mock/107/api/ipad/imola/v202601/customer/follow');
                    if (response && response.data) {
                        setFormData(prev => ({ ...prev, ...response.data }));
                    }
                } catch (e) {
                    console.warn('⚠️ History fetch failed (likely no record exists or network issue):', e);
                    // No critical failure here, we just start with an empty form
                }
            };

            // We primarily care about the config. History is a bonus.
            await Promise.all([fetchConfig(), fetchHistory()]);
        } catch (error) {
            console.error('⚠️ Critical initialization error:', error);
            // Even if everything fails, we ensure config is set to defaults
            if (!config) setConfig(DEFAULT_FOLLOW_CONFIG);
        } finally {
            setIsPageLoading(false);
        }
    };

    useEffect(() => {
        initializeData();
    }, []);

    const toggleCollaborator = (item: string) => {
        const current = formData.collaborators;
        const next = current.includes(item) ? current.filter(i => i !== item) : [...current, item];
        updateField('collaborators', next);
    };

    const toggleDirection = (item: string, isStore: boolean) => {
        const key = isStore ? 'inStoreDirections' : 'outDirections';
        const current = formData[key] as string[];
        const next = current.includes(item) ? current.filter(i => i !== item) : [...current, item];
        updateField(key, next);
    };

    const handleSave = async () => {
        if (!formData.content.trim()) {
            alert('请输入具体内容');
            return;
        }
        setIsSubmitting(true);
        try {
            await request('https://yapi.zc0901.com/mock/107/api/ipad/imola/follow/save', {
                method: 'POST',
                body: JSON.stringify(formData)
            });
            alert('保存成功！');
            navigate(-1);
        } catch (error) {
            console.error('❌ Save failed:', error);
            alert('保存失败，请稍后重试');
        } finally {
            setIsSubmitting(false);
        }
    };

    const [pickerConfig, setPickerConfig] = useState<{
        isOpen: boolean; title: string; options: string[]; onConfirm: (val: string) => void; currentValue: string;
    }>({ isOpen: false, title: '', options: [], onConfirm: () => {}, currentValue: '' });

    if (isPageLoading && !config) {
        return (
            <div className="min-h-screen bg-white flex flex-col items-center justify-center">
                <div className="w-10 h-10 border-4 border-gray-100 border-t-[#4096ff] rounded-full animate-spin"></div>
                <p className="mt-4 text-gray-400 text-sm">正在加载配置与数据...</p>
            </div>
        );
    }

    // Safety fallback UI if config is still null after loading (should not happen with fallback)
    if (!config) {
        return (
            <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
                <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4">
                    <i className="fa-solid fa-triangle-exclamation text-red-500 text-2xl"></i>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">加载失败</h3>
                <p className="text-gray-500 text-sm mb-6">无法获取必要配置。请刷新重试。</p>
                <button 
                    onClick={() => window.location.reload()}
                    className="px-8 py-3 bg-[#4096ff] text-white rounded-xl font-bold transition-all active:scale-95"
                >
                    刷新页面
                </button>
            </div>
        );
    }

    return (
        <div className="flex flex-col min-h-screen bg-white text-gray-800 font-sans">
            <header className="flex items-center justify-between px-4 h-12 border-b border-gray-100 sticky top-0 bg-white z-20">
                <button onClick={() => navigate(-1)} className="p-1 flex items-center justify-center hover:opacity-70">
                    <ChevronLeft size={24} className="text-[#4096ff]" />
                </button>
                <h1 className="text-[17px] font-medium absolute left-1/2 -translate-x-1/2">客户跟进</h1>
                <div className="w-8"></div>
            </header>

            <main className="flex-1 overflow-y-auto px-6 py-6 space-y-8 max-w-5xl mx-auto w-full">
                {/* Follow Type */}
                <section className="space-y-6">
                    <div className="flex items-center">
                        <label className="w-24 text-[14px] text-gray-600">跟进形式</label>
                        <div className="flex gap-10">
                            {config.followTypes.map((type) => (
                                <RadioButton key={type} label={type} value={type} checked={formData.followType === type} onChange={(val: string) => updateField('followType', val)} name="followType" />
                            ))}
                        </div>
                    </div>

                    {formData.followType === '进店' && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-top-1 duration-300">
                            <div className="flex items-center flex-wrap gap-y-4">
                                <div className="flex items-center mr-8">
                                    <label className="w-24 text-[14px] text-gray-600">选择门店</label>
                                    <button onClick={() => setPickerConfig({ isOpen: true, title: '选择门店', options: config.stores, currentValue: formData.storeName, onConfirm: v => updateField('storeName', v) })} className="border border-gray-200 rounded px-3 py-1.5 text-[14px] w-40 text-left flex justify-between items-center bg-white hover:border-[#4096ff]">
                                        <span className={formData.storeName ? 'text-gray-800' : 'text-gray-300'}>{formData.storeName || '选择门店'}</span>
                                        <i className="fa-solid fa-chevron-down text-[10px] text-gray-300"></i>
                                    </button>
                                </div>
                                <div className="flex items-center mr-8">
                                    <label className="w-24 text-[14px] text-gray-600">选择日期</label>
                                    <input type="date" value={formData.visitDate} onChange={(e) => updateField('visitDate', e.target.value)} className="border border-gray-200 rounded px-3 py-1.5 text-[14px] w-40 outline-none focus:border-[#4096ff]" />
                                </div>
                                <div className="flex items-center">
                                    <label className="w-24 text-[14px] text-gray-600">进店时长</label>
                                    <div className="flex gap-4">
                                        {config.durations.map(d => (
                                            <RadioButton key={d} label={d} value={d} checked={formData.visitDuration === d} onChange={(val: string) => updateField('visitDuration', val)} name="duration" />
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center">
                                <label className="w-24 text-[14px] text-gray-600">跟进方向</label>
                                <div className="flex gap-3">
                                    {config.inStoreDirections.map(d => (
                                        <TagButton key={d} label={d} selected={formData.inStoreDirections.includes(d)} onClick={() => toggleDirection(d, true)} />
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {formData.followType === '外出' && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-top-1 duration-300">
                            <div className="flex items-center flex-wrap gap-y-4">
                                <div className="flex items-center mr-8">
                                    <label className="w-24 text-[14px] text-gray-600">客户是否在场</label>
                                    <div className="flex gap-6">
                                        {config.presenceOptions.map(p => (
                                            <RadioButton key={p} label={p} value={p} checked={formData.isCustomerPresent === p} onChange={(val: string) => updateField('isCustomerPresent', val)} name="presence" />
                                        ))}
                                    </div>
                                </div>
                                <div className="flex items-center mr-8">
                                    <label className="w-24 text-[14px] text-gray-600">选择时间</label>
                                    <input type="datetime-local" value={formData.outTime} onChange={(e) => updateField('outTime', e.target.value)} className="border border-gray-200 rounded px-3 py-1.5 text-[14px] w-44 outline-none focus:border-[#4096ff]" />
                                </div>
                                <div className="flex items-center">
                                    <label className="w-24 text-[14px] text-gray-600">地点</label>
                                    <button onClick={() => setPickerConfig({ isOpen: true, title: '选择地点', options: config.locations, currentValue: formData.outLocation, onConfirm: v => updateField('outLocation', v) })} className="border border-gray-200 rounded px-3 py-1.5 text-[14px] w-44 text-left flex justify-between items-center bg-white hover:border-[#4096ff]">
                                        <span className={formData.outLocation ? 'text-gray-800' : 'text-gray-300'}>{formData.outLocation || '选择地点'}</span>
                                        <i className="fa-solid fa-chevron-down text-[10px] text-gray-300"></i>
                                    </button>
                                </div>
                            </div>
                            <div className="flex items-center">
                                <label className="w-24 text-[14px] text-gray-600">跟进方向</label>
                                <div className="flex flex-wrap gap-3">
                                    {config.outDirections.map(d => (
                                        <TagButton key={d} label={d} selected={formData.outDirections.includes(d)} onClick={() => toggleDirection(d, false)} />
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </section>

                {/* Collaborators */}
                <section className="flex items-start">
                    <label className="w-24 text-[14px] text-gray-600 mt-1">配合人</label>
                    <div className="flex flex-wrap gap-3 flex-1">
                        {config.collaborators.map((item) => (
                            <TagButton key={item} label={item} selected={formData.collaborators.includes(item)} onClick={() => toggleCollaborator(item)} />
                        ))}
                    </div>
                </section>

                {/* Content */}
                <section className="flex items-start">
                    <label className="w-24 text-[14px] text-gray-600 mt-1">具体内容</label>
                    <div className="flex-1">
                        <textarea placeholder="请详细描述..." value={formData.content} onChange={(e) => updateField('content', e.target.value)} className="w-full h-28 p-4 text-[14px] border border-gray-200 rounded-lg focus:outline-none focus:border-[#4096ff] resize-none" />
                    </div>
                </section>

                {/* Customer Status */}
                <section className="space-y-4">
                    <div className="flex items-start">
                        <label className="w-24 text-[14px] text-gray-600 mt-1">客户状态</label>
                        <div className="flex flex-wrap gap-x-10 gap-y-4 flex-1">
                            {config.customerStatuses.map((opt) => (
                                <RadioButton key={opt} label={opt} value={opt} checked={formData.customerStatus === opt} onChange={(val: string) => updateField('customerStatus', val)} name="customerStatus" />
                            ))}
                        </div>
                    </div>

                    <div className="pl-24 space-y-6">
                        {formData.customerStatus && <StatusReminder text={config.statusReminders[formData.customerStatus]} />}
                        
                        {formData.customerStatus === '诚意金' && (
                            <div className="space-y-6 animate-in fade-in duration-300">
                                <div className="flex items-center gap-12">
                                    <div className="flex items-center gap-4">
                                        <span className="text-[14px] text-gray-600">金额</span>
                                        <input type="number" placeholder="请输入" value={formData.amount} onChange={e => updateField('amount', e.target.value)} className="border border-gray-200 rounded px-3 py-1.5 text-[14px] w-48 outline-none focus:border-[#4096ff]" />
                                        <span className="text-[14px] text-gray-500">万元</span>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className="text-[14px] text-gray-600">交款时间</span>
                                        <input type="date" value={formData.paymentTime} onChange={e => updateField('paymentTime', e.target.value)} className="border border-gray-200 rounded px-3 py-1.5 text-[14px] w-40 text-gray-800 outline-none focus:border-[#4096ff]" />
                                    </div>
                                </div>
                            </div>
                        )}
                        {formData.customerStatus === '方案中' && (
                             <div className="space-y-6 animate-in fade-in duration-300">
                                <div className="flex items-center flex-wrap gap-y-4">
                                    <div className="flex items-center gap-4 mr-10">
                                        <span className="text-[14px] text-gray-600">是否量房</span>
                                        {config.yesNoOptions.map(y => (
                                            <RadioButton key={y} label={y} value={y} checked={formData.isMeasured === y} onChange={(v: string) => updateField('isMeasured', v)} name="measured" />
                                        ))}
                                    </div>
                                    <div className="flex items-center gap-4 mr-10">
                                        <span className="text-[14px] text-gray-600">用砖方式</span>
                                        {config.brickUsageOptions.map(b => (
                                            <RadioButton key={b} label={b} value={b} checked={formData.brickUsage === b} onChange={(v: string) => updateField('brickUsage', v)} name="brick" />
                                        ))}
                                    </div>
                                    <div className="flex items-center gap-4 mr-10">
                                        <span className="text-[14px] text-gray-600">汇报方案时间</span>
                                        <input type="date" value={formData.reportTime} onChange={e => updateField('reportTime', e.target.value)} className="border border-gray-200 rounded px-3 py-1.5 text-[14px] w-40 text-gray-800 outline-none focus:border-[#4096ff]" />
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className="text-[14px] text-gray-600">确认方案时间</span>
                                        <input type="date" value={formData.confirmTime} onChange={e => updateField('confirmTime', e.target.value)} className="border border-gray-200 rounded px-3 py-1.5 text-[14px] w-40 text-gray-800 outline-none focus:border-[#4096ff]" />
                                    </div>
                                </div>
                            </div>
                        )}
                        {formData.customerStatus === '全款未送货' && (
                            <div className="space-y-6 animate-in fade-in duration-300">
                                <div className="flex items-center flex-wrap gap-y-4">
                                    <div className="flex items-center gap-4 mr-8">
                                        <span className="text-[14px] text-gray-600">确认方案时间</span>
                                        <input type="date" value={formData.confirmTime} onChange={e => updateField('confirmTime', e.target.value)} className="border border-gray-200 rounded px-3 py-1.5 text-[14px] w-36 text-gray-800 outline-none focus:border-[#4096ff]" />
                                    </div>
                                    <div className="flex items-center gap-4 mr-8">
                                        <span className="text-[14px] text-gray-600">用砖方式</span>
                                        {config.brickUsageOptions.map(b => (
                                            <RadioButton key={b} label={b} value={b} checked={formData.brickUsage === b} onChange={(v: string) => updateField('brickUsage', v)} name="brick_full" />
                                        ))}
                                    </div>
                                    <div className="flex items-center gap-4 mr-8">
                                        <span className="text-[14px] text-gray-600">交款时间</span>
                                        <input type="date" value={formData.paymentTime} onChange={e => updateField('paymentTime', e.target.value)} className="border border-gray-200 rounded px-3 py-1.5 text-[14px] w-36 text-gray-800 outline-none focus:border-[#4096ff]" />
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className="text-[14px] text-gray-600">金额</span>
                                        <input type="number" placeholder="请输入" value={formData.amount} onChange={e => updateField('amount', e.target.value)} className="border border-gray-200 rounded px-3 py-1.5 text-[14px] w-32 outline-none focus:border-[#4096ff]" />
                                        <span className="text-[14px] text-gray-500">万元</span>
                                    </div>
                                </div>
                            </div>
                        )}
                        {formData.customerStatus === '施工中' && (
                            <div className="space-y-6 animate-in fade-in duration-300">
                                <div className="flex items-center gap-12">
                                    <div className="flex items-center gap-4">
                                        <span className="text-[14px] text-gray-600">送货时间</span>
                                        <input type="date" value={formData.deliveryTime} onChange={e => updateField('deliveryTime', e.target.value)} className="border border-gray-200 rounded px-3 py-1.5 text-[14px] w-48 text-gray-800 outline-none focus:border-[#4096ff]" />
                                    </div>
                                    <div className="flex items-center gap-6">
                                        <span className="text-[14px] text-gray-600">是否增单</span>
                                        {config.yesNoOptions.map(y => (
                                            <RadioButton key={y} label={y} value={y} checked={formData.isAddOrder === y} onChange={(v: string) => updateField('isAddOrder', v)} name="addOrder" />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                        {formData.customerStatus === '已完工' && (
                            <div className="space-y-6 animate-in fade-in duration-300">
                                <div className="flex items-center gap-12">
                                    <div className="flex items-center gap-4">
                                        <span className="text-[14px] text-gray-600">完工日期</span>
                                        <input type="date" value={formData.completionDate} onChange={e => updateField('completionDate', e.target.value)} className="border border-gray-200 rounded px-3 py-1.5 text-[14px] w-48 text-gray-800 outline-none focus:border-[#4096ff]" />
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className="text-[14px] text-gray-600">金额最终确认</span>
                                        <input type="number" placeholder="请输入" value={formData.finalAmount} onChange={e => updateField('finalAmount', e.target.value)} className="border border-gray-200 rounded px-3 py-1.5 text-[14px] w-44 outline-none focus:border-[#4096ff]" />
                                        <span className="text-[14px] text-gray-500">万元</span>
                                    </div>
                                </div>
                            </div>
                        )}
                        {formData.customerStatus === '无效' && (
                            <div className="space-y-6 animate-in fade-in duration-300">
                                <div className="flex items-center gap-6">
                                    <span className="text-[14px] text-gray-600">无效原因</span>
                                    <div className="flex gap-10">
                                        {config.invalidReasons.map(r => (
                                            <RadioButton key={r} label={r} value={r} checked={formData.invalidReason === r} onChange={(v: string) => updateField('invalidReason', v)} name="invalid" />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </section>

                <div className="pt-4 pb-10">
                    <button onClick={handleSave} disabled={isSubmitting} className={`w-full bg-[#4080ca] text-white py-4 rounded-xl text-[16px] font-bold transition-all shadow-lg shadow-blue-100 flex items-center justify-center gap-3 ${isSubmitting ? 'opacity-70' : 'hover:bg-[#356fb3]'}`}>
                        {isSubmitting && <i className="fa-solid fa-circle-notch animate-spin"></i>}
                        {isSubmitting ? '提交中...' : '立即保存'}
                    </button>
                </div>
            </main>

            {pickerConfig.isOpen && (
                <PickerModal 
                  title={pickerConfig.title} 
                  options={pickerConfig.options} 
                  initialValue={pickerConfig.currentValue} 
                  onClose={() => setPickerConfig(p => ({ ...p, isOpen: false }))} 
                  onConfirm={v => { pickerConfig.onConfirm(v); setPickerConfig(p => ({ ...p, isOpen: false })); }} 
                />
            )}
        </div>
    );
}
