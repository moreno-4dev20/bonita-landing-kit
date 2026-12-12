'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronLeft, Download, Trash2, Eye, EyeOff } from 'lucide-react';

interface QuoteItem {
  id: string;
  nome: string;
  sabor?: string;
  marca?: string;
  categoria?: string;
  quantidade_texto?: string;
  qtd: number;
}

interface Quote {
  id: string;
  ref: string;
  nome: string;
  whatsapp: string;
  email?: string;
  cidade: string;
  tipoCliente?: string;
  observacoes?: string;
  items: QuoteItem[];
  createdAt: string;
  status?: 'enviado' | 'contato_feito' | 'concluido' | 'cancelado';
  notes?: string;
}

const QUOTES_STORAGE_KEY = 'bonita_quotes';
const ADMIN_PASSWORD = 'admin123';

export default function AdminDashboard() {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [selectedQuote, setSelectedQuote] = useState<Quote | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('todos');
  const [loading, setLoading] = useState(true);

  // Load quotes from localStorage
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const stored = typeof window !== 'undefined' ? window.localStorage.getItem(QUOTES_STORAGE_KEY) : null;
        if (stored) {
          setQuotes(JSON.parse(stored));
        }
      } catch (error) {
        console.error('Erro ao carregar orçamentos:', error);
      }
      setLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setAuthenticated(true);
      setPassword('');
    } else {
      alert('Senha incorreta');
      setPassword('');
    }
  };

  const handleDeleteQuote = (id: string) => {
    if (confirm('Tem certeza que deseja deletar este orçamento?')) {
      const updated = quotes.filter((q) => q.id !== id);
      setQuotes(updated);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(QUOTES_STORAGE_KEY, JSON.stringify(updated));
      }
      if (selectedQuote?.id === id) {
        setSelectedQuote(null);
      }
    }
  };

  const handleUpdateStatus = (id: string, status: Quote['status']) => {
    const updated = quotes.map((q) =>
      q.id === id ? { ...q, status, updatedAt: new Date().toISOString() } : q
    );
    setQuotes(updated);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(QUOTES_STORAGE_KEY, JSON.stringify(updated));
    }
    if (selectedQuote?.id === id) {
      setSelectedQuote({ ...selectedQuote, status });
    }
  };

  const handleExportCSV = () => {
    const headers = ['ID', 'Ref', 'Nome', 'WhatsApp', 'Email', 'Cidade', 'Tipo Cliente', 'Itens', 'Status', 'Data'];
    const rows = quotes.map((q) => [
      q.id,
      q.ref,
      q.nome,
      q.whatsapp,
      q.email || '',
      q.cidade,
      q.tipoCliente || '',
      q.items.length,
      q.status || 'enviado',
      new Date(q.createdAt).toLocaleDateString('pt-BR'),
    ]);

    let csv = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orcamentos-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const filteredQuotes =
    filterStatus === 'todos' ? quotes : quotes.filter((q) => (q.status || 'enviado') === filterStatus);

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-bonita-cream-100 to-bonita-green-100 flex items-center justify-center px-4">
        <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md">
          <h1 className="text-2xl font-bold text-bonita-ink mb-2">Admin - Bonita Alimentos</h1>
          <p className="text-bonita-gray-700 mb-6">Visualizar Orçamentos</p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-bonita-ink mb-2">Senha Admin</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Digite a senha"
                className="w-full px-4 py-2 border border-bonita-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-bonita-green-700"
                autoFocus
              />
            </div>
            <button
              type="submit"
              className="w-full bg-bonita-green-700 text-white py-2 rounded-lg font-semibold hover:bg-bonita-green-900 transition-colors"
            >
              Entrar
            </button>
          </form>

          <div className="mt-6 p-4 bg-bonita-green-50 rounded-lg border border-bonita-green-200">
            <p className="text-xs text-bonita-gray-700">
              <strong>Demo:</strong> Use a senha <code className="bg-white px-2 py-1 rounded">admin123</code>
            </p>
          </div>

          <div className="mt-6 text-center">
            <Link href="/" className="text-bonita-green-700 hover:text-bonita-green-900 font-medium">
              ← Voltar ao site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bonita-white">
      {/* Header */}
      <div className="bg-bonita-green-700 text-white">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/" className="hover:bg-bonita-green-600 p-2 rounded transition-colors">
                <ChevronLeft size={24} />
              </Link>
              <div>
                <h1 className="text-2xl font-bold">Orçamentos Recebidos</h1>
                <p className="text-bonita-green-100">Total: {quotes.length} orçamentos</p>
              </div>
            </div>
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-2 bg-bonita-green-600 hover:bg-bonita-green-500 px-4 py-2 rounded-lg font-medium transition-colors"
            >
              <Download size={18} />
              Exportar CSV
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {loading ? (
          <div className="text-center py-12">
            <p className="text-bonita-gray-700">Carregando orçamentos...</p>
          </div>
        ) : quotes.length === 0 ? (
          <div className="text-center py-12 bg-bonita-green-50 rounded-lg border border-bonita-green-200">
            <p className="text-bonita-gray-700 mb-2">Nenhum orçamento ainda</p>
            <p className="text-sm text-bonita-gray-500">Os orçamentos enviados aparecerão aqui</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Tabela de Orçamentos */}
            <div className="lg:col-span-2">
              {/* Filtros */}
              <div className="mb-6 flex flex-wrap gap-2">
                {['todos', 'enviado', 'contato_feito', 'concluido', 'cancelado'].map((status) => (
                  <button
                    key={status}
                    onClick={() => setFilterStatus(status)}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      filterStatus === status
                        ? 'bg-bonita-green-700 text-white'
                        : 'bg-bonita-green-100 text-bonita-green-700 hover:bg-bonita-green-200'
                    }`}
                  >
                    {status === 'todos' ? 'Todos' : status.replace('_', ' ').toUpperCase()}
                  </button>
                ))}
              </div>

              {/* Tabela */}
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-bonita-green-50 border-b border-bonita-green-200">
                    <tr>
                      <th className="px-6 py-3 text-left font-semibold text-bonita-ink">ID / Ref</th>
                      <th className="px-6 py-3 text-left font-semibold text-bonita-ink">Cliente</th>
                      <th className="px-6 py-3 text-left font-semibold text-bonita-ink">Itens</th>
                      <th className="px-6 py-3 text-left font-semibold text-bonita-ink">Status</th>
                      <th className="px-6 py-3 text-left font-semibold text-bonita-ink">Data</th>
                      <th className="px-6 py-3 text-left font-semibold text-bonita-ink">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-bonita-green-100">
                    {filteredQuotes.map((quote) => (
                      <tr key={quote.id} className="hover:bg-bonita-green-50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="text-xs text-bonita-gray-500">{quote.id.substring(0, 8)}</div>
                          <div className="font-medium text-bonita-ink">{quote.ref}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-medium text-bonita-ink">{quote.nome}</div>
                          <div className="text-xs text-bonita-gray-500">{quote.whatsapp}</div>
                        </td>
                        <td className="px-6 py-4 text-bonita-ink">{quote.items.length} itens</td>
                        <td className="px-6 py-4">
                          <select
                            value={quote.status || 'enviado'}
                            onChange={(e) =>
                              handleUpdateStatus(quote.id, e.target.value as Quote['status'])
                            }
                            className="px-2 py-1 rounded text-xs font-medium bg-bonita-green-100 text-bonita-green-700 border-0 cursor-pointer hover:bg-bonita-green-200"
                          >
                            <option value="enviado">Enviado</option>
                            <option value="contato_feito">Contato</option>
                            <option value="concluido">Concluído</option>
                            <option value="cancelado">Cancelado</option>
                          </select>
                        </td>
                        <td className="px-6 py-4 text-xs text-bonita-gray-500">
                          {new Date(quote.createdAt).toLocaleDateString('pt-BR', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                        <td className="px-6 py-4 flex gap-2">
                          <button
                            onClick={() => setSelectedQuote(quote)}
                            className="text-bonita-green-700 hover:text-bonita-green-900 p-1"
                            title="Visualizar"
                          >
                            <Eye size={18} />
                          </button>
                          <button
                            onClick={() => handleDeleteQuote(quote.id)}
                            className="text-red-600 hover:text-red-800 p-1"
                            title="Deletar"
                          >
                            <Trash2 size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Detalhe do Orçamento */}
            <div className="lg:col-span-1">
              {selectedQuote ? (
                <div className="bg-white rounded-lg shadow p-6 sticky top-20">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-bonita-ink">Detalhes</h2>
                    <button
                      onClick={() => setSelectedQuote(null)}
                      className="text-bonita-gray-500 hover:text-bonita-ink"
                    >
                      <EyeOff size={18} />
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <p className="text-xs text-bonita-gray-500 uppercase font-semibold">ID</p>
                      <p className="text-sm text-bonita-ink font-mono break-all">{selectedQuote.id}</p>
                    </div>

                    <div>
                      <p className="text-xs text-bonita-gray-500 uppercase font-semibold">Ref</p>
                      <p className="text-sm font-bold text-bonita-green-700">{selectedQuote.ref}</p>
                    </div>

                    <div>
                      <p className="text-xs text-bonita-gray-500 uppercase font-semibold">Cliente</p>
                      <p className="text-sm text-bonita-ink">{selectedQuote.nome}</p>
                    </div>

                    <div>
                      <p className="text-xs text-bonita-gray-500 uppercase font-semibold">WhatsApp</p>
                      <a
                        href={`https://wa.me/${selectedQuote.whatsapp.replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-bonita-green-700 hover:text-bonita-green-900 font-medium"
                      >
                        {selectedQuote.whatsapp}
                      </a>
                    </div>

                    {selectedQuote.email && (
                      <div>
                        <p className="text-xs text-bonita-gray-500 uppercase font-semibold">Email</p>
                        <p className="text-sm text-bonita-ink break-all">{selectedQuote.email}</p>
                      </div>
                    )}

                    <div>
                      <p className="text-xs text-bonita-gray-500 uppercase font-semibold">Cidade</p>
                      <p className="text-sm text-bonita-ink">{selectedQuote.cidade}</p>
                    </div>

                    {selectedQuote.tipoCliente && (
                      <div>
                        <p className="text-xs text-bonita-gray-500 uppercase font-semibold">Tipo</p>
                        <p className="text-sm text-bonita-ink">{selectedQuote.tipoCliente}</p>
                      </div>
                    )}

                    {selectedQuote.observacoes && (
                      <div>
                        <p className="text-xs text-bonita-gray-500 uppercase font-semibold">Observações</p>
                        <p className="text-sm text-bonita-ink">{selectedQuote.observacoes}</p>
                      </div>
                    )}

                    <div className="border-t border-bonita-green-200 pt-4">
                      <p className="text-xs text-bonita-gray-500 uppercase font-semibold mb-2">Itens</p>
                      <div className="space-y-2">
                        {selectedQuote.items.map((item, i) => (
                          <div key={i} className="text-sm bg-bonita-green-50 p-2 rounded">
                            <p className="font-medium text-bonita-ink">{item.nome}</p>
                            <div className="text-xs text-bonita-gray-600 flex justify-between">
                              <span>{item.qtd}x</span>
                              <span>{item.quantidade_texto}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-bonita-green-50 rounded-lg p-6 border border-bonita-green-200 text-center">
                  <Eye size={32} className="mx-auto text-bonita-green-300 mb-3" />
                  <p className="text-bonita-gray-700">Clique em um orçamento para ver detalhes</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
