import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { HIERARCHICAL_DATA } from './data';
import { SelectedProduct, Product } from './types';

interface SelectProductProps {
  initialSelected: SelectedProduct[];
  onConfirm: (selected: SelectedProduct[]) => void;
}

export default function SelectProduct({ initialSelected, onConfirm }: SelectProductProps) {
  const navigate = useNavigate();
  const [activeCategoryId, setActiveCategoryId] = useState<string>(HIERARCHICAL_DATA[0].id);
  
  // Local state for the selection list [ {id, name}, ... ]
  const [stagingProducts, setStagingProducts] = useState<SelectedProduct[]>(initialSelected);

  // Fast lookup for the grid UI
  const stagingIds = useMemo(() => new Set(stagingProducts.map(p => p.id)), [stagingProducts]);

  const activeCategory = useMemo(() => 
    HIERARCHICAL_DATA.find(cat => cat.id === activeCategoryId) || HIERARCHICAL_DATA[0],
    [activeCategoryId]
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

  const handleConfirm = () => {
    onConfirm(stagingProducts);
    navigate('/');
  };

  const handleCancel = () => {
    navigate('/');
  };

  return (
    <div className="flex flex-col min-h-screen bg-white select-none">
      {/* Header - Precise Alignment matching Screenshot */}
      <header className="flex items-center justify-between px-5 h-14 border-b border-gray-100 bg-white">
        <button 
          onClick={handleCancel}
          className="text-[#4096ff] text-[15px] hover:opacity-70 transition-opacity"
        >
          取消
        </button>
        <h1 className="text-[17px] font-medium text-gray-800">选择产品</h1>
        <button 
          onClick={handleConfirm}
          className="text-[#4096ff] text-[15px] font-medium hover:opacity-70 transition-opacity"
        >
          确定
        </button>
      </header>

      <main className="flex-1 flex flex-col w-full max-w-5xl mx-auto overflow-hidden">
        {/* Selected Tags Area */}
        <section className="px-4 py-4 flex flex-wrap gap-x-2 gap-y-2 min-h-[60px]">
          {stagingProducts.map((product) => (
            <div 
              key={product.id}
              className="flex items-center gap-2 px-3 py-1.5 border border-gray-200 rounded-[4px] bg-white"
            >
              <span className="text-gray-700 text-sm">{product.name}</span>
              <button 
                onClick={() => removeProduct(product.id)}
                className="text-gray-400 hover:text-gray-600"
              >
                <i className="fa-solid fa-xmark text-[10px]"></i>
              </button>
            </div>
          ))}
        </section>

        {/* Category Tabs - Matching Yellow Bar UI */}
        <section className="px-4 mt-2 flex items-center gap-8 overflow-x-auto scrollbar-hide border-b border-transparent">
          {HIERARCHICAL_DATA.map((category) => (
            <button
              key={category.id}
              onClick={() => setActiveCategoryId(category.id)}
              className={`relative pb-3 transition-colors ${
                activeCategoryId === category.id 
                  ? 'text-gray-900 font-bold text-xl' 
                  : 'text-gray-400 text-lg'
              }`}
            >
              {category.name}
              {activeCategoryId === category.id && (
                <div className="absolute bottom-0 left-[10%] right-[10%] h-[3px] bg-[#ffd700] rounded-full"></div>
              )}
            </button>
          ))}
        </section>

        {/* Product Selection Grid */}
        <section className="flex-1 overflow-y-auto px-4 py-5 scrollbar-hide">
          <div className="flex flex-wrap gap-3">
            {activeCategory.children.map((product) => {
              const isSelected = stagingIds.has(product.id);
              return (
                <button
                  key={product.id}
                  onClick={() => toggleProduct(product)}
                  className={`
                    px-4 py-2 rounded-md text-[13px] border transition-all
                    ${isSelected 
                      ? 'bg-[#ffd700] border-[#ffd700] text-gray-900 font-medium' 
                      : 'bg-white border-gray-200 text-gray-600 hover:border-gray-400'
                    }
                  `}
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