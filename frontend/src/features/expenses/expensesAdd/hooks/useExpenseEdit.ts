import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from '@/shared/components/ui/use-toast';
import { expenseService } from '@/services/expenseService';
import api from '@/services/api';
import type { ExpenseForm } from '../types';
import type { MetodoPagoGasto } from '@/types/expense.types';

const PAYMENT_METHOD_MAP: Record<string, MetodoPagoGasto> = {
  cash: 'efectivo',
  card: 'tarjeta',
  bank: 'transferencia',
};

const REVERSE_PAYMENT_MAP: Record<string, string> = {
  efectivo: 'cash',
  tarjeta: 'card',
  transferencia: 'bank',
};

async function uploadFileToR2(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('folder', 'gastos');
  const res = await api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  const data = res.data?.data ?? res.data;
  return data.url;
}

export function useExpenseEdit() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [form, setForm] = useState<ExpenseForm>({
    title: '', amount: '', date: '', category: '', notes: '', receiptNumber: '', paymentMethod: 'cash',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [existingFileUrl, setExistingFileUrl] = useState<string | null>(null);

  const fetchExpense = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const data = await expenseService.getById(id);
      const raw = data as unknown as Record<string, unknown>;
      const expense = (raw?.data ?? data) as Record<string, unknown>;
      setForm({
        title: (expense.descripcion as string) || '',
        amount: String(expense.monto ?? ''),
        date: expense.fecha ? new Date(expense.fecha as string).toISOString().split('T')[0] : '',
        category: (expense.categoria as string) || '',
        notes: (expense.notas as string) || '',
        receiptNumber: (expense.numero_comprobante as string) || '',
        paymentMethod: REVERSE_PAYMENT_MAP[expense.metodo_pago as string] || 'cash',
      });
      if (expense.comprobante_url) {
        setExistingFileUrl(expense.comprobante_url as string);
      }
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } }; message?: string };
      toast({
        title: 'Error',
        description: e?.response?.data?.message || e?.message || 'No se pudo cargar el gasto',
        variant: 'destructive',
      });
      navigate('/expenses');
    } finally {
      setIsLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => { fetchExpense(); }, [fetchExpense]);

  const handleChange = (field: string, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!form.title.trim()) newErrors.title = 'La descripción es obligatoria';
    if (!form.amount || parseFloat(form.amount) <= 0) newErrors.amount = 'El monto debe ser mayor a 0';
    if (!form.date) newErrors.date = 'La fecha es obligatoria';
    if (!form.category) newErrors.category = 'La categoría es obligatoria';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent, file?: File | null) => {
    e.preventDefault();
    if (!validate() || !id) return;
    setIsSaving(true);
    try {
      let comprobanteUrl: string | undefined = existingFileUrl ?? undefined;
      if (file) {
        comprobanteUrl = await uploadFileToR2(file);
      }

      await expenseService.update(id, {
        descripcion: form.title.trim(),
        categoria: form.category,
        notas: form.notes.trim() || undefined,
        numero_comprobante: form.receiptNumber.trim() || undefined,
        comprobante_url: comprobanteUrl,
        monto: parseFloat(form.amount),
        moneda: 'ARS',
        metodo_pago: PAYMENT_METHOD_MAP[form.paymentMethod] || 'efectivo',
        fecha: new Date(form.date).toISOString(),
      });
      toast({ title: 'Éxito', description: 'Gasto actualizado correctamente' });
      navigate('/expenses');
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } }; message?: string };
      toast({
        title: 'Error',
        description: e?.response?.data?.message || e?.message || 'No se pudo actualizar el gasto',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return {
    form, isLoading, isSaving, errors, existingFileUrl,
    handleChange, handleSubmit, navigate, id,
  };
}
