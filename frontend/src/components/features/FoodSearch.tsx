import { useState, useRef, useEffect, useCallback } from 'react';
import { SearchBar } from '@/components/ui/SearchBar';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useSearchFoods } from '@/hooks/useFoods';
import type { Food } from '@/types/api';

interface FoodSearchProps {
  onSelect: (food: Food) => void;
}

export const FoodSearch: React.FC<FoodSearchProps> = ({ onSelect }) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const { data, isLoading } = useSearchFoods(query);

  const handleClickOutside = useCallback((e: MouseEvent) => {
    if (
      containerRef.current &&
      !containerRef.current.contains(e.target as Node)
    ) {
      setIsOpen(false);
    }
  }, []);

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [handleClickOutside]);

  useEffect(() => {
    if (query.length >= 2) {
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  }, [query]);

  const handleSelect = (food: Food) => {
    onSelect(food);
    setQuery('');
    setIsOpen(false);
  };

  const results = data?.results ?? [];
  const showDropdown = isOpen && query.length >= 2;

  return (
    <div ref={containerRef} className="relative">
      <SearchBar
        value={query}
        onChange={setQuery}
        placeholder="Search foods…"
        debounceMs={300}
      />

      {showDropdown && (
        <div className="absolute left-0 right-0 top-full z-30 mt-1 max-h-64 overflow-y-auto rounded-lg border border-neutral-200 bg-white shadow-card">
          {isLoading ? (
            <div className="flex items-center justify-center py-6">
              <LoadingSpinner size="md" />
            </div>
          ) : results.length === 0 ? (
            <div className="px-4 py-6 text-center text-sm text-neutral-500">
              No results found for &ldquo;{query}&rdquo;
            </div>
          ) : (
            <ul role="listbox" aria-label="Food search results">
              {results.map((food) => (
                <li key={food.id} role="option" aria-selected={false}>
                  <button
                    type="button"
                    onClick={() => handleSelect(food)}
                    className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-primary-50 focus:bg-primary-50 focus:outline-none"
                  >
                    <div>
                      <p className="text-sm font-medium text-neutral-900">
                        {food.name}
                      </p>
                      <p className="text-xs text-neutral-500">
                        {food.serving}
                      </p>
                    </div>
                    <span className="ml-4 whitespace-nowrap text-sm font-semibold text-primary-600">
                      {food.kcal} kcal
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};
