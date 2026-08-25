import { useState, useEffect, useCallback } from 'react';
import { expenseService } from '@/services/expenseService';
import { Expense, ExpenseFilters, ExpenseListMeta, ExpenseSummary } from '@/types/expense.types';

interface UseExpensesResult {
  data: Expense[];
  meta: ExpenseListMeta | null;
  total: number;
  totalPages: number;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export const useExpenses = (filters?: ExpenseFilters): UseExpensesResult => {
  const [data, setData] = useState<Expense[]>([]);
  const [meta, setMeta] = useState<ExpenseListMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await expenseService.list(filters);
      const raw = response as unknown as Record<string, unknown>;
      const inner = raw?.data as Record<string, unknown> | undefined;
      const arr = (inner?.data ?? inner) as Expense[];
      const innerMeta = (inner?.meta as ExpenseListMeta | undefined) ?? null;
      setData(Array.isArray(arr) ? arr : []);
      setMeta(innerMeta);
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } }; message?: string };
      setError(e?.response?.data?.message || e?.message || 'Error al cargar gastos');
      setData([]);
      setMeta(null);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return {
    data,
    meta,
    total: meta?.total ?? data.length ?? 0,
    totalPages: meta?.totalPages ?? 1,
    loading,
    error,
    refetch: fetch,
  };
};

export const useExpense = (id: string) => {
  const [data, setData] = useState<Expense | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const response = await expenseService.getById(id);
      setData(response);
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } }; message?: string };
      setError(e?.response?.data?.message || e?.message || 'Error al cargar el gasto');
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { data, loading, error, refetch: fetch };
};

export const useExpenseSummary = () => {
  const [data, setData] = useState<ExpenseSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await expenseService.getSummary();
      const raw = response as unknown as Record<string, unknown>;
      const summary = (raw?.data ?? response) as ExpenseSummary;
      setData(summary);
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } }; message?: string };
      setError(e?.response?.data?.message || e?.message || 'Error al cargar resumen');
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { data, loading, error, refetch: fetch };
};
