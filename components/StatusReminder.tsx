
import React from 'react';

interface StatusReminderProps {
  text?: string;
}

export const StatusReminder: React.FC<StatusReminderProps> = ({ text }) => {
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
