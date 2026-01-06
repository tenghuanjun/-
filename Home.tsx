
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { SelectedProduct } from './types';

interface HomeProps {
  selectedProducts: SelectedProduct[];
}

export default function Home({ selectedProducts }: HomeProps) {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6">
      <div className="max-w-md w-full text-center space-y-12 animate-in fade-in duration-700">
        <header className="space-y-4">
          <div className="w-16 h-1 bg-[#FFD700] mx-auto rounded-full"></div>
          <h1 className="text-4xl font-bold text-gray-900 tracking-tight">意莫拉陶瓷</h1>
          <p className="text-gray-500 text-lg font-medium">IMOLA DESIGN SYSTEM</p>
        </header>

        <div className="bg-gray-50 rounded-3xl p-10 border border-gray-100 shadow-xl shadow-gray-200/50 space-y-8">
          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-widest text-gray-400">当前选择</p>
            {selectedProducts.length > 0 ? (
              <div className="flex flex-col items-center">
                <span className="text-6xl font-black text-gray-900">{selectedProducts.length}</span>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {selectedProducts.slice(0, 4).map(p => (
                    <span key={p.id} className="text-xs bg-white px-2 py-1 rounded border border-gray-200 text-gray-600">
                      {p.name}
                    </span>
                  ))}
                  {selectedProducts.length > 4 && (
                    <span className="text-xs text-gray-400">...等</span>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-gray-300 italic py-4">点击下方开始探索</p>
            )}
          </div>

          <div className="grid gap-4">
            <button
              onClick={() => navigate('/select')}
              className="w-full bg-gray-900 text-white py-5 rounded-2xl font-bold text-xl hover:bg-black transition-all active:scale-95 shadow-lg flex items-center justify-center gap-3 group"
            >
              <span>选择产品</span>
              <i className="fa-solid fa-plus-circle text-sm group-hover:scale-110 transition-transform"></i>
            </button>

            <button
              onClick={() => navigate('/detail')}
              className="w-full bg-[#4096ff] text-white py-4 rounded-2xl font-bold text-lg hover:opacity-90 transition-all active:scale-95 flex items-center justify-center gap-3 shadow-md"
            >
              <span>客户详情</span>
              <i className="fa-solid fa-address-card text-sm"></i>
            </button>

            <button
              onClick={() => navigate('/follow')}
              className="w-full bg-white text-gray-800 border-2 border-gray-200 py-4 rounded-2xl font-bold text-lg hover:bg-gray-50 transition-all active:scale-95 flex items-center justify-center gap-3"
            >
              <span>新增跟进</span>
              <i className="fa-solid fa-user-edit text-sm"></i>
            </button>
          </div>
        </div>

        <footer className="pt-12 text-gray-400 text-[10px] tracking-[0.2em] uppercase">
          Elegant Solutions &copy; 2024
        </footer>
      </div>
    </div>
  );
}
