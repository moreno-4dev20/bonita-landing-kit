import { AlertTriangle } from 'lucide-react';
import type { Product } from '@/lib/product-schema';
import { formatNutritionRows } from '@/lib/catalog';

interface ProductNutritionTableProps {
  nutrition: NonNullable<Product['informacao_nutricional']>;
  headingLevel?: 'h2' | 'h3';
}

function formatFrontSealText(seal: string): string {
  return seal.replace(/\s*\(aparece no rótulo\)\s*/i, '').trim();
}

export function ProductNutritionTable({
  nutrition,
  headingLevel = 'h2',
}: ProductNutritionTableProps): JSX.Element | null {
  const rows = formatNutritionRows(nutrition);
  if (rows.length === 0) {
    return null;
  }

  const frontSeal = nutrition.selo_frontal ? formatFrontSealText(nutrition.selo_frontal) : null;
  const HeadingTag = headingLevel;

  return (
    <section
      aria-label="Informação nutricional"
      className="rounded-card border border-bonita-green-100 bg-bonita-white p-5"
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <HeadingTag className="font-heading text-xl font-bold text-bonita-green-900">
            Informação nutricional
          </HeadingTag>
          {nutrition.porcao && (
            <p className="text-sm text-bonita-gray-700">Porção: {nutrition.porcao}</p>
          )}
        </div>

        {frontSeal && (
          <div className="inline-flex items-center gap-1.5 rounded-lg border-2 border-bonita-ink bg-bonita-white px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-bonita-ink">
            <AlertTriangle aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{frontSeal}</span>
          </div>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-bonita-green-100 text-bonita-green-900">
              <th scope="col" className="py-2 pr-3 font-bold">
                Nutriente
              </th>
              <th scope="col" className="py-2 px-3 text-right font-bold">
                100 g
              </th>
              <th scope="col" className="py-2 pl-3 text-right font-bold">
                Porção
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key} className="border-b border-bonita-green-100 last:border-0">
                <th scope="row" className="py-2 pr-3 font-medium text-bonita-ink">
                  {row.label}
                </th>
                <td className="py-2 px-3 text-right text-bonita-gray-700">{row.per100g}</td>
                <td className="py-2 pl-3 text-right text-bonita-gray-700">{row.perPortion}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
