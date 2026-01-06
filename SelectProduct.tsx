
import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Category, SelectedProduct, Product } from './types';
import { request } from './utils/request';
import { HIERARCHICAL_DATA } from './data';

interface SelectProductProps {
  initialSelected: SelectedProduct[];
  onConfirm: (selected: SelectedProduct[]) => void;
  onCancel?: () => void;
}

export default function SelectProduct({ initialSelected, onConfirm, onCancel }: SelectProductProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Local state for the selection list
  const [stagingProducts, setStagingProducts] = useState<SelectedProduct[]>(initialSelected);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const result = await request<any>('https://yapi.zc0901.com/mock/107/api/ipad/imola/v202601/budget/products');
        const data: Category[] = result?.data || result;
        if (Array.isArray(data) && data.length > 0) {
          setCategories(data);
          setActiveCategoryId(data[0].id);
        } else {
          throw new Error('Invalid Data Format');
        }
      } catch (err) {
        console.warn('⚠️ API Fetch failed, falling back to local data:', err);
        if (HIERARCHICAL_DATA && HIERARCHICAL_DATA.length > 0) {
          setCategories(HIERARCHICAL_DATA);
          setActiveCategoryId(HIERARCHICAL_DATA[0].id);
        } else {
          setError('无法加载产品数据');
        }
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const stagingIds = useMemo(() => new Set(stagingProducts.map(p => p.id)), [stagingProducts]);

  const activeCategory = useMemo(() => 
    categories.find(cat => cat.id === activeCategoryId) || categories[0],
    [activeCategoryId, categories]
  );

  const toggleProduct = (product: Product) => {
    if (stagingIds.has(product.id)) {
      setStagingProducts(prev => prev.filter(p => p.id !== product.id));
    } else {
      setStagingProducts(prev => [...prev, { id: product.id, name: product.name }]);
    }
  };

  const removeProduct = (id: string) => {
    setStagingProducts(prev => prev.filter(p => p.id !== id));
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-white">
        <div className="w-12 h-12 border-4 border-gray-100 border-t-[#ffd700] rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-400 text-sm font-medium tracking-widest">正在加载产品系统...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-white select-none">
      <header className="flex items-center justify-between px-5 h-14 border-b border-gray-100 bg-white sticky top-0 z-10">
        <button onClick={onCancel} className="text-[#4096ff] text-[15px] hover:opacity-70 transition-opacity">
          取消
        </button>
        <h1 className="text-[17px] font-medium text-gray-800">选择产品</h1>
        <button onClick={() => onConfirm(stagingProducts)} className="text-[#4096ff] text-[15px] font-medium hover:opacity-70 transition-opacity">
          确定
        </button>
      </header>

      <main className="flex-1 flex flex-col w-full max-w-5xl mx-auto overflow-hidden">
        <section className="px-4 py-4 flex flex-wrap gap-x-2 gap-y-2 min-h-[60px]">
          {stagingProducts.length > 0 ? (
            stagingProducts.map((product) => (
              <div key={product.id} className="flex items-center gap-2 px-3 py-1.5 border border-gray-200 rounded-[4px] bg-white">
                <span className="text-gray-700 text-sm">{product.name}</span>
                <button onClick={() => removeProduct(product.id)} className="text-gray-400 hover:text-gray-600">
                  <i className="fa-solid fa-xmark text-[10px]"></i>
                </button>
              </div>
            ))
          ) : (
            <span className="text-gray-300 text-sm py-1.5">未选择任何产品</span>
          )}
        </section>

        <section className="px-4 mt-2 flex items-center gap-8 overflow-x-auto scrollbar-hide border-b border-transparent">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setActiveCategoryId(category.id)}
              className={`relative pb-3 transition-all flex-shrink-0 ${
                activeCategoryId === category.id ? 'text-gray-900 font-bold text-xl scale-105' : 'text-gray-400 text-lg'
              }`}
            >
              {category.name}
              {activeCategoryId === category.id && (
                <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#ffd700] rounded-full"></div>
              )}
            </button>
          ))}
        </section>

        <section className="flex-1 overflow-y-auto px-4 py-5 scrollbar-hide">
          <div className="flex flex-wrap gap-3">
            {activeCategory?.children.map((product) => {
              const isSelected = stagingIds.has(product.id);
              return (
                <button
                  key={product.id}
                  onClick={() => toggleProduct(product)}
                  className={`px-4 py-2 rounded-md text-[13px] border transition-all duration-200 ${
                    isSelected ? 'bg-[#ffd700] border-[#ffd700] text-gray-900 font-bold shadow-sm' : 'bg-white border-gray-200 text-gray-600'
                  }`}
                >
                  {product.name}
                </button>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
