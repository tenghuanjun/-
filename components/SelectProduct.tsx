import React, { useState, useEffect, useMemo } from 'react';
import { X, Loader2, RefreshCw, AlertCircle } from 'lucide-react';
import { request } from '../utils/request';

export interface ProductItem {
  id: string;
  name: string;
}

interface Category {
  id: string;
  name: string;
}

interface SelectProductProps {
  initialSelectedProducts: ProductItem[];
  onCancel: () => void;
  onConfirm: (selectedProducts: ProductItem[]) => void;
}


export const SelectProduct: React.FC<SelectProductProps> = ({
  initialSelectedProducts,
  onCancel,
  onConfirm
}) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [productsMap, setProductsMap] = useState<Record<string, ProductItem[]>>({});
  const [activeCategoryId, setActiveCategoryId] = useState("");
  const [selectedItems, setSelectedItems] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize selected products
  useEffect(() => {
    setSelectedItems(initialSelectedProducts || []);
  }, [initialSelectedProducts]);

  const processData = (sourceData: any) => {
    const rawCategories = sourceData.categories || [];
    const extractedCategories: Category[] = [];
    const extractedProductsMap: Record<string, ProductItem[]> = sourceData.products || {};

    rawCategories.forEach((cat: any) => {
      extractedCategories.push({
        id: cat.id,
        name: cat.name
      });

      // Handle new structure: use children if productsMap doesn't have the category ID
      if (!extractedProductsMap[cat.id] && Array.isArray(cat.children)) {
        extractedProductsMap[cat.id] = cat.children.map((child: any) => ({
          id: child.id,
          name: child.name
        }));
      }
    });

    setCategories(extractedCategories);
    setProductsMap(extractedProductsMap);

    if (extractedCategories.length > 0 && !activeCategoryId) {
      setActiveCategoryId(extractedCategories[0].id);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const url = 'https://yapi.zc0901.com/mock/107/api/ipad/imola/v202601/budget/products';
      const res = await request(url);

      if (res && res.data) {
        processData(res.data);
      } else if (res && Array.isArray(res.categories)) {
        processData(res);
      } else {
        console.warn("API returned invalid data format", res);
        setError("获取数据失败，请重试");
      }
    } catch (err) {
      console.error("Failed to load products:", err);
      setError("网络请求失败，请检查连接");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const toggleProduct = (product: ProductItem) => {
    setSelectedItems(prev => {
      const isExist = prev.some(item => item.id === product.id);
      if (isExist) {
        return prev.filter(item => item.id !== product.id);
      } else {
        return [...prev, product];
      }
    });
  };

  const removeProductById = (id: string) => {
    setSelectedItems(prev => prev.filter(item => item.id !== id));
  };

  // Get current category products
  const currentCategoryProducts = useMemo(() => {
    if (!activeCategoryId || !productsMap) return [];
    return productsMap[activeCategoryId] || [];
  }, [activeCategoryId, productsMap]);

  return (
    <div className="fixed inset-0 z-[200] bg-white flex flex-col animate-in fade-in duration-200 font-sans">
      <header className="px-4 h-14 flex items-center justify-between border-b border-gray-100 shrink-0 bg-white">
        <button
          onClick={onCancel}
          className="text-[#4F81BD] text-lg font-medium px-4 active:opacity-60 transition-opacity"
        >
          取消
        </button>
        <h2 className="text-[19px] font-bold text-gray-800">选择产品</h2>
        <button
          onClick={() => onConfirm(selectedItems)}
          className="text-[#4F81BD] text-lg font-medium px-4 active:opacity-60 transition-opacity"
        >
          确定
        </button>
      </header>

      {/* Selected Items area */}
      <div className="px-6 py-4 min-h-[70px] flex flex-wrap gap-3 shrink-0 border-b border-gray-50 bg-gray-50/30 max-h-[160px] overflow-y-auto no-scrollbar">
        {selectedItems.length > 0 ? (
          selectedItems.map(item => (
            <div
              key={item.id}
              className="flex items-center gap-2 border border-blue-100 px-4 py-2 rounded-lg bg-white shadow-sm animate-in zoom-in-95"
            >
              <span className="text-[14px] text-gray-700 font-medium">{item.name}</span>
              <button
                onClick={() => removeProductById(item.id)}
                className="text-gray-300 hover:text-red-400 transition-colors ml-1"
              >
                <X size={14} />
              </button>
            </div>
          ))
        ) : (
          <div className="w-full flex items-center h-8 text-gray-300 text-sm italic">
            请从下方分类中选择产品
          </div>
        )}
      </div>

      {/* Categories Navigation */}
      <nav className="px-6 h-16 flex items-center gap-10 overflow-x-auto no-scrollbar shrink-0 border-b border-gray-100 bg-white">
        {loading && !error ? (
          <div className="flex items-center gap-3 text-gray-300">
            <Loader2 size={16} className="animate-spin" />
            <span className="text-sm">加载中...</span>
          </div>
        ) : error ? (
          <div className="text-red-400 text-sm flex items-center gap-2">
            <AlertCircle size={16} />
            <span>加载失败</span>
          </div>
        ) : (
          categories.map(cat => {
            const isActive = activeCategoryId === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategoryId(cat.id)}
                className="relative h-full flex flex-col justify-center transition-all whitespace-nowrap px-1 group"
              >
                <span className={`text-[18px] transition-colors ${isActive ? 'text-gray-900 font-black' : 'text-gray-400 font-bold group-hover:text-gray-600'}`}>
                  {cat.name}
                </span>
                {isActive && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#FFD100] rounded-t-full animate-in slide-in-from-bottom-1"></div>
                )}
              </button>
            );
          })
        )}
      </nav>

      {/* Products Grid */}
      <main className="flex-1 overflow-y-auto p-6 no-scrollbar bg-white">
        {loading ? (
          <div className="h-full flex flex-col items-center justify-center text-gray-400 gap-4">
            <Loader2 size={40} className="animate-spin text-[#FFD100]" />
            <p className="font-medium">正在获取最新产品...</p>
          </div>
        ) : error ? (
          <div className="h-full flex flex-col items-center justify-center text-gray-400 gap-4">
            <AlertCircle size={40} className="text-red-400" />
            <p className="font-medium text-gray-500">{error}</p>
            <button
              onClick={fetchData}
              className="mt-2 px-6 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full text-sm font-bold flex items-center gap-2 transition-all"
            >
              <RefreshCw size={14} />
              重试
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-4">
            {currentCategoryProducts.map(p => {
              const isSelected = selectedItems.some(item => item.id === p.id);
              return (
                <button
                  key={p.id}
                  onClick={() => toggleProduct(p)}
                  className={`h-14 px-4 rounded-xl border transition-all flex items-center justify-center text-center shadow-sm ${isSelected
                      ? 'bg-[#FFD100] border-[#FFD100] text-gray-900 font-black transform scale-105 z-10'
                      : 'bg-white border-gray-100 text-gray-600 font-medium hover:border-gray-300 active:scale-95'
                    }`}
                >
                  <span className="text-[14px] leading-tight">
                    {p.name}
                  </span>
                </button>
              );
            })}

            {categories.length > 0 && currentCategoryProducts.length === 0 && (
              <div className="col-span-full py-24 flex flex-col items-center justify-center text-gray-300">
                <p className="text-base font-bold">该分类下暂无产品</p>
              </div>
            )}
          </div>
        )}
      </main>

      <div className="h-safe-area-inset-bottom shrink-0 bg-white" />
    </div>
  );
};