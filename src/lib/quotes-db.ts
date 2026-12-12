// Simple in-memory + localStorage based quote database
// In production, consider migrating to Vercel Postgres or similar

export interface StoredQuote {
  id: string;
  ref: string;
  nome: string;
  whatsapp: string;
  email?: string;
  cidade: string;
  tipoCliente?: string;
  observacoes?: string;
  items: Array<{
    id: string;
    nome: string;
    sabor?: string;
    marca?: string;
    categoria?: string;
    quantidade_texto?: string;
    qtd: number;
  }>;
  status: 'enviado' | 'contato_feito' | 'concluido' | 'cancelado';
  createdAt: string;
  updatedAt: string;
  emailSent: boolean;
  whatsappSent?: boolean;
  notes?: string;
}

// In-memory store for this session
const quotesInMemory: Map<string, StoredQuote> = new Map();

// Key for localStorage (browser-side) or file-based (server-side)
const QUOTES_STORAGE_KEY = 'bonita_quotes';

export function generateQuoteId(): string {
  return `Q-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export async function saveQuote(quote: Omit<StoredQuote, 'id' | 'updatedAt'>): Promise<StoredQuote> {
  const id = generateQuoteId();
  const storedQuote: StoredQuote = {
    ...quote,
    id,
    updatedAt: new Date().toISOString(),
  };

  quotesInMemory.set(id, storedQuote);

  // Try to persist to file (server-side) or localStorage (client-side)
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const existing = JSON.parse(window.localStorage.getItem(QUOTES_STORAGE_KEY) || '[]');
      existing.push(storedQuote);
      window.localStorage.setItem(QUOTES_STORAGE_KEY, JSON.stringify(existing));
    }
  } catch {
    // Fallback: in-memory only
  }

  return storedQuote;
}

export async function getQuotes(): Promise<StoredQuote[]> {
  // First try localStorage (browser)
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const stored = window.localStorage.getItem(QUOTES_STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch {
      // Fallback
    }
  }

  // Return in-memory quotes
  return Array.from(quotesInMemory.values());
}

export async function getQuoteById(id: string): Promise<StoredQuote | null> {
  return quotesInMemory.get(id) || null;
}

export async function updateQuote(id: string, updates: Partial<Omit<StoredQuote, 'id' | 'createdAt'>>): Promise<StoredQuote | null> {
  const quote = quotesInMemory.get(id);
  if (!quote) return null;

  const updated: StoredQuote = {
    ...quote,
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  quotesInMemory.set(id, updated);

  // Try to persist
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const existing = JSON.parse(window.localStorage.getItem(QUOTES_STORAGE_KEY) || '[]');
      const index = existing.findIndex((q: StoredQuote) => q.id === id);
      if (index >= 0) {
        existing[index] = updated;
        window.localStorage.setItem(QUOTES_STORAGE_KEY, JSON.stringify(existing));
      }
    }
  } catch {
    // Fallback: in-memory only
  }

  return updated;
}

export async function deleteQuote(id: string): Promise<boolean> {
  const deleted = quotesInMemory.delete(id);

  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const existing = JSON.parse(window.localStorage.getItem(QUOTES_STORAGE_KEY) || '[]');
      const filtered = existing.filter((q: StoredQuote) => q.id !== id);
      window.localStorage.setItem(QUOTES_STORAGE_KEY, JSON.stringify(filtered));
    }
  } catch {
    // Fallback
  }

  return deleted;
}
