import { useState, useEffect, useCallback, useRef } from 'react';
import { useBusinessInfo, useBusinessInfoMutations } from '@/hooks/useBusinessInfo';
import { settingsApi } from '../services/settingsApi';
import { tenantPagesApi } from '../services/tenantPagesApi';
import { clearBusinessInfoCache } from '@/features/repairs/hooks/useRepairPDF/pdfConfig';
import type {
  PaymentMethod,
  TaxRate,
  BankAccount,
  NotificationPreference,
  Integration,
  PlanSubscription,
  RepairStateRequest,
  StockCategory,
} from '../types/settings.types';
import type { TenantPageConfig, TenantPageResponse } from '../types/tenantPage/tenantPage.types';

const SETTINGS_CACHE = new Map<string, { data: any; expires: number }>()
const CACHE_TTL = 60_000
function getCached<T>(key: string): T | null {
  const c = SETTINGS_CACHE.get(key)
  if (c && c.expires > Date.now()) return c.data as T
  return null
}
function setCached(key: string, data: any) {
  SETTINGS_CACHE.set(key, { data, expires: Date.now() + CACHE_TTL })
}

const PROFILE_REQUESTS = [
  settingsApi.getRepairStates,
  settingsApi.getRepairStateRequests,
  settingsApi.getPaymentMethods,
] as const;

