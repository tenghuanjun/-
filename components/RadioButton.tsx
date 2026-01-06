
import React from 'react';

interface RadioButtonProps {
  label: string;
  value: string;
  checked: boolean;
  onChange: (value: string) => void;
  name: string;
}

export const RadioButton: React.FC<RadioButtonProps> = ({ label, value, checked, onChange, name }) => (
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
