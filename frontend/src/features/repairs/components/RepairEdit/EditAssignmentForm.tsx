import React, { useState, useEffect, useMemo } from 'react';
import { User, Calendar, Search, ChevronDown, UserCircle } from 'lucide-react';
import type { FormData } from './RepairEdit.types';
import { inputClass, labelClass } from './editStyles';
import { getAllUsers } from '@/services/users.service';

interface EditAssignmentFormProps {
  formData: FormData;
  setFormData: (data: FormData | ((prev: FormData) => FormData)) => void;
}

interface UserOption {
  id: string;
  nombre: string;
  email?: string;
}

export const EditAssignmentForm: React.FC<EditAssignmentFormProps> = ({
  formData,
  setFormData,
}) => {
  const [users, setUsers] = useState<UserOption[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const res = await getAllUsers() as any;
        const data = res?.data?.data || res?.data || res;
        const list = Array.isArray(data) ? data : data?.users || [];
        setUsers(list.map((u: any) => ({
          id: u.id,
          nombre: u.nombre || u.name || u.email,
          email: u.email,
        })));
      } catch (err) {
        console.error('Error loading users:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return users.filter(u =>
      u.nombre.toLowerCase().includes(term) || u.email?.toLowerCase().includes(term)
    );
  }, [users, searchTerm]);

  const selectedUser = users.find(u => u.id === formData.tecnico_asignado_id);

  const selectUser = (user: UserOption | null) => {
    setFormData({ ...formData, tecnico_asignado_id: user?.id || '' });
    setSearchTerm('');
    setIsOpen(false);
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div className="space-y-1.5">
        <label className={labelClass}>Técnico Asignado</label>
        <div className="relative">
          <User className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className={`${inputClass} pl-9 pr-9 text-left flex items-center justify-between`}
          >
            <span className={selectedUser ? 'text-foreground' : 'text-muted-foreground'}>
              {selectedUser ? selectedUser.nombre : 'Seleccionar técnico'}
            </span>
            <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${isOpen ? 'rotate-180' : ''}`} />
          </button>

          {isOpen && (
            <div className="absolute z-20 mt-1 w-full rounded-xl border-2 border-border bg-white shadow-lg dark:bg-gray-950">
              {/* Barra de búsqueda */}
              <div className="p-2 border-b border-border">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Buscar por nombre o email..."
                    autoFocus
                    className="w-full rounded-lg border border-border bg-background pl-8 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              {/* Opción: Yo (actual user) */}
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  selectUser(null);
                }}
                className="flex w-full items-center gap-2 px-3 py-2.5 text-sm text-left hover:bg-primary/5 border-b border-border"
              >
                <UserCircle className="h-4 w-4 text-primary" />
                <div>
                  <p className="font-medium">Sin asignar</p>
                </div>
              </button>

              {/* Lista de usuarios */}
              <div className="max-h-48 overflow-y-auto">
                {loading ? (
                  <div className="px-3 py-4 text-center text-sm text-muted-foreground">
                    Cargando técnicos...
                  </div>
                ) : filteredUsers.length === 0 ? (
                  <div className="px-3 py-4 text-center text-sm text-muted-foreground">
                    No se encontraron técnicos
                  </div>
                ) : (
                  filteredUsers.map((user) => (
                    <button
                      key={user.id}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        selectUser(user);
                      }}
                      className={`flex w-full items-center gap-2 px-3 py-2.5 text-sm text-left transition-colors ${
                        formData.tecnico_asignado_id === user.id
                          ? 'bg-primary/10 text-primary'
                          : 'hover:bg-primary/5'
                      }`}
                    >
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-muted text-xs font-bold">
                        {user.nombre.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium truncate">{user.nombre}</p>
                        {user.email && (
                          <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                        )}
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <label className={labelClass}>Fecha Estimada de Entrega</label>
        <div className="relative">
          <Calendar className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="date"
            value={formData.fecha_estimada_entrega}
            onChange={(e) => setFormData({ ...formData, fecha_estimada_entrega: e.target.value })}
            className={`${inputClass} pl-9`}
          />
        </div>
      </div>
    </div>
  );
};
