
import React from 'react';

interface TagButtonProps {
  label: string;
  selected: boolean;
  onClick: () => void;
}

export const TagButton: React.FC<TagButtonProps> = ({ label, selected, onClick }) => (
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
