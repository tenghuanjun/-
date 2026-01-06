import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { ChevronLeft, Search, X, AlertCircle } from 'lucide-react';
import { request } from '../utils/request'

export interface CityData {
  code: string;
  firstLetter: string;
  initialPinyin: string;
  latitude: number;
  longitude: number;
  name: string;
  pinyin: string;
  hasShop: boolean;
}

interface SelectCityProps {
  onBack: () => void;
  onSelect: (city: CityData) => void;
}

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export const SelectCity: React.FC<SelectCityProps> = ({ onBack, onSelect }) => {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [hotCities, setHotCities] = useState<CityData[]>([]);
  const [otherCities, setOtherCities] = useState<CityData[]>([]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await request(
        'https://yapi.zc0901.com/mock/107/api/ipad/imola/v202601/customer/editItems'
      );
      if (res && res.code === 0 && res.data) {
        setHotCities(res.data.hotCities || []);
        setOtherCities(res.data.cities || []);
      } else {
        setErrorMsg("获取数据返回格式错误");
      }
    } catch (err) {
      console.error("加载城市数据失败:", err);
      setErrorMsg("加载城市数据失败，请检查网络");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const allCities = useMemo(() => [...hotCities, ...otherCities], [hotCities, otherCities]);

  const [searchValue, setSearchValue] = useState("");
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const groupedCitiesData = useMemo(() => {
    const filtered = allCities.filter(city => 
      city.name.includes(searchValue) || 
      city.pinyin.toLowerCase().includes(searchValue.toLowerCase()) ||
      city.initialPinyin.toLowerCase().includes(searchValue.toLowerCase())
    );

    const groups: Record<string, CityData[]> = {};
    filtered.forEach(city => {
      const letter = city.firstLetter.toUpperCase();
      if (!groups[letter]) groups[letter] = [];
      groups[letter].push(city);
    });

    return Object.keys(groups).sort().map(letter => ({
      letter,
      cities: groups[letter].sort((a, b) => a.pinyin.localeCompare(b.pinyin))
    }));
  }, [searchValue, allCities]);

  const scrollToLetter = (letter: string) => {
    const element = document.getElementById(`letter-${letter}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToTop = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-[#F2F2F2] flex flex-col page-fade-in">
      {/* Search Header */}
      <header className="bg-[#F2F2F2] px-6 py-4 flex items-center gap-4 sticky top-0 z-10 shadow-sm">
        <button onClick={onBack} className="p-1 text-gray-500 hover:text-gray-800 transition-colors">
          <ChevronLeft size={32} />
        </button>
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input 
            type="text" 
            placeholder="请输入城市名或拼音查询" 
            className="w-full h-11 bg-white border-transparent rounded-lg pl-11 pr-10 text-base outline-none focus:ring-2 focus:ring-blue-400 transition-all shadow-sm"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
          />
          {searchValue && (
            <button 
              onClick={() => setSearchValue("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </header>

      {/* Custom Error Message */}
      {errorMsg && (
        <div className="mx-6 mb-4 bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-lg flex items-center gap-3 animate-in fade-in duration-300">
          <AlertCircle size={20} />
          <span className="text-sm font-medium">{errorMsg}</span>
          <button onClick={() => setErrorMsg(null)} className="ml-auto text-red-400 hover:text-red-600">
            <X size={16} />
          </button>
        </div>
      )}

      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto relative no-scrollbar bg-white">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="w-8 h-8 border-4 border-gray-100 border-t-blue-500 rounded-full animate-spin"></div>
            <span className="text-gray-400 font-medium">加载城市中...</span>
          </div>
        ) : (
          <>
            {/* Popular Cities Section */}
            {!searchValue && (
              <section className="px-6 py-6 bg-[#F2F2F2]">
                <h3 className="text-gray-500 text-sm font-bold mb-4 uppercase tracking-wider">热门城市</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                  {hotCities.map(city => (
                    <button 
                      key={city.code}
                      onClick={() => onSelect(city)}
                      className="h-11 bg-white border border-gray-100 rounded-md text-gray-800 text-base font-bold shadow-sm active:bg-blue-50 active:text-blue-600 transition-all active:scale-95"
                    >
                      {city.name}
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Cities List grouped by letter */}
            <div className="pb-20">
              {groupedCitiesData.map(({ letter, cities }) => (
                <div key={letter} id={`letter-${letter}`}>
                  <div className="px-6 py-3 bg-[#F2F2F2] text-gray-400 text-sm font-bold border-b border-gray-100">
                    {letter}
                  </div>
                  <div className="bg-white">
                    {cities.map((city, index) => (
                      <button 
                        key={`${city.code}-${index}`}
                        onClick={() => onSelect(city)}
                        className="w-full px-6 py-4 text-left text-lg text-gray-800 border-b border-gray-50 active:bg-blue-50 active:text-blue-600 transition-colors last:border-0"
                      >
                        {city.name}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              
              {groupedCitiesData.length === 0 && !loading && (
                <div className="flex flex-col items-center justify-center py-20 text-gray-400 bg-[#F2F2F2]">
                  <span className="text-base font-medium">未找到相关城市</span>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Right Alphabet Index */}
      {!searchValue && (
        <aside className="fixed right-2 top-1/2 -translate-y-1/2 flex flex-col gap-0.5 z-20 py-4 bg-white/30 backdrop-blur-sm rounded-full shadow-sm">
          <button 
            onClick={scrollToTop}
            className="text-[10px] md:text-[12px] font-black text-gray-400 hover:text-blue-600 p-1.5 transition-colors"
          >
            热
          </button>
          {ALPHABET.map(letter => (
            <button 
              key={letter}
              onClick={() => scrollToLetter(letter)}
              className="text-[10px] md:text-[12px] font-black text-gray-400 hover:text-blue-600 p-1.5 transition-colors"
            >
              {letter}
            </button>
          ))}
        </aside>
      )}
    </div>
  );
};