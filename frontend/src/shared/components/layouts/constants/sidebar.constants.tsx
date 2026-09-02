import { Home, Users, Wrench, ShoppingCart, BarChart2, Box, Truck, Send, DollarSign, FileText, Calendar, TrendingUp, Smartphone, Shield, Package, List, Plus, Settings, ClipboardList, Receipt, Printer, Calculator, Inbox } from 'lucide-react';
import { BsWhatsapp } from 'react-icons/bs';
import type { NavItem } from '../types/sidebar.types';
import { GrTroubleshoot } from "react-icons/gr";

export const navItems: NavItem[] = [
  { title: 'PRINCIPAL', href: '#', children: [{ title: 'Dashboard', href: '/dashboard', icon: <Home size={18} /> }] },
  {
    title: 'VENTAS Y CLIENTES', href: '#', children: [
      { title: 'Clientes', href: '/clients', icon: <Users size={18} />, children: [
        { title: 'Listar Clientes', href: '/clients', icon: <List size={14} /> },
        { title: 'Agregar Cliente', href: '/clients/add', icon: <Plus size={14} /> },
      ]},
      { title: 'Ventas', href: '/sales', icon: <ShoppingCart size={18} />, children: [
        { title: 'Nueva Venta', href: '/sales/add', icon: <Plus size={14} /> },
        { title: 'Listar Ventas', href: '/sales', icon: <List size={14} /> },
        { title: 'Facturación', href: '/billing', icon: <FileText size={14} /> },
        { title: 'Caja Diaria', href: '/caja-diaria', icon: <Calendar size={14} /> },
      ]},
      { title: 'iPhone', href: '/iphone', icon: <Smartphone size={18} />, children: [
        { title: 'Ventas iPhone', href: '/iphone/sales', icon: <ShoppingCart size={14} /> },
        { title: 'Registros', href: '/iphone/records', icon: <ClipboardList size={14} /> },
        { title: 'Seguros', href: '/iphone/insurance', icon: <Shield size={14} /> },
        { title: 'Stock iPhone', href: '/stock/iphone', icon: <Package size={14} /> },
        { title: 'Programa de Canje', href: '/iphone-canje', icon: <TrendingUp size={14} /> },
      ]},
    ]
  },
  {
    title: 'SERVICIOS', href: '#', children: [
      { title: 'Reparaciones', href: '/reparaciones/list', icon: <Wrench size={18} />, children: [
        { title: 'Listar Reparaciones', href: '/reparaciones/list', icon: <List size={14} /> },
        { title: 'Nueva Reparación', href: '/reparaciones/add', icon: <Plus size={14} /> },
        { title: 'Presupuestos', href: '/reparaciones/budgets', icon: <ClipboardList size={14} /> },
        { title: 'Solicitudes Recibidas', href: '/reparaciones/budget-requests', icon: <Inbox size={14} /> },
        { title: 'Terceros', href: '/reparaciones/taller', icon: <GrTroubleshoot  size={14} /> },
      ]},
      { title: 'Costos de Reparación', href: '/costos-reparaciones', icon: <Calculator size={18} /> },
      { title: 'Envíos', href: '/envios', icon: <Send size={18} />, children: [
        { title: 'Seguimiento', href: '/envios/tracking', icon: <List size={14} /> },
        { title: 'Remises', href: '/envios/remises', icon: <TrendingUp size={14} /> },
      ]},
    ]
  },
  { title: 'COMUNICACIÓN', href: '#', children: [{ title: 'WhatsApp', href: '/whatsapp', icon: <BsWhatsapp size={18} /> }] },
  {
    title: 'INVENTARIO', href: '#', children: [
      { title: 'Stock', href: '/stock', icon: <Box size={18} />, children: [
        { title: 'Listar Stock', href: '/stock', icon: <List size={14} /> },
        { title: 'Agregar Producto', href: '/stock/add', icon: <Plus size={14} /> },
        { title: 'Stock Repuestos', href: '/stock/repuestos', icon: <Wrench size={14} /> },
      ]},
      { title: 'Proveedores', href: '/providers', icon: <Truck size={18} />, children: [
        { title: 'Listar Proveedores', href: '/providers', icon: <List size={14} /> },
        { title: 'Agregar Proveedor', href: '/providers/add', icon: <Plus size={14} /> },
        { title: 'Órdenes de Compra', href: '/providers/orders', icon: <Receipt size={14} /> },
      ]},
    ]
  },
  {
    title: 'FINANZAS', href: '#', children: [
      { title: 'Gastos', href: '/expenses', icon: <DollarSign size={18} />, children: [
        { title: 'Listar Gastos', href: '/expenses', icon: <List size={14} /> },
        { title: 'Registrar Gasto', href: '/expenses/add', icon: <Plus size={14} /> },
        { title: 'Categorías', href: '/expenses/categories', icon: <Settings size={14} /> },
      ]},
      { title: 'Reportes', href: '#', icon: <BarChart2 size={18} />, children: [
        { title: 'Ventas', href: '/reports/sales', icon: <TrendingUp size={14} /> },
        { title: 'Stock', href: '/reports/stock', icon: <Package size={14} /> },
        { title: 'Financiero', href: '/reports/financial', icon: <DollarSign size={14} /> },
        { title: 'Reparaciones', href: '/reports/repairs', icon: <Wrench size={14} /> },
      ]},
      { title: 'ARCA', href: '/billing/ARCA', icon: <FileText size={18} />, children: [
        { title: 'Facturación Electrónica', href: '/billing/ARCA', icon: <Printer size={14} /> },
        { title: 'Libro de IVA', href: '/billing/ARCA/iva', icon: <ClipboardList size={14} /> },
      ]},
    ]
  },
];