export function useSettings() {
  const [section, setSection] = useState('business');
  const [isEditingBusiness, setIsEditingBusiness] = useState(false);

  const { data: businessInfo, loading, error, refetch, updateData } = useBusinessInfo();
  const { updateBusinessInfo, loading: mutationLoading } = useBusinessInfoMutations();

  // Datos de configuración
  const [repairStates, setRepairStates] = useState<string[]>([]);
  const [stateRequests, setStateRequests] = useState<RepairStateRequest[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [taxRates, setTaxRates] = useState<TaxRate[]>([]);
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
  const [notificationPrefs, setNotificationPrefs] = useState<NotificationPreference[]>([]);
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [plan, setPlan] = useState<PlanSubscription | null>(null);
  const [categories, setCategories] = useState<StockCategory[]>([]);
  const [tenantPageConfig, setTenantPageConfig] = useState<TenantPageConfig | null>(null);
  const [tenantPageEnabled, setTenantPageEnabled] = useState(false);
  const [tenantPageCompany, setTenantPageCompany] = useState<TenantPageResponse['company'] | null>(null);

  const [sectionLoading, setSectionLoading] = useState(true);
  const [configError, setConfigError] = useState<string | null>(null);
  const loadedSections = useRef<Set<string>>(new Set());

  // ---------- Carga por sección (solo lo que cada sección necesita) ----------

  const loadProfile = useCallback(async (opts?: { silent?: boolean }) => {
    const cachedStates = getCached<string[]>('repairStates')
    const cachedReqs = getCached<any[]>('stateRequests')
    const cachedPay = getCached<any[]>('paymentMethods')
    if (cachedStates) setRepairStates(cachedStates)
    if (cachedReqs) setStateRequests(cachedReqs)
    if (cachedPay) setPaymentMethods(cachedPay)
    if (cachedStates && cachedReqs && cachedPay) {
      // precargado — refresca en background
      if (opts?.silent) {
        Promise.allSettled(PROFILE_REQUESTS.map((fn) => fn())).then((results) => {
          if (results[0].status === 'fulfilled') { setRepairStates(results[0].value); setCached('repairStates', results[0].value) }
          if (results[1].status === 'fulfilled') { setStateRequests(results[1].value); setCached('stateRequests', results[1].value) }
          if (results[2].status === 'fulfilled') { setPaymentMethods(results[2].value); setCached('paymentMethods', results[2].value) }
        })
        return
      }
    }
    setSectionLoading(true);
    setConfigError(null);
    try {
      const results = await Promise.allSettled(PROFILE_REQUESTS.map((fn) => fn()));
      if (results[0].status === 'fulfilled') { setRepairStates(results[0].value); setCached('repairStates', results[0].value) }
      if (results[1].status === 'fulfilled') { setStateRequests(results[1].value); setCached('stateRequests', results[1].value) }
      if (results[2].status === 'fulfilled') { setPaymentMethods(results[2].value); setCached('paymentMethods', results[2].value) }
      const failed = results.find((r) => r.status === 'rejected') as PromiseRejectedResult | undefined;
      if (failed) setConfigError(failed.reason?.message || 'Error al cargar la configuración');
    } catch (e: any) {
      setConfigError(e?.message || 'Error al cargar la configuración');
    } finally {
      setSectionLoading(false);
    }
  }, []);

  const loadPlan = useCallback(async () => {
    try {
      setPlan(await settingsApi.getPlan());
    } catch {
      // La tarjeta del plan muestra un default si aún no hay plan
    }
  }, []);

  const loadCategories = useCallback(async () => {
    setSectionLoading(true);
    setConfigError(null);
    try {
      setCategories(await settingsApi.getCategories());
    } catch (e: any) {
      setConfigError(e?.message || 'Error al cargar las categorías');
    } finally {
      setSectionLoading(false);
    }
  }, []);

  const loadTaxes = useCallback(async () => {
    setSectionLoading(true);
    setConfigError(null);
    try {
      const [rates, accounts] = await Promise.all([
        settingsApi.getTaxRates(),
        settingsApi.getBankAccounts(),
      ]);
      setTaxRates(rates);
      setBankAccounts(accounts);
    } catch (e: any) {
      setConfigError(e?.message || 'Error al cargar impuestos y pagos');
    } finally {
      setSectionLoading(false);
    }
  }, []);

  const loadNotifications = useCallback(async () => {
    setSectionLoading(true);
    setConfigError(null);
    try {
      setNotificationPrefs(await settingsApi.getNotificationPreferences());
    } catch (e: any) {
      setConfigError(e?.message || 'Error al cargar las notificaciones');
    } finally {
      setSectionLoading(false);
    }
  }, []);

  const loadApi = useCallback(async () => {
    setSectionLoading(true);
    setConfigError(null);
    try {
      setIntegrations(await settingsApi.getIntegrations());
    } catch (e: any) {
      setConfigError(e?.message || 'Error al cargar las integraciones');
    } finally {
      setSectionLoading(false);
    }
  }, []);

  const loadTenantPage = useCallback(async () => {
    try {
      const res = await tenantPagesApi.get();
      setTenantPageConfig(res.config);
      setTenantPageEnabled(!!res.enabled);
      setTenantPageCompany(res.company);
    } catch {
      // TenantPageSection maneja sus propios errores
    }
  }, []);

  const loadPdf = useCallback(async () => {
    try {
      const res = await settingsApi.getBusinessInfo();
      setCached('pdf', res);
    } catch {
      // PDF section maneja sus propios errores
    } finally {
      setSectionLoading(false);
    }
  }, []);

  const sectionLoaders: Record<string, () => Promise<void>> = {
    business: loadProfile,
    Categoria: loadCategories,
    taxes: loadTaxes,
    notificationes: loadNotifications,
    api: loadApi,
    plan: loadPlan,
    tenantPage: loadTenantPage,
    pdf: loadPdf,
  };

  // Carga inicial: solo la sección actual y datos esenciales
  useEffect(() => {
    loadProfile();
    loadPlan();
    loadedSections.current.add('business');
    loadedSections.current.add('plan');
  }, [loadProfile, loadPlan]);

  // Cambio de sección: carga perezosa solo si no se cargó antes
  useEffect(() => {
    const loader = sectionLoaders[section];
    if (loader && !loadedSections.current.has(section)) {
      loadedSections.current.add(section);
      loader();
    }
  }, [section, sectionLoaders]);

  const reloadCurrent = useCallback(() => {
    const loader = sectionLoaders[section];
    if (loader) loader();
  }, [section, sectionLoaders]);

  const handleBusinessEdit = async (data: any) => {
    // Actualización optimista: mostrar cambios inmediatamente
    if (businessInfo) {
      const updatedData = { ...businessInfo, ...data };
      updateData(updatedData);
    }
    
    setIsEditingBusiness(false);
    
    try {
      const result = await updateBusinessInfo(data);
      if (result) {
        // Limpiar caché del PDF para actualización inmediata
        clearBusinessInfoCache();
        // NO hacer refetch inmediato para mantener los datos optimistas visibles
        // El refetch se hará en la próxima carga de página o manualmente
      }
    } catch (error) {
      // Si falla, restaurar datos originales
      refetch();
    }
  };

  return {
    section,
    setSection,
    isEditingBusiness,
    setIsEditingBusiness,
    businessInfo,
    loading,
    error,
    mutationLoading,
    refetch,
    handleBusinessEdit,
    sectionLoading,
    configError,
    reloadCurrent,
    repairStates,
    stateRequests,
    setStateRequests,
    paymentMethods,
    setPaymentMethods,
    taxRates,
    setTaxRates,
    bankAccounts,
    setBankAccounts,
    notificationPrefs,
    setNotificationPrefs,
    integrations,
    setIntegrations,
    plan,
    setPlan,
    categories,
    setCategories,
    tenantPageConfig,
    setTenantPageConfig,
    tenantPageEnabled,
    setTenantPageEnabled,
    tenantPageCompany,
    setTenantPageCompany,
  };
}
