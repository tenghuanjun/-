
import React, { useState } from 'react';

interface PickerModalProps {
  title: string;
  options: string[];
  initialValue: string;
  onClose: () => void;
  onConfirm: (value: string) => void;
}

export const PickerModal: React.FC<PickerModalProps> = ({ title, options, initialValue, onClose, onConfirm }) => {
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
