import fs from 'fs';
import path from 'path';
import * as XLSX from 'xlsx';

const PRODUCTS_FILE = path.join(process.cwd(), 'data', 'products.json');
const EXCEL_FILE = path.join(process.cwd(), 'assets', 'originais', 'tabela-precos-bonita.xlsx');

interface ExcelProduto {
  nome: string;
  sabor: string | null;
  peso_texto: string | null;
  valor_centavos: number;
}

interface CategoriaSheet {
  categoria: string;
  produtos: ExcelProduto[];
}

function parseExcel(): CategoriaSheet[] {
  const wb = XLSX.readFile(EXCEL_FILE);
  const sheetName = 'Tabela de Preços';
  const sheet = wb.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as string[][];

  const result: CategoriaSheet[] = [];
  let currentCategoria = '';
  let headerCount = 0;

  for (let i = 0; i < data.length; i++) {
    const row = data[i];
    if (row.length === 0) continue;

    const firstCell = String(row[0] ?? '').trim();

    if (
      firstCell === 'CONSERVAS' ||
      firstCell === 'PETISCOS A VINAGRETE' ||
      firstCell === 'AMENDOIM CROCANTE (qualquer sabor)' ||
      firstCell === 'OVOS IN NATURA'
    ) {
      currentCategoria = firstCell.replace(' (qualquer sabor)', '');
      headerCount = 0;
      continue;
    }

    if (firstCell.includes('Contato:') || firstCell.includes('Valores sujeitos')) continue;

    if (
      firstCell === 'Produto' ||
      firstCell === 'Sabor' ||
      firstCell === 'Peso' ||
      firstCell === 'Peso líquido' ||
      firstCell === 'Quantidade' ||
      firstCell === 'Peso drenado'
    ) {
      headerCount++;
      continue;
    }

    if (headerCount === 0) continue;

    if (row.length >= 4 && typeof row[3] === 'number') {
      const nome = String(row[0] ?? '').trim();
      const peso = row[1] ? String(row[1]).trim() : null;
      const valor = row[3] as number;

      let sabor: string | null = null;
      let peso_texto: string | null = null;

      if (currentCategoria === 'AMENDOIM CROCANTE') {
        sabor = nome;
        peso_texto = peso;
      } else if (currentCategoria === 'OVOS IN NATURA') {
        sabor = null;
        peso_texto = nome.includes('–') ? nome.split('–')[1].trim() : null;
      } else {
        sabor = null;
        peso_texto = peso;
      }

      result.push({
        categoria: currentCategoria,
        produtos: [{ nome, sabor, peso_texto, valor_centavos: Math.round(valor * 100) }],
      });
    }
  }

  return result;
}

function updateProductPrices(
  products: {
    produtos: Array<{
      id: string;
      nome: string;
      sabor: string | null;
      quantidade_texto: string | null;
      preco_centavos: number;
    }>;
  },
  excelData: CategoriaSheet[]
): {
  produtos: Array<{
    id: string;
    nome: string;
    sabor: string | null;
    quantidade_texto: string | null;
    preco_centavos: number;
  }>;
} {
  const data = products as {
    produtos: Array<{
      id: string;
      nome: string;
      sabor: string | null;
      quantidade_texto: string | null;
      preco_centavos: number;
    }>;
  };

  const updatedProdutos = data.produtos.map((p) => {
    const excelEntry = excelData.find((cat) =>
      cat.produtos.some(
        (ep) => ep.nome === p.nome && ep.sabor === p.sabor && ep.peso_texto === p.quantidade_texto
      )
    );

    if (excelEntry && excelEntry.produtos.length > 0) {
      return {
        ...p,
        preco_centavos: excelEntry.produtos[0].valor_centavos,
      };
    }

    return p;
  });

  return {
    ...data,
    produtos: updatedProdutos,
  };
}

function main() {
  console.log('🔍 Lendo tabela de preços do Excel...');

  try {
    const excelData = parseExcel();
    console.log(`   • Categorias encontradas: ${excelData.length}`);

    const totalProdutos = excelData.reduce((sum, cat) => sum + cat.produtos.length, 0);
    console.log(`   • Total de produtos na planilha: ${totalProdutos}`);

    const rawData = fs.readFileSync(PRODUCTS_FILE, 'utf-8');
    const productsData = JSON.parse(rawData) as {
      produtos: Array<{
        id: string;
        nome: string;
        sabor: string | null;
        quantidade_texto: string | null;
        preco_centavos: number;
      }>;
    };
    const updatedData = updateProductPrices(productsData, excelData);

    fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(updatedData, null, 2));
    console.log(`\n✅ Arquivo atualizado: ${PRODUCTS_FILE}`);

    const changedCount = productsData.produtos.filter(
      (p, i) =>
        p.preco_centavos !== (updatedData.produtos[i] as { preco_centavos: number }).preco_centavos
    ).length;

    if (changedCount > 0) {
      console.log(`\n💰 ${changedCount} produtos com preço alterado`);
    } else {
      console.log('\nℹ️  Nenhum preço alterado.');
    }
  } catch (error) {
    console.error('❌ Erro:', error);
    process.exit(1);
  }
}

main();
