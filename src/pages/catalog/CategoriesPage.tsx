import {ArrowRight} from 'lucide-react';
import React from 'react';
import {Link} from 'react-router-dom';
import {CategoryIcon} from '../../components/common/CategoryIcon';
import {useSettings} from '../../contexts/SettingsContext';
import {catalogService} from '../../services/catalogService';

export const CategoriesPage: React.FC = () => {
  const {language, t} = useSettings();
  const categories = catalogService.getCategories();

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111] dark:text-white">
            {t.nav.allCategories}
          </h1>
          <p className="mt-1 text-sm text-[#777777] dark:text-[#9A9A9E]">
            {t.home.categoriesSubtitle}
          </p>
        </div>
        <Link
          to="/catalog"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#111111] dark:text-[#A3FF00] hover:underline whitespace-nowrap"
        >
          <span>{t.catalog.allProducts}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => {
          const count = catalogService.getCategoryProductCount(cat.id);
          return (
            <Link
              key={cat.id}
              to={`/catalog?category=${cat.id}`}
              className="group p-5 rounded-2xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] hover:border-[#A3FF00] transition-colors flex items-start gap-4"
            >
              <div className="w-12 h-12 rounded-xl bg-[#F7F8F6] dark:bg-[#1F1F23] flex items-center justify-center text-[#111111] dark:text-white group-hover:bg-[#A3FF00] group-hover:text-[#111111] transition-colors shrink-0">
                <CategoryIcon iconKey={cat.iconKey} className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-semibold text-[#111111] dark:text-white truncate">
                    {cat.name[language]}
                  </h2>
                  <span className="text-xs font-mono-num text-[#777777] shrink-0">
                    {count} {t.home.productsCount}
                  </span>
                </div>
                <p className="mt-1 text-sm text-[#777777] dark:text-[#9A9A9E] line-clamp-2">
                  {cat.description[language]}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
