import { useState, useEffect, useRef } from 'react';
import { searchClients as searchClientsApi, createClient as createClientApi } from '../../../services/quickRepair/quickRepairApi';
import type { Client, NewClient } from '../../../types/quickRepair/quickRepair.types';

const EMPTY_CLIENT: NewClient = { nombre: '', apellido: '', dni: '', telefono: '' };

export function useClientSearchState() {
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [showClientDropdown, setShowClientDropdown] = useState(false);
  const [showNewClientForm, setShowNewClientForm] = useState(false);
  const [newClient, setNewClient] = useState<NewClient>(EMPTY_CLIENT);
  const [creatingClient, setCreatingClient] = useState(false);
  const [clientSearch, setClientSearch] = useState('');
  const setErrorRef = useRef<((v: string | null) => void) | null>(null);

  const setError = (fn: (v: string | null) => void) => {
    setErrorRef.current = fn;
  };

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (clientSearch.length < 2) {
        setClients([]);
        setShowClientDropdown(false);
        return;
      }
      try {
        const filteredClients = await searchClientsApi(clientSearch);
        setClients(filteredClients);
        setShowClientDropdown(true);
      } catch (err) {
        console.error('Error searching clients:', err);
        setClients([]);
        setShowClientDropdown(false);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [clientSearch]);

  const handleClientSelect = (client: Client) => {
    setSelectedClient(client);
    setClientSearch(client.nombre_completo);
    setShowClientDropdown(false);
  };

  const handleCreateClient = async () => {
    const fullName = `${newClient.nombre} ${newClient.apellido}`.trim();
    if (!fullName || !newClient.telefono.trim()) {
      setErrorRef.current?.('Por favor completa el nombre, apellido y teléfono del cliente');
      return;
    }
    try {
      setCreatingClient(true);
      setErrorRef.current?.(null);
      const createdClient = await createClientApi({
        nombre_completo: fullName,
        dni: newClient.dni,
        telefono: newClient.telefono,
      });
      setSelectedClient(createdClient);
      setClientSearch(createdClient.nombre_completo);
      setShowNewClientForm(false);
      setNewClient(EMPTY_CLIENT);
    } catch (err: any) {
      console.error('Error creating client:', err);
      setErrorRef.current?.(err?.response?.data?.message || 'Error al crear el cliente');
    } finally {
      setCreatingClient(false);
    }
  };

  const handleShowNewClientForm = () => {
    setShowNewClientForm(true);
    setShowClientDropdown(false);
    setNewClient({ nombre: clientSearch, apellido: '', dni: '', telefono: '' });
  };

  return {
    clients, setClients, selectedClient, setSelectedClient,
    showClientDropdown, setShowClientDropdown, showNewClientForm, setShowNewClientForm,
    newClient, setNewClient, creatingClient, clientSearch, setClientSearch,
    handleClientSelect, handleCreateClient, handleShowNewClientForm,
    setError,
  };
}
