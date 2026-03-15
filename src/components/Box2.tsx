import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';

interface Box2Props {
  availableDates: string[];
  selectedDate: Date;
  onDateChange: (date: Date) => void;
  availableCategories: Array<{ id: string; name: string; icon: string }>;
  selectedCategory: string | null;
  onCategoryChange: (category: string) => void;
  hasPrevious: boolean;
  hasNext: boolean;
  onPreviousDate: () => void;
  onNextDate: () => void;
  onRandomDate: () => void;
  onSearch: (searchText: string) => void;
  isLoading: boolean;
  onCalendarOpen: () => void;
}

export function Box2({
  onPreviousDate,
  onNextDate,
  availableCategories,
  selectedCategory,
  onCategoryChange,
  hasPrevious,
  hasNext,
  onRandomDate,
  onSearch,
  isLoading,
  onCalendarOpen,
}: Box2Props) {
  const [searchText, setSearchText] = useState('');

  const handleSearchChange = (text: string) => {
    setSearchText(text);
    onSearch(text);
  };

  const btnBase = "flex items-center justify-center bg-white text-slate-700 rounded-lg font-bold transition border border-slate-300 shadow-sm hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed h-9 md:h-10";

  return (
    <div className="w-full bg-slate-50">
      <div className="max-w-7xl mx-auto px-2 md:px-4">
        <div className="bg-white border-4 border-amber-800 rounded-xl md:rounded-2xl my-2 py-2 px-1 md:px-3 shadow-md flex flex-nowrap items-center gap-1 md:gap-3">
          
          <div className="flex items-center gap-0.5 md:gap-1 flex-shrink-0">
            <button onClick={onPreviousDate} disabled={!hasPrevious || isLoading} className={`${btnBase} w-8 md:w-10`} title="Previous">
              <ChevronLeft size={18} />
            </button>
            <button onClick={onRandomDate} disabled={isLoading} className={`${btnBase} w-8 md:w-10`} title="Random">
              <span className="text-lg">🎲</span>
            </button>
            <button onClick={onCalendarOpen} disabled={isLoading} className={`${btnBase} w-8 md:w-auto md:px-3`} title="Calendar">
              <span className="text-lg">📅</span>
              <span className="hidden md:inline ml-1.5 text-[10px] font-black tracking-tighter uppercase">Date</span>
            </button>
            <button onClick={onNextDate} disabled={!hasNext || isLoading} className={`${btnBase} w-8 md:w-10`} title="Next">
              <ChevronRight size={18} />
            </button>
          </div>

          <div className="flex-1 min-w-[40px] flex items-center bg-slate-50 rounded-lg border border-slate-200 px-2 h-9 md:h-10 shadow-inner focus-within:border-amber-500 focus-within:bg-white transition-all">
            <Search className="w-3 h-3 text-slate-400 flex-shrink-0" />
            <input
              type="text"
              placeholder="Search..."
              value={searchText}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="ml-1.5 w-full bg-transparent outline-none text-xs md:text-sm text-slate-700 placeholder-slate-400 min-w-0"
            />
          </div>

          <div className="flex items-center gap-0.5 md:gap-1 flex-shrink-0">
            {availableCategories.map((category) => {
              const isSelected = selectedCategory === category.id;
              return (
                <button
                  key={category.id}
                  onClick={() => onCategoryChange(category.id)}
                  disabled={isLoading}
                  className={`h-9 md:h-10 px-1.5 md:px-3 rounded-lg transition-all flex items-center justify-center border text-[10px] md:text-xs font-black whitespace-nowrap shadow-sm ${
                    isSelected
                      ? 'bg-amber-800 text-white border-amber-900 shadow-md scale-105 z-10'
                      : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
                  } disabled:opacity-50`}
                >
                  <span className="text-sm md:text-base">{category.icon}</span>
                  <span className="hidden md:inline ml-1.5">{category.name.toUpperCase()}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}