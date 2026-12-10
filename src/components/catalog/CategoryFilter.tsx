import type { ProductCategory } from '@/lib/product-schema';

interface CategoryFilterProps {
  categories: readonly ProductCategory[];
  selectedCategory?: string;
  onSelectCategory: (categoryId: string | undefined) => void;
}

const BASE_CHIP_CLASS =
  'min-h-tap whitespace-nowrap rounded-pill px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900 focus-visible:ring-offset-2';
const ACTIVE_CHIP_CLASS = 'bg-bonita-green-700 text-bonita-white';
const INACTIVE_CHIP_CLASS =
  'border border-bonita-green-700 bg-bonita-white text-bonita-green-700 hover:bg-bonita-green-100';

function getChipClassName(isSelected: boolean): string {
  return `${BASE_CHIP_CLASS} ${isSelected ? ACTIVE_CHIP_CLASS : INACTIVE_CHIP_CLASS}`;
}

export function CategoryFilter({
  categories,
  selectedCategory,
  onSelectCategory,
}: CategoryFilterProps): JSX.Element {
  return (
    <div
      role="group"
      aria-label="Filtrar por categoria"
      className="flex gap-2 overflow-x-auto pb-2 sm:flex-wrap sm:overflow-visible sm:pb-0"
    >
      <button
        type="button"
        onClick={() => onSelectCategory(undefined)}
        className={getChipClassName(!selectedCategory)}
        aria-pressed={!selectedCategory}
      >
        Todos
      </button>

      {categories.map((category) => {
        const isSelected = selectedCategory === category.id;
        return (
          <button
            key={category.id}
            type="button"
            onClick={() => onSelectCategory(category.id)}
            className={getChipClassName(isSelected)}
            aria-pressed={isSelected}
          >
            {category.nome}
          </button>
        );
      })}
    </div>
  );
}
