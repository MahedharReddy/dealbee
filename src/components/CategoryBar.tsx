import React from 'react';
import { 
  Shirt, 
  Smartphone, 
  Building2, 
  Utensils, 
  ShoppingBag, 
  HeartPulse, 
  Film, 
  GraduationCap, 
  Luggage,
  Sparkles,
  Tag
} from 'lucide-react';
import { CategoryType } from '../types';
import { CATEGORIES } from '../data/seedData';

interface CategoryBarProps {
  selectedCategory: CategoryType | 'all';
  onSelectCategory: (category: CategoryType | 'all') => void;
  selectedBrand: string | null;
  onSelectBrand: (brand: string | null) => void;
  offerCountsByCategory: Record<string, number>;
}

export const CategoryBar: React.FC<CategoryBarProps> = ({
  selectedCategory,
  onSelectCategory,
  selectedBrand,
  onSelectBrand,
  offerCountsByCategory
}) => {
  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'Shirt': return <Shirt className="w-4 h-4" />;
      case 'Smartphone': return <Smartphone className="w-4 h-4" />;
      case 'Building2': return <Building2 className="w-4 h-4" />;
      case 'Utensils': return <Utensils className="w-4 h-4" />;
      case 'ShoppingBag': return <ShoppingBag className="w-4 h-4" />;
      case 'HeartPulse': return <HeartPulse className="w-4 h-4" />;
      case 'Film': return <Film className="w-4 h-4" />;
      case 'GraduationCap': return <GraduationCap className="w-4 h-4" />;
      case 'Luggage': return <Luggage className="w-4 h-4" />;
      default: return <Tag className="w-4 h-4" />;
    }
  };

  const activeCategoryObj = CATEGORIES.find(c => c.id === selectedCategory);

  return (
    <div className="bg-white dark:bg-[#161616] border-b border-slate-200 dark:border-[#262626] py-3">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Horizontal Scrollable Categories */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          
          {/* 'All Offers' Pill */}
          <button
            onClick={() => {
              onSelectCategory('all');
              onSelectBrand(null);
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
              selectedCategory === 'all'
                ? 'bg-[#FFC107] text-[#121212] shadow-sm shadow-amber-500/20'
                : 'bg-slate-100 dark:bg-[#1E1E1E] text-slate-700 dark:text-neutral-300 hover:bg-slate-200 dark:hover:bg-[#282828] border border-transparent dark:border-[#2E2E2E]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>All Deals</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-extrabold ${
              selectedCategory === 'all' 
                ? 'bg-[#121212]/20 text-[#121212]'
                : 'bg-slate-200 dark:bg-[#2A2A2A] text-slate-600 dark:text-neutral-400'
            }`}>
              {(Object.values(offerCountsByCategory) as number[]).reduce((a: number, b: number) => a + b, 0)}
            </span>
          </button>

          {/* Category Pills */}
          {CATEGORIES.map(cat => {
            const isSelected = selectedCategory === cat.id;
            const count = offerCountsByCategory[cat.id] || 0;
            return (
              <button
                key={cat.id}
                onClick={() => {
                  onSelectCategory(cat.id);
                  onSelectBrand(null);
                }}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all shrink-0 border ${
                  isSelected
                    ? 'bg-[#FFC107] text-[#121212] border-[#FFC107] font-bold shadow-sm shadow-amber-500/20'
                    : 'bg-slate-50 dark:bg-[#1E1E1E] text-slate-700 dark:text-neutral-300 border-slate-200 dark:border-[#2E2E2E] hover:bg-slate-100 dark:hover:bg-[#282828] hover:border-[#FFC107]/40'
                }`}
              >
                {getCategoryIcon(cat.iconName)}
                <span>{cat.label}</span>
                {count > 0 && (
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    isSelected ? 'bg-[#121212] text-[#FFC107]' : 'bg-slate-200 dark:bg-[#2A2A2A] text-slate-600 dark:text-neutral-400'
                  }`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Secondary Brand Filter Chips for Selected Category */}
        {activeCategoryObj && activeCategoryObj.brands.length > 0 && (
          <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-[#262626] flex items-center gap-2 overflow-x-auto no-scrollbar">
            <span className="text-[11px] font-bold text-slate-400 dark:text-neutral-400 uppercase tracking-wider shrink-0 flex items-center gap-1">
              <Tag className="w-3 h-3 text-[#FFC107]" /> Popular Brands:
            </span>
            <button
              onClick={() => onSelectBrand(null)}
              className={`text-xs px-2.5 py-1 rounded-lg font-medium whitespace-nowrap transition-colors ${
                selectedBrand === null
                  ? 'bg-slate-900 text-white dark:bg-[#FFC107] dark:text-[#121212] font-bold shadow-sm'
                  : 'text-slate-600 dark:text-neutral-400 hover:bg-slate-100 dark:hover:bg-[#1E1E1E]'
              }`}
            >
              All Brands
            </button>
            {activeCategoryObj.brands.map(brand => (
              <button
                key={brand}
                onClick={() => onSelectBrand(selectedBrand === brand ? null : brand)}
                className={`text-xs px-2.5 py-1 rounded-lg font-medium whitespace-nowrap transition-colors border ${
                  selectedBrand === brand
                    ? 'bg-[#FFC107] text-[#121212] border-[#FFC107] font-bold shadow-sm'
                    : 'bg-white dark:bg-[#1E1E1E] text-slate-700 dark:text-neutral-300 border-slate-200 dark:border-[#2E2E2E] hover:border-[#FFC107]/50'
                }`}
              >
                {brand}
              </button>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};
