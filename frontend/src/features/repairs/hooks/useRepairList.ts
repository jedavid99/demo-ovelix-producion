import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useListCache } from '@/shared/hooks/useListCache';
import { repairsCacheKey, repairsData } from '@/shared/lib/dataCaches';
import { useRepairFilters } from './useRepairFilters';
import { useRepairPagination } from './useRepairPagination';
import { useRepairMutations } from './useRepairMutations';
import type { Repair } from '../types/repairs.types';

export const useRepairList = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const { data: cachedData, loading, error, refresh } = useListCache<{ repairs: Repair[]; total: number }>(
    repairsCacheKey(),
    repairsData,
  );

  const allRepairs = cachedData?.repairs || [];
  const totalRepairs = cachedData?.total || 0;

  useEffect(() => {
    if (location.state?.reload) {
      refresh();
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location, refresh, navigate]);

  const { filterStatus, setFilterStatus, searchQuery, setSearchQuery, filteredRepairs } = useRepairFilters(allRepairs);
  const { currentPage, setCurrentPage, paginatedRepairs, totalPages, totalFiltered } = useRepairPagination(filteredRepairs);
  const mutations = useRepairMutations(refresh, allRepairs);

  const pendingToday = allRepairs.filter((r) => r.estado === 'ingresado').length;
  const expiringSoon = allRepairs.filter((r) => r.estado === 'esperando_repuesto_local' || r.estado === 'esperando_repuesto_importacion').length;
  const readyToPickup = allRepairs.filter((r) => r.estado === 'listo_para_retirar').length;
  const totalRevenue = allRepairs.filter((r) => r.estado === 'entregado_al_cliente' && r.total_reparacion)
    .reduce((sum, r) => sum + (Number(r.total_reparacion) || 0), 0);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (mutations.activeDropdown && mutations.dropdownRefs.current[mutations.activeDropdown] &&
          !mutations.dropdownRefs.current[mutations.activeDropdown].contains(event.target as Node)) {
        mutations.setActiveDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [mutations.activeDropdown]);

  return {
    currentPage, setCurrentPage,
    filterStatus, setFilterStatus,
    searchQuery, setSearchQuery,
    loading, error: error || null, allRepairs, totalRepairs,
    ...mutations,
    pendingToday, expiringSoon, readyToPickup, totalRevenue,
    filteredRepairs, paginatedRepairs, totalPages, totalFiltered,
    loadRepairs: refresh,
  };
};
