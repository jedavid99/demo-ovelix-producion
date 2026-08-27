import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, RotateCcw, Check, ChevronDown, ChevronRight, Loader2, Shield, ExternalLink } from 'lucide-react';
import { toast } from '@/shared/components/ui/use-toast';
import { Button } from '@/shared/components/ui/button';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import {
  LayoutDashboard, Users, Settings, FileText, ShoppingCart,
  BarChart, Package, Truck, DollarSign, PieChart,
  ClipboardList, UserCog, Smartphone, MessageCircle,
  Building2, KeyRound,
} from 'lucide-react';
import api from '@/services/api';
import { LoadingState } from '@/shared/components/async/LoadingState';
import { ErrorState } from '@/shared/components/async/ErrorState';
import { PAGE_PERMISSIONS, PERMISSIONS } from '@/hooks/usePermissions';

interface UserPermissionsProps {
  userId: string;
  userName: string;
  userRole: string;
  onBack: () => void;
}

const iconMap: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
  dashboard: { icon: LayoutDashboard, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-500/10' },
  clients: { icon: Users, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-500/10' },
  sales: { icon: DollarSign, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-500/10' },
  stock: { icon: Package, color: 'text-violet-600 dark:text-violet-400', bg: 'bg-violet-500/10' },
  providers: { icon: Truck, color: 'text-orange-600 dark:text-orange-400', bg: 'bg-orange-500/10' },
  repairs: { icon: ClipboardList, color: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-500/10' },
  budgets: { icon: FileText, color: 'text-cyan-600 dark:text-cyan-400', bg: 'bg-cyan-500/10' },
  shipping: { icon: Truck, color: 'text-teal-600 dark:text-teal-400', bg: 'bg-teal-500/10' },
  cash: { icon: DollarSign, color: 'text-green-600 dark:text-green-400', bg: 'bg-green-500/10' },
  expenses: { icon: PieChart, color: 'text-pink-600 dark:text-pink-400', bg: 'bg-pink-500/10' },
  reports: { icon: BarChart, color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-500/10' },
  billing: { icon: FileText, color: 'text-sky-600 dark:text-sky-400', bg: 'bg-sky-500/10' },
  iphone: { icon: Smartphone, color: 'text-slate-600 dark:text-slate-400', bg: 'bg-slate-500/10' },
  whatsapp: { icon: MessageCircle, color: 'text-green-600 dark:text-green-400', bg: 'bg-green-500/10' },
  users: { icon: UserCog, color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-500/10' },
  companies: { icon: Building2, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-500/10' },
  roles: { icon: KeyRound, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-500/10' },
  developer: { icon: Settings, color: 'text-gray-600 dark:text-gray-400', bg: 'bg-gray-500/10' },
  audit: { icon: ClipboardList, color: 'text-orange-600 dark:text-orange-400', bg: 'bg-orange-500/10' },
  settings: { icon: Settings, color: 'text-muted-foreground', bg: 'bg-muted' },
};

const DefaultIcon = { icon: LayoutDashboard, color: 'text-muted-foreground', bg: 'bg-muted' };

const PAGE_ROUTES: Record<string, { main: string; sub: { label: string; path: string; permission: string }[] }> = {
  dashboard: {
    main: '/dashboard',
    sub: [
      { label: 'Dashboard principal', path: '/dashboard', permission: PERMISSIONS.DASHBOARD_VIEW },
    ],
  },
  clients: {
    main: '/clients',
    sub: [
      { label: 'Listar clientes', path: '/clients', permission: PERMISSIONS.CLIENTS_VIEW },
      { label: 'Crear cliente', path: '/clients/add', permission: PERMISSIONS.CLIENTS_CREATE },
      { label: 'Editar cliente', path: '/clients/:id', permission: PERMISSIONS.CLIENTS_EDIT },
      { label: 'Eliminar cliente', path: '/clients/:id', permission: PERMISSIONS.CLIENTS_DELETE },
    ],
  },
  sales: {
    main: '/sales',
    sub: [
      { label: 'Listar ventas', path: '/sales', permission: PERMISSIONS.SALES_VIEW },
      { label: 'Nueva venta', path: '/sales/add', permission: PERMISSIONS.SALES_CREATE },
      { label: 'Editar venta', path: '/sales/:id', permission: PERMISSIONS.SALES_EDIT },
      { label: 'Eliminar venta', path: '/sales/:id', permission: PERMISSIONS.SALES_DELETE },
    ],
  },
  stock: {
    main: '/stock',
    sub: [
      { label: 'Listar stock', path: '/stock', permission: PERMISSIONS.STOCK_VIEW },
      { label: 'Agregar producto', path: '/stock/add', permission: PERMISSIONS.STOCK_CREATE },
      { label: 'Editar producto', path: '/stock/:id/edit', permission: PERMISSIONS.STOCK_EDIT },
      { label: 'Eliminar producto', path: '/stock/:id', permission: PERMISSIONS.STOCK_DELETE },
      { label: 'Stock iPhone', path: '/stock/iphone', permission: PERMISSIONS.STOCK_VIEW },
      { label: 'Stock Repuestos', path: '/stock/repuestos', permission: PERMISSIONS.STOCK_VIEW },
    ],
  },
  providers: {
    main: '/providers',
    sub: [
      { label: 'Listar proveedores', path: '/providers', permission: PERMISSIONS.STOCK_VIEW },
      { label: 'Crear proveedor', path: '/providers/add', permission: PERMISSIONS.STOCK_CREATE },
      { label: 'Editar proveedor', path: '/providers/:id', permission: PERMISSIONS.STOCK_EDIT },
      { label: 'Órdenes de compra', path: '/providers/orders', permission: PERMISSIONS.STOCK_VIEW },
      { label: 'Nueva orden', path: '/providers/orders/add', permission: PERMISSIONS.STOCK_CREATE },
    ],
  },
  repairs: {
    main: '/reparaciones/list',
    sub: [
      { label: 'Listar reparaciones', path: '/reparaciones/list', permission: PERMISSIONS.REPAIRS_VIEW },
      { label: 'Nueva reparación', path: '/reparaciones/add', permission: PERMISSIONS.REPAIRS_CREATE },
      { label: 'Reparación rápida', path: '/reparaciones/quick-add', permission: PERMISSIONS.REPAIRS_CREATE },
      { label: 'Editar reparación', path: '/reparaciones/edit/:id', permission: PERMISSIONS.REPAIRS_EDIT },
      { label: 'Eliminar reparación', path: '/reparaciones/:id', permission: PERMISSIONS.REPAIRS_DELETE },
      { label: 'Asignar reparación', path: '/reparaciones/list', permission: PERMISSIONS.REPAIRS_ASSIGN },
      { label: 'Escáner QR', path: '/reparaciones/qr-scanner', permission: PERMISSIONS.REPAIRS_VIEW },
      { label: 'Costos de reparación', path: '/costos-reparaciones', permission: PERMISSIONS.REPAIRS_VIEW },
    ],
  },
  budgets: {
    main: '/reparaciones/budget-requests',
    sub: [
      { label: 'Solicitudes recibidas', path: '/reparaciones/budget-requests', permission: PERMISSIONS.BUDGETS_VIEW },
      { label: 'Crear presupuesto', path: '/reparaciones/budgets', permission: PERMISSIONS.BUDGETS_CREATE },
    ],
  },
  shipping: {
    main: '/envios',
    sub: [
      { label: 'Envíos', path: '/envios', permission: PERMISSIONS.STOCK_VIEW },
      { label: 'Seguimiento', path: '/envios/tracking', permission: PERMISSIONS.STOCK_VIEW },
      { label: 'Remises', path: '/envios/remises', permission: PERMISSIONS.STOCK_VIEW },
    ],
  },
  cash: {
    main: '/caja-diaria',
    sub: [
      { label: 'Ver caja diaria', path: '/caja-diaria', permission: PERMISSIONS.CASH_VIEW },
      { label: 'Abrir caja', path: '/caja-diaria', permission: PERMISSIONS.CASH_OPEN },
      { label: 'Cerrar caja', path: '/caja-diaria', permission: PERMISSIONS.CASH_CLOSE },
    ],
  },
  expenses: {
    main: '/expenses',
    sub: [
      { label: 'Listar gastos', path: '/expenses', permission: PERMISSIONS.EXPENSES_VIEW },
      { label: 'Registrar gasto', path: '/expenses/add', permission: PERMISSIONS.EXPENSES_CREATE },
      { label: 'Editar gasto', path: '/expenses/:id/edit', permission: PERMISSIONS.EXPENSES_EDIT },
      { label: 'Eliminar gasto', path: '/expenses/:id', permission: PERMISSIONS.EXPENSES_DELETE },
      { label: 'Categorías', path: '/expenses/categories', permission: PERMISSIONS.EXPENSES_VIEW },
    ],
  },
  reports: {
    main: '/reports',
    sub: [
      { label: 'Reportes generales', path: '/reports', permission: PERMISSIONS.REPORTS_VIEW },
      { label: 'Reporte de ventas', path: '/reports/sales', permission: PERMISSIONS.REPORTS_SALES },
      { label: 'Reporte de reparaciones', path: '/reports/repairs', permission: PERMISSIONS.REPORTS_REPAIRS },
      { label: 'Reporte de stock', path: '/reports/stock', permission: PERMISSIONS.REPORTS_STOCK },
      { label: 'Reporte financiero', path: '/reports/financial', permission: PERMISSIONS.REPORTS_VIEW },
    ],
  },
  billing: {
    main: '/billing',
    sub: [
      { label: 'Listar facturas', path: '/billing', permission: PERMISSIONS.SALES_VIEW },
      { label: 'Crear factura', path: '/billing/create', permission: PERMISSIONS.SALES_CREATE },
      { label: 'Facturación electrónica', path: '/billing/ARCA', permission: PERMISSIONS.SALES_VIEW },
      { label: 'Libro de IVA', path: '/billing/ARCA/iva', permission: PERMISSIONS.SALES_VIEW },
    ],
  },
  iphone: {
    main: '/iphone/sales',
    sub: [
      { label: 'Ventas iPhone', path: '/iphone/sales', permission: PERMISSIONS.SALES_VIEW },
      { label: 'Registros iPhone', path: '/iphone/records', permission: PERMISSIONS.SALES_VIEW },
      { label: 'Seguros iPhone', path: '/iphone/insurance', permission: PERMISSIONS.SALES_VIEW },
      { label: 'Programa de canje', path: '/iphone-canje', permission: PERMISSIONS.SALES_VIEW },
      { label: 'Nuevo canje', path: '/iphone-canje/new', permission: PERMISSIONS.SALES_CREATE },
    ],
  },
  whatsapp: {
    main: '/whatsapp',
    sub: [
      { label: 'WhatsApp', path: '/whatsapp', permission: PERMISSIONS.WHATSAPP_VIEW },
    ],
  },
  users: {
    main: '/developer/users',
    sub: [
      { label: 'Listar usuarios', path: '/developer/users', permission: PERMISSIONS.USERS_VIEW },
      { label: 'Crear usuario', path: '/developer/users', permission: PERMISSIONS.USERS_CREATE },
      { label: 'Editar usuario', path: '/developer/users', permission: PERMISSIONS.USERS_EDIT },
      { label: 'Eliminar usuario', path: '/developer/users', permission: PERMISSIONS.USERS_DELETE },
      { label: 'Gestionar permisos', path: '/developer/users', permission: PERMISSIONS.USERS_MANAGE_PERMISSIONS },
    ],
  },
  companies: {
    main: '/developer/companies',
    sub: [
      { label: 'Listar empresas', path: '/developer/companies', permission: PERMISSIONS.COMPANIES_VIEW },
      { label: 'Crear empresa', path: '/developer/companies', permission: PERMISSIONS.COMPANIES_CREATE },
      { label: 'Editar empresa', path: '/developer/companies', permission: PERMISSIONS.COMPANIES_EDIT },
      { label: 'Eliminar empresa', path: '/developer/companies', permission: PERMISSIONS.COMPANIES_DELETE },
    ],
  },
  roles: {
    main: '/developer/security/roles',
    sub: [
      { label: 'Listar roles', path: '/developer/security/roles', permission: PERMISSIONS.ROLES_VIEW },
      { label: 'Crear rol', path: '/developer/security/roles', permission: PERMISSIONS.ROLES_CREATE },
      { label: 'Editar rol', path: '/developer/security/roles', permission: PERMISSIONS.ROLES_EDIT },
      { label: 'Eliminar rol', path: '/developer/security/roles', permission: PERMISSIONS.ROLES_DELETE },
    ],
  },
  developer: {
    main: '/developer',
    sub: [
      { label: 'Panel de desarrollo', path: '/developer/dashboard', permission: PERMISSIONS.DEVELOPER_VIEW },
      { label: 'Monitoreo y logs', path: '/developer/monitoring/logs', permission: PERMISSIONS.DEVELOPER_MANAGE },
      { label: 'Base de datos', path: '/developer/database', permission: PERMISSIONS.DEVELOPER_MANAGE },
      { label: 'Backups', path: '/developer/backup/backups', permission: PERMISSIONS.DEVELOPER_MANAGE },
      { label: 'API Docs', path: '/developer/api/docs', permission: PERMISSIONS.DEVELOPER_VIEW },
      { label: 'Templates', path: '/developer/notifications/templates', permission: PERMISSIONS.DEVELOPER_MANAGE },
    ],
  },
  audit: {
    main: '/developer/security/audit',
    sub: [
      { label: 'Auditoría', path: '/developer/security/audit', permission: PERMISSIONS.AUDIT_VIEW },
    ],
  },
  settings: {
    main: '/settings',
    sub: [
      { label: 'Configuración', path: '/settings', permission: PERMISSIONS.SETTINGS_VIEW },
      { label: 'Editar configuración', path: '/settings', permission: PERMISSIONS.SETTINGS_EDIT },
      { label: 'Perfil', path: '/profile', permission: PERMISSIONS.SETTINGS_VIEW },
    ],
  },
};

export function UserPermissions({ userId, userName, userRole, onBack }: UserPermissionsProps) {
  const [userPerms, setUserPerms] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [expandedPages, setExpandedPages] = useState<Set<string>>(new Set());

  useEffect(() => { fetchUserPermissions(); }, [userId]);

  const fetchUserPermissions = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/permissions/user/${userId}`);
      const perms = response.data?.data?.permissions || response.data?.permissions || [];
      setUserPerms(new Set(perms));
    } catch (err) {
      toast({ title: 'Error', description: 'No pudimos cargar los permisos. Verificá tu conexión e intentá de nuevo.', variant: 'destructive' });
      setError('Error al cargar permisos');
    } finally { setLoading(false); }
  };

  const togglePage = (pageKey: string) => {
    const newExpanded = new Set(expandedPages);
    if (newExpanded.has(pageKey)) { newExpanded.delete(pageKey); }
    else { newExpanded.add(pageKey); }
    setExpandedPages(newExpanded);
  };

  const toggleSubPermission = (permission: string) => {
    const newPerms = new Set(userPerms);
    if (newPerms.has(permission)) { newPerms.delete(permission); }
    else { newPerms.add(permission); }
    setUserPerms(newPerms);
  };

  const toggleAllPagePermissions = (pageKey: string) => {
    const routes = PAGE_ROUTES[pageKey]?.sub || [];
    const allHave = routes.every(r => userPerms.has(r.permission));
    const newPerms = new Set(userPerms);
    routes.forEach(r => {
      if (allHave) { newPerms.delete(r.permission); }
      else { newPerms.add(r.permission); }
    });
    setUserPerms(newPerms);
  };

  const isPageFullyEnabled = (pageKey: string): boolean => {
    const routes = PAGE_ROUTES[pageKey]?.sub || [];
    return routes.length > 0 && routes.every(r => userPerms.has(r.permission));
  };

  const isPagePartiallyEnabled = (pageKey: string): boolean => {
    const routes = PAGE_ROUTES[pageKey]?.sub || [];
    const enabled = routes.filter(r => userPerms.has(r.permission)).length;
    return enabled > 0 && enabled < routes.length;
  };

  const savePermissions = async () => {
    try {
      setSaving(true); setError(null);
      await api.put(`/permissions/user/${userId}`, { permissions: Array.from(userPerms) });
      toast({ title: 'Éxito', description: 'Permisos guardados exitosamente' });
    } catch (err) {
      toast({ title: 'Error', description: 'No pudimos guardar los permisos. Verificá tu conexión e intentá de nuevo.', variant: 'destructive' });
      setError('Error al guardar permisos');
    } finally { setSaving(false); }
  };

  const handleResetClick = () => { setResetConfirmOpen(true); };

  const resetToRoleDefaults = async () => {
    setResetConfirmOpen(false);
    try {
      setSaving(true); setError(null);
      await api.put(`/permissions/user/${userId}/reset`);
      await fetchUserPermissions();
      toast({ title: 'Éxito', description: 'Permisos reseteados exitosamente' });
    } catch (err) {
      toast({ title: 'Error', description: 'No pudimos resetear los permisos. Verificá tu conexión e intentá de nuevo.', variant: 'destructive' });
      setError('Error al resetear permisos');
    } finally { setSaving(false); }
  };

  if (loading) { return <LoadingState label="Cargando permisos..." />; }

  const totalRoutes = Object.keys(PAGE_ROUTES).reduce((sum, k) => sum + (PAGE_ROUTES[k]?.sub?.length || 0), 0);
  const enabledRoutes = Object.keys(PAGE_ROUTES).reduce((sum, k) => {
    const routes = PAGE_ROUTES[k]?.sub || [];
    return sum + routes.filter(r => userPerms.has(r.permission)).length;
  }, 0);

  return (
    <div className="flex flex-col h-[85vh] bg-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-gradient-to-r from-muted/50 to-muted/30 shrink-0">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon-sm" onClick={onBack} className="shrink-0">
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-primary shrink-0" />
              <h2 className="text-base font-bold text-foreground">Accesos a Páginas</h2>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5 truncate">{userName} · {userRole}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="outline" size="sm" onClick={handleResetClick} disabled={saving}>
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> : <RotateCcw className="w-3.5 h-3.5 mr-1.5" />}
            Resetear
          </Button>
          <Button size="sm" onClick={savePermissions} disabled={saving}>
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> : <Save className="w-3.5 h-3.5 mr-1.5" />}
            {saving ? 'Guardando...' : 'Guardar'}
          </Button>
        </div>
      </div>

      {error && <ErrorState message={error} className="!py-3 mx-4 mt-3" />}

      {/* Route list */}
      <div className="flex-1 min-h-0 overflow-y-auto p-4">
        <div className="space-y-1.5 pb-4">
          {Object.entries(PAGE_ROUTES).map(([pageKey, pageRoutes]) => {
            const isExpanded = expandedPages.has(pageKey);
            const fullyEnabled = isPageFullyEnabled(pageKey);
            const partiallyEnabled = isPagePartiallyEnabled(pageKey);
            const iconConfig = iconMap[pageKey] || DefaultIcon;
            const IconComponent = iconConfig.icon;
            const enabledCount = pageRoutes.sub.filter(r => userPerms.has(r.permission)).length;
            const pageData = PAGE_PERMISSIONS[pageKey as keyof typeof PAGE_PERMISSIONS];

            return (
              <div key={pageKey} className={`rounded-xl border transition-all ${fullyEnabled ? 'border-primary/20 bg-primary/[0.02]' : 'border-border bg-card'}`}>
                {/* Page header row */}
                <div
                  className={`flex items-center gap-3 px-3.5 py-3 cursor-pointer transition-colors rounded-xl ${
                    isExpanded ? 'bg-muted/30' : 'hover:bg-muted/40'
                  }`}
                  onClick={() => togglePage(pageKey)}
                >
                  {/* Expand arrow */}
                  <div className="w-5 h-5 flex items-center justify-center shrink-0">
                    {isExpanded
                      ? <ChevronDown className="w-4 h-4 text-muted-foreground" />
                      : <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    }
                  </div>

                  {/* Icon */}
                  <div className={`w-8 h-8 rounded-lg ${iconConfig.bg} flex items-center justify-center shrink-0`}>
                    <IconComponent className={`w-4 h-4 ${iconConfig.color}`} />
                  </div>

                  {/* Title + route */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-foreground">{pageData?.title || pageKey}</span>
                    </div>
                    <div className="flex items-center gap-1 mt-0.5">
                      <ExternalLink className="w-3 h-3 text-muted-foreground/60" />
                      <code className="text-[11px] text-muted-foreground font-mono">{pageRoutes.main}</code>
                    </div>
                  </div>

                  {/* Count badge */}
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-[11px] font-bold px-1.5 py-0.5 rounded-md ${
                      fullyEnabled ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                    }`}>
                      {enabledCount}/{pageRoutes.sub.length}
                    </span>

                    {/* Master toggle */}
                    <button
                      role="switch"
                      aria-checked={fullyEnabled}
                      aria-label={`Acceso a ${pageData?.title || pageKey}`}
                      onClick={(e) => { e.stopPropagation(); toggleAllPagePermissions(pageKey); }}
                      className={`relative inline-flex h-[22px] w-[40px] shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                        fullyEnabled ? 'bg-primary' : partiallyEnabled ? 'bg-primary/50' : 'bg-input'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-[18px] w-[18px] rounded-full bg-white shadow-lg ring-0 transition-transform duration-200 ease-in-out ${
                          fullyEnabled || partiallyEnabled ? 'translate-x-[18px]' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {/* Sub-routes */}
                {isExpanded && (
                  <div className="px-4 pb-3 pt-1 border-t border-border/50">
                    <div className="space-y-1">
                      {pageRoutes.sub.map((route, idx) => {
                        const enabled = userPerms.has(route.permission);
                        return (
                          <div
                            key={idx}
                            className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all cursor-pointer ${
                              enabled
                                ? 'bg-primary/5 hover:bg-primary/10'
                                : 'hover:bg-muted/50'
                            }`}
                            onClick={() => toggleSubPermission(route.permission)}
                          >
                            {/* Toggle */}
                            <button
                              role="switch"
                              aria-checked={enabled}
                              aria-label={route.label}
                              className={`relative inline-flex h-[18px] w-[32px] shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                enabled ? 'bg-primary' : 'bg-input'
                              }`}
                            >
                              <span
                                className={`pointer-events-none inline-block h-[14px] w-[14px] rounded-full bg-white shadow-sm ring-0 transition-transform duration-200 ease-in-out ${
                                  enabled ? 'translate-x-[14px]' : 'translate-x-0'
                                }`}
                              />
                            </button>

                            {/* Label + path */}
                            <div className="flex-1 min-w-0">
                              <span className={`text-sm font-medium ${enabled ? 'text-foreground' : 'text-muted-foreground'}`}>
                                {route.label}
                              </span>
                              <div className="flex items-center gap-1 mt-0.5">
                                <code className="text-[10px] text-muted-foreground/70 font-mono">{route.path}</code>
                              </div>
                            </div>

                            {/* Check icon */}
                            {enabled && (
                              <Check className="w-4 h-4 text-primary shrink-0" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Summary footer - fixed at bottom */}
      <div className="shrink-0 flex items-center justify-between px-5 py-3 bg-muted/50 border-t border-border">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <p className="text-xs text-muted-foreground">
            <span className="font-bold text-foreground">{enabledRoutes}</span> de {totalRoutes} rutas con acceso
          </p>
        </div>
        <div className="w-24 h-1.5 bg-border rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-300"
            style={{ width: `${totalRoutes > 0 ? (enabledRoutes / totalRoutes) * 100 : 0}%` }}
          />
        </div>
      </div>

      <ConfirmDialog
        open={resetConfirmOpen}
        onOpenChange={setResetConfirmOpen}
        title="Resetear accesos"
        description="Se van a restaurar los accesos por defecto según el rol de este usuario. Los permisos personalizados se perderán."
        onConfirm={resetToRoleDefaults}
        confirmLabel="Resetear"
        loading={saving}
      />
    </div>
  );
}
