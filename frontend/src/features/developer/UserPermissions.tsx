import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, RotateCcw, Check, ChevronDown, ChevronRight } from 'lucide-react';
import { toast } from '@/shared/components/ui/use-toast';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import {
  LayoutDashboard, Users, Settings, FileText, ShoppingCart,
  BarChart, Calendar, Mail, MessageSquare, ClipboardList,
  UserCog, Home, Package, Truck, DollarSign, PieChart,
  Layers, Box, Menu,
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

const iconMap: Record<string, React.ElementType> = {
  dashboard: LayoutDashboard, users: Users, settings: Settings,
  reports: FileText, orders: ShoppingCart, analytics: BarChart,
  calendar: Calendar, email: Mail, chat: MessageSquare,
  tasks: ClipboardList, profile: UserCog, home: Home,
  inventory: Package, shipping: Truck, finance: DollarSign,
  stats: PieChart, categories: Layers, products: Box, navigation: Menu,
};

const DefaultIcon = LayoutDashboard;

// Sub-permisos disponibles para mostrar por página
const SUB_PERMISSIONS: Record<string, { key: string; label: string; permission: string }[]> = {
  dashboard: [
    { key: 'view', label: 'Ver', permission: PERMISSIONS.DASHBOARD_VIEW },
  ],
  clients: [
    { key: 'view', label: 'Ver', permission: PERMISSIONS.CLIENTS_VIEW },
    { key: 'create', label: 'Crear', permission: PERMISSIONS.CLIENTS_CREATE },
    { key: 'edit', label: 'Editar', permission: PERMISSIONS.CLIENTS_EDIT },
    { key: 'delete', label: 'Eliminar', permission: PERMISSIONS.CLIENTS_DELETE },
  ],
  sales: [
    { key: 'view', label: 'Ver', permission: PERMISSIONS.SALES_VIEW },
    { key: 'create', label: 'Crear', permission: PERMISSIONS.SALES_CREATE },
    { key: 'edit', label: 'Editar', permission: PERMISSIONS.SALES_EDIT },
    { key: 'delete', label: 'Eliminar', permission: PERMISSIONS.SALES_DELETE },
  ],
  stock: [
    { key: 'view', label: 'Ver', permission: PERMISSIONS.STOCK_VIEW },
    { key: 'create', label: 'Crear', permission: PERMISSIONS.STOCK_CREATE },
    { key: 'edit', label: 'Editar', permission: PERMISSIONS.STOCK_EDIT },
    { key: 'delete', label: 'Eliminar', permission: PERMISSIONS.STOCK_DELETE },
  ],
  providers: [
    { key: 'view', label: 'Ver', permission: PERMISSIONS.STOCK_VIEW },
    { key: 'create', label: 'Crear', permission: PERMISSIONS.STOCK_CREATE },
    { key: 'edit', label: 'Editar', permission: PERMISSIONS.STOCK_EDIT },
  ],
  repairs: [
    { key: 'view', label: 'Ver', permission: PERMISSIONS.REPAIRS_VIEW },
    { key: 'create', label: 'Crear', permission: PERMISSIONS.REPAIRS_CREATE },
    { key: 'edit', label: 'Editar', permission: PERMISSIONS.REPAIRS_EDIT },
    { key: 'delete', label: 'Eliminar', permission: PERMISSIONS.REPAIRS_DELETE },
    { key: 'assign', label: 'Asignar', permission: PERMISSIONS.REPAIRS_ASSIGN },
  ],
  budgets: [
    { key: 'view', label: 'Ver', permission: PERMISSIONS.BUDGETS_VIEW },
    { key: 'create', label: 'Crear', permission: PERMISSIONS.BUDGETS_CREATE },
  ],
  shipping: [
    { key: 'view', label: 'Ver', permission: PERMISSIONS.STOCK_VIEW },
  ],
  cash: [
    { key: 'view', label: 'Ver', permission: PERMISSIONS.CASH_VIEW },
    { key: 'open', label: 'Abrir', permission: PERMISSIONS.CASH_OPEN },
    { key: 'close', label: 'Cerrar', permission: PERMISSIONS.CASH_CLOSE },
  ],
  expenses: [
    { key: 'view', label: 'Ver', permission: PERMISSIONS.EXPENSES_VIEW },
    { key: 'create', label: 'Crear', permission: PERMISSIONS.EXPENSES_CREATE },
    { key: 'edit', label: 'Editar', permission: PERMISSIONS.EXPENSES_EDIT },
    { key: 'delete', label: 'Eliminar', permission: PERMISSIONS.EXPENSES_DELETE },
  ],
  reports: [
    { key: 'view', label: 'Ver', permission: PERMISSIONS.REPORTS_VIEW },
    { key: 'sales', label: 'Ventas', permission: PERMISSIONS.REPORTS_SALES },
    { key: 'repairs', label: 'Reparaciones', permission: PERMISSIONS.REPORTS_REPAIRS },
    { key: 'stock', label: 'Stock', permission: PERMISSIONS.REPORTS_STOCK },
  ],
  billing: [
    { key: 'view', label: 'Ver', permission: PERMISSIONS.SALES_VIEW },
    { key: 'create', label: 'Crear', permission: PERMISSIONS.SALES_CREATE },
  ],
  iphone: [
    { key: 'view', label: 'Ver', permission: PERMISSIONS.SALES_VIEW },
    { key: 'create', label: 'Vender', permission: PERMISSIONS.SALES_CREATE },
  ],
  whatsapp: [
    { key: 'view', label: 'Ver', permission: PERMISSIONS.WHATSAPP_VIEW },
  ],
  users: [
    { key: 'view', label: 'Ver', permission: PERMISSIONS.USERS_VIEW },
    { key: 'create', label: 'Crear', permission: PERMISSIONS.USERS_CREATE },
    { key: 'edit', label: 'Editar', permission: PERMISSIONS.USERS_EDIT },
    { key: 'delete', label: 'Eliminar', permission: PERMISSIONS.USERS_DELETE },
    { key: 'manage', label: 'Gestionar permisos', permission: PERMISSIONS.USERS_MANAGE_PERMISSIONS },
  ],
  companies: [
    { key: 'view', label: 'Ver', permission: PERMISSIONS.COMPANIES_VIEW },
    { key: 'create', label: 'Crear', permission: PERMISSIONS.COMPANIES_CREATE },
    { key: 'edit', label: 'Editar', permission: PERMISSIONS.COMPANIES_EDIT },
    { key: 'delete', label: 'Eliminar', permission: PERMISSIONS.COMPANIES_DELETE },
  ],
  roles: [
    { key: 'view', label: 'Ver', permission: PERMISSIONS.ROLES_VIEW },
    { key: 'create', label: 'Crear', permission: PERMISSIONS.ROLES_CREATE },
    { key: 'edit', label: 'Editar', permission: PERMISSIONS.ROLES_EDIT },
    { key: 'delete', label: 'Eliminar', permission: PERMISSIONS.ROLES_DELETE },
  ],
  developer: [
    { key: 'view', label: 'Ver', permission: PERMISSIONS.DEVELOPER_VIEW },
    { key: 'manage', label: 'Gestionar', permission: PERMISSIONS.DEVELOPER_MANAGE },
  ],
  audit: [
    { key: 'view', label: 'Ver', permission: PERMISSIONS.AUDIT_VIEW },
  ],
  settings: [
    { key: 'view', label: 'Ver', permission: PERMISSIONS.SETTINGS_VIEW },
    { key: 'edit', label: 'Editar', permission: PERMISSIONS.SETTINGS_EDIT },
  ],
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
      toast({ title: 'Error', description: 'Error al cargar los datos.', variant: 'destructive' });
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
    const subs = SUB_PERMISSIONS[pageKey] || [];
    const allHave = subs.every(s => userPerms.has(s.permission));
    const newPerms = new Set(userPerms);
    subs.forEach(s => {
      if (allHave) { newPerms.delete(s.permission); }
      else { newPerms.add(s.permission); }
    });
    setUserPerms(newPerms);
  };

  const isPageFullyEnabled = (pageKey: string): boolean => {
    const subs = SUB_PERMISSIONS[pageKey] || [];
    return subs.length > 0 && subs.every(s => userPerms.has(s.permission));
  };

  const isPagePartiallyEnabled = (pageKey: string): boolean => {
    const subs = SUB_PERMISSIONS[pageKey] || [];
    const enabled = subs.filter(s => userPerms.has(s.permission)).length;
    return enabled > 0 && enabled < subs.length;
  };

  const savePermissions = async () => {
    try {
      setSaving(true); setError(null);
      await api.put(`/permissions/user/${userId}`, { permissions: Array.from(userPerms) });
      toast({ title: 'Éxito', description: 'Permisos guardados exitosamente' });
    } catch (err) {
      toast({ title: 'Error', description: 'Error al guardar.', variant: 'destructive' });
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
      toast({ title: 'Error', description: 'Error al resetear.', variant: 'destructive' });
      setError('Error al resetear permisos');
    } finally { setSaving(false); }
  };

  if (loading) { return <LoadingState label="Cargando permisos..." />; }

  const totalPerms = Object.keys(SUB_PERMISSIONS).reduce((sum, k) => sum + (SUB_PERMISSIONS[k]?.length || 0), 0);

  return (
    <div className="flex flex-col h-full bg-card rounded-lg overflow-hidden shadow-sm">
      <div className="flex items-center justify-between px-4 py-3 border-b bg-muted/50">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-1.5 hover:bg-muted rounded-lg transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-base font-semibold text-foreground">Permisos de Páginas</h2>
            <p className="text-xs text-muted-foreground">{userName} ({userRole})</p>
          </div>
        </div>
        <div className="flex gap-1.5">
          <button onClick={handleResetClick} disabled={saving}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-foreground bg-muted hover:bg-muted rounded-lg transition-colors disabled:opacity-50">
            <RotateCcw className="w-3.5 h-3.5" /> Resetear
          </button>
          <button onClick={savePermissions} disabled={saving}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-white bg-primary hover:bg-primary-hover rounded-lg transition-colors disabled:opacity-50">
            <Save className="w-3.5 h-3.5" /> {saving ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </div>
      {error && <ErrorState message={error} className="!py-4 mx-4 mt-3" />}
      <div className="flex-1 overflow-y-auto p-4 bg-card">
        <div className="space-y-2">
          {Object.entries(PAGE_PERMISSIONS).map(([pageKey, pageData]) => {
            const subs = SUB_PERMISSIONS[pageKey] || [];
            const isExpanded = expandedPages.has(pageKey);
            const fullyEnabled = isPageFullyEnabled(pageKey);
            const partiallyEnabled = isPagePartiallyEnabled(pageKey);
            const IconComponent = iconMap[pageKey] || DefaultIcon;

            return (
              <div key={pageKey} className="border border-border rounded-lg overflow-hidden">
                {/* Page header row */}
                <div
                  className={`flex items-center gap-3 px-3 py-2.5 cursor-pointer transition-colors ${
                    fullyEnabled ? 'bg-primary/5 hover:bg-primary/10' : 'hover:bg-muted'
                  }`}
                  onClick={() => togglePage(pageKey)}
                >
                  <button className="p-0.5">
                    {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </button>
                  <IconComponent className="w-4 h-4 text-primary flex-shrink-0" />
                  <span className="text-sm font-medium text-foreground flex-1">{pageData.title}</span>

                  {/* Master toggle */}
                  <button
                    onClick={(e) => { e.stopPropagation(); toggleAllPagePermissions(pageKey); }}
                    className={`w-9 h-5 rounded-full relative transition-colors ${
                      fullyEnabled ? 'bg-primary' : partiallyEnabled ? 'bg-primary/50' : 'bg-muted'
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-full bg-white absolute top-0.5 transition-transform ${
                      fullyEnabled || partiallyEnabled ? 'translate-x-4.5' : 'translate-x-0.5'
                    }`} />
                  </button>
                </div>

                {/* Sub-permissions */}
                {isExpanded && subs.length > 0 && (
                  <div className="px-4 py-2 bg-muted/30 border-t border-border">
                    <div className="flex flex-wrap gap-2">
                      {subs.map(sub => {
                        const enabled = userPerms.has(sub.permission);
                        return (
                          <button
                            key={sub.key}
                            onClick={() => toggleSubPermission(sub.permission)}
                            className={`flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-md border transition-all ${
                              enabled
                                ? 'border-primary bg-primary/10 text-primary'
                                : 'border-border bg-background text-muted-foreground hover:border-primary/50'
                            }`}
                          >
                            {enabled && <Check className="w-3 h-3" />}
                            {sub.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div className="mt-4 p-3 bg-muted rounded-lg border border-border">
          <p className="text-xs text-muted-foreground">
            <span className="font-medium">{userPerms.size}</span> de {totalPerms} permisos activos
          </p>
        </div>
      </div>
      <ConfirmDialog open={resetConfirmOpen} onOpenChange={setResetConfirmOpen}
        title="Resetear permisos"
        description="¿Estás seguro de resetear los permisos a los del rol por defecto?"
        onConfirm={resetToRoleDefaults} confirmLabel="Resetear" />
    </div>
  );
}
