'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Users, 
  DollarSign, 
  TrendingUp, 
  AlertCircle,
  PieChart as PieChartIcon,
  Calendar,
  FileText,
  Settings,
  Menu,
  X,
  Plus,
  Search,
  Download,
  Moon,
  Sun,
  Target,
  Receipt,
  TrendingDown,
  LogOut,
  RefreshCw
} from 'lucide-react';
import ClienteModal from '@/components/ClienteModal';
import PagamentoModal from '@/components/PagamentoModal';
import GastoModal from '@/components/GastoModal';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { Cliente, Pagamento, Gasto, DashboardStats } from '@/types';
import { 
  getClientes, 
  getPagamentos, 
  getGastos, 
  getMetaMensal,
  setMetaMensal,
  initializeSampleData,
  addCliente,
  addPagamento,
  addGasto,
  deleteCliente,
  deletePagamento,
  deleteGasto,
  updatePagamento,
  updateGasto,
  updateCliente
} from '@/lib/storage-wrapper';
import { format, isAfter, isBefore, addDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';

// Função para converter string de data sem problemas de timezone
const parseLocalDate = (dateString: string): Date => {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day);
};

export default function Home() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [periodFilter, setPeriodFilter] = useState('este-mes'); // Filtro de período
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  
  // Detectar se é desktop e abrir sidebar automaticamente
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) { // md breakpoint
        setSidebarOpen(true);
      } else {
        setSidebarOpen(false);
      }
    };
    
    handleResize(); // Executar na primeira vez
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  // Função para calcular range de datas baseado no filtro
  const getDateRange = () => {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = hoje.getMonth();
    
    console.log('🗓️ Calculando dateRange:', { periodFilter, hoje, ano, mes });
    
    switch (periodFilter) {
      case 'este-mes':
        const range = {
          inicio: new Date(ano, mes, 1),
          fim: new Date(ano, mes + 1, 0, 23, 59, 59)
        };
        console.log('📅 Este mês:', range);
        return range;
      case 'mes-passado':
        return {
          inicio: new Date(ano, mes - 1, 1),
          fim: new Date(ano, mes, 0, 23, 59, 59)
        };
      case '3-meses':
        return {
          inicio: new Date(ano, mes - 2, 1),
          fim: new Date(ano, mes + 1, 0, 23, 59, 59)
        };
      case '6-meses':
        return {
          inicio: new Date(ano, mes - 5, 1),
          fim: new Date(ano, mes + 1, 0, 23, 59, 59)
        };
      case 'ano-atual':
        return {
          inicio: new Date(ano, 0, 1),
          fim: new Date(ano, 11, 31, 23, 59, 59)
        };
      case 'personalizado':
        return {
          inicio: customStartDate ? new Date(customStartDate) : new Date(ano, 0, 1),
          fim: customEndDate ? new Date(customEndDate + 'T23:59:59') : hoje
        };
      default:
        return {
          inicio: new Date(ano, mes, 1),
          fim: new Date(ano, mes + 1, 0, 23, 59, 59)
        };
    }
  };

  const dateRange = getDateRange();
  
  const [darkMode, setDarkMode] = useState(false);
  const [metaMensalState, setMetaMensalState] = useState(10000); // Estado para meta
  
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [pagamentos, setPagamentos] = useState<Pagamento[]>([]);
  const [gastos, setGastos] = useState<Gasto[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalReceitas: 0,
    totalGastos: 0,
    saldo: 0,
    ticketMedio: 0,
    clientesAtivos: 0,
    pagamentosPendentes: 0,
    pagamentosAtrasados: 0,
    taxaInadimplencia: 0,
    metaMensal: 10000,
    percentualMeta: 0
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [showClienteModal, setShowClienteModal] = useState(false);
  const [showPagamentoModal, setShowPagamentoModal] = useState(false);
  const [showGastoModal, setShowGastoModal] = useState(false);
  const [editingCliente, setEditingCliente] = useState<Cliente | null>(null);
  const [editingPagamento, setEditingPagamento] = useState<Pagamento | null>(null);
  const [editingGasto, setEditingGasto] = useState<Gasto | null>(null);

  useEffect(() => {
    setMounted(true);
    
    // Verificar se está logado
    const userJson = localStorage.getItem('currentUser');
    if (!userJson) {
      router.push('/login');
      return;
    }
    
    setCurrentUser(JSON.parse(userJson));
    
    // Restaurar preferência de modo escuro
    const savedDarkMode = localStorage.getItem('darkMode');
    if (savedDarkMode === 'true') {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    }
    
    // Carregar dados iniciais
    initializeSampleData();
    loadData();

    // Atualizar dados a cada 30 segundos (polling)
    const intervalId = setInterval(() => {
      console.log('🔄 Atualizando dados automaticamente...');
      loadData();
    }, 30000); // 30 segundos

    // Atualizar quando a janela/aba volta a ter foco
    const handleFocus = () => {
      console.log('👀 Aba focada - Recarregando dados...');
      loadData();
    };
    window.addEventListener('focus', handleFocus);

    // Cleanup
    return () => {
      clearInterval(intervalId);
      window.removeEventListener('focus', handleFocus);
    };
  }, [router]);

  // Calcular stats sempre que dados mudarem
  useEffect(() => {
    if (mounted && clientes.length >= 0) { // Permite calcular mesmo com arrays vazios
      calculateStats();
    }
  }, [clientes, pagamentos, gastos, mounted, periodFilter, customStartDate, customEndDate, metaMensalState]);

  const loadData = async () => {
    try {
      const [clientesData, pagamentosData, gastosData, metaMensal] = await Promise.all([
        getClientes(),
        getPagamentos(),
        getGastos(),
        getMetaMensal()
      ]);
      
      console.log('📦 Dados carregados do banco:', {
        clientes: clientesData.length,
        pagamentos: pagamentosData.length,
        gastos: gastosData.length,
        metaMensal
      });
      console.log('💳 Pagamentos do banco:', pagamentosData.map(p => ({
        nome: p.clienteNome,
        dataPagamento: p.dataPagamento,
        dataVencimento: p.dataVencimento,
        status: p.status
      })));
      
      setClientes(clientesData);
      setPagamentos(pagamentosData);
      setGastos(gastosData);
      setMetaMensalState(metaMensal);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    }
  };

  const calculateStats = () => {
    console.log('📊 Calculando stats...', { 
      clientes: clientes.length, 
      pagamentos: pagamentos.length, 
      gastos: gastos.length,
      metaMensalState 
    });
    
    console.log('📊 Calculando stats com dateRange:', dateRange);
    console.log('💰 Total de pagamentos:', pagamentos.length);
    
    // Filtrar pagamentos e gastos por período
    const pagamentosFiltrados = pagamentos.filter(p => {
      if (!p.dataPagamento) {
        console.log('⚠️ Pagamento sem dataPagamento:', p.clienteNome);
        return false;
      }
      const dataPag = parseLocalDate(p.dataPagamento);
      const dentroDoRange = dataPag >= dateRange.inicio && dataPag <= dateRange.fim;
      
      console.log(`${dentroDoRange ? '✅' : '❌'} ${p.clienteNome}:`, {
        dataPagamento: p.dataPagamento,
        dataPagConverted: dataPag,
        rangeInicio: dateRange.inicio,
        rangeFim: dateRange.fim,
        dentroDoRange
      });
      
      return dentroDoRange;
    });
    
    console.log('✅ Pagamentos filtrados:', pagamentosFiltrados.length, pagamentosFiltrados.map(p => ({ nome: p.clienteNome, data: p.dataPagamento })));

    const gastosFiltrados = gastos.filter(g => {
      const dataGasto = parseLocalDate(g.data);
      return dataGasto >= dateRange.inicio && dataGasto <= dateRange.fim && g.status === 'Pago';
    });

    const totalReceitas = pagamentosFiltrados
      .filter(p => p.status === 'Pago')
      .reduce((sum, p) => sum + p.valor, 0);
    
    const totalGastos = gastosFiltrados
      .reduce((sum, g) => sum + g.valor, 0);
    
    const saldo = totalReceitas - totalGastos;
    
    const pagamentosPagos = pagamentosFiltrados.filter(p => p.status === 'Pago');
    const ticketMedio = pagamentosPagos.length > 0 
      ? totalReceitas / pagamentosPagos.length 
      : 0;
    
    const clientesAtivos = clientes.filter(c => c.status === 'Ativo').length;
    
    const pagamentosPendentes = pagamentos.filter(p => p.status === 'Pendente').length;
    
    const hoje = new Date();
    const pagamentosAtrasados = pagamentos.filter(p => {
      if (p.status === 'Pago') return false;
      const vencimento = parseLocalDate(p.dataVencimento);
      return isBefore(vencimento, hoje);
    }).length;
    
    const taxaInadimplencia = pagamentos.length > 0 
      ? (pagamentosAtrasados / pagamentos.length) * 100 
      : 0;
    
    const percentualMeta = metaMensalState > 0 ? (totalReceitas / metaMensalState) * 100 : 0;

    setStats({
      totalReceitas,
      totalGastos,
      saldo,
      ticketMedio,
      clientesAtivos,
      pagamentosPendentes,
      pagamentosAtrasados,
      taxaInadimplencia,
      metaMensal: metaMensalState,
      percentualMeta
    });
  };

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    router.push('/login');
  };

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    document.documentElement.classList.toggle('dark');
    localStorage.setItem('darkMode', newDarkMode.toString());
  };

  const handleExportData = async () => {
    const [clientesData, pagamentosData, gastosData] = await Promise.all([
      getClientes(),
      getPagamentos(),
      getGastos()
    ]);
    
    const data = {
      clientes: clientesData,
      pagamentos: pagamentosData,
      gastos: gastosData,
      metaMensal: metaMensalState,
      dataExportacao: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `crm-backup-${format(new Date(), 'yyyy-MM-dd-HHmm')}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        
        if (data.clientes) localStorage.setItem('clientes', JSON.stringify(data.clientes));
        if (data.pagamentos) localStorage.setItem('pagamentos', JSON.stringify(data.pagamentos));
        if (data.gastos) localStorage.setItem('gastos', JSON.stringify(data.gastos));
        if (data.metaMensal) localStorage.setItem('metaMensal', data.metaMensal.toString());
        
        alert('Dados importados com sucesso! A página será recarregada.');
        window.location.reload();
      } catch (error) {
        alert('Erro ao importar dados. Verifique se o arquivo está correto.');
      }
    };
    reader.readAsText(file);
  };

  if (!mounted || !currentUser) {
    return null;
  }

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  // Filtrar pagamentos e gastos pelo período selecionado
  const pagamentosFiltrados = pagamentos.filter(p => {
    if (p.status !== 'Pago' || !p.dataPagamento) return false;
    const dataPag = parseLocalDate(p.dataPagamento);
    return dataPag >= dateRange.inicio && dataPag <= dateRange.fim;
  });

  const gastosFiltrados = gastos.filter(g => {
    if (g.status !== 'Pago') return false;
    const dataGasto = parseLocalDate(g.data);
    return dataGasto >= dateRange.inicio && dataGasto <= dateRange.fim;
  });

  const receitasPorTipo = [
    { name: 'Semanal', value: pagamentosFiltrados.filter(p => p.tipoContrato === 'Semanal').reduce((s, p) => s + p.valor, 0) },
    { name: 'Quinzenal', value: pagamentosFiltrados.filter(p => p.tipoContrato === 'Quinzenal').reduce((s, p) => s + p.valor, 0) },
    { name: 'Mensal', value: pagamentosFiltrados.filter(p => p.tipoContrato === 'Mensal').reduce((s, p) => s + p.valor, 0) },
    { name: 'Avulso', value: pagamentosFiltrados.filter(p => p.tipoContrato === 'Avulso').reduce((s, p) => s + p.valor, 0) },
  ].filter(item => item.value > 0);

  const gastosPorCategoria = [
    { name: 'Materiais', value: gastosFiltrados.filter(g => g.categoria === 'Materiais').reduce((s, g) => s + g.valor, 0) },
    { name: 'Aluguel', value: gastosFiltrados.filter(g => g.categoria === 'Aluguel').reduce((s, g) => s + g.valor, 0) },
    { name: 'Salários', value: gastosFiltrados.filter(g => g.categoria === 'Salários').reduce((s, g) => s + g.valor, 0) },
    { name: 'Marketing', value: gastosFiltrados.filter(g => g.categoria === 'Marketing').reduce((s, g) => s + g.valor, 0) },
    { name: 'Outros', value: gastosFiltrados.filter(g => g.categoria === 'Outros').reduce((s, g) => s + g.valor, 0) },
  ].filter(item => item.value > 0);

  const comparisonData = [
    { name: 'Receitas', valor: stats.totalReceitas },
    { name: 'Gastos', valor: stats.totalGastos },
    { name: 'Meta', valor: stats.metaMensal },
  ];

  // Calcular receitas por semana do mês (corrigido - respeitando filtro)
  const dataInicio = dateRange.inicio;
  const dataFim = dateRange.fim;
  
  // Determinar se é visualização de um único mês ou múltiplos meses
  const mesInicio = dataInicio.getMonth();
  const anoInicio = dataInicio.getFullYear();
  const mesFim = dataFim.getMonth();
  const anoFim = dataFim.getFullYear();
  const isUnicoMes = (mesInicio === mesFim && anoInicio === anoFim);

  let receitasPorSemana: { semana: string; valor: number }[] = [];
  
  if (isUnicoMes) {
    // Visualização de um único mês - dividir em 4 semanas
    const ultimoDiaMes = new Date(anoInicio, mesInicio + 1, 0).getDate();
    receitasPorSemana = [
      { semana: 'Semana 1 (1-7)', valor: 0 },
      { semana: 'Semana 2 (8-14)', valor: 0 },
      { semana: 'Semana 3 (15-21)', valor: 0 },
      { semana: 'Semana 4 (22-' + ultimoDiaMes + ')', valor: 0 },
    ];

    pagamentosFiltrados.forEach(p => {
      const dataPag = parseLocalDate(p.dataPagamento!);
      const dia = dataPag.getDate();
      if (dia <= 7) receitasPorSemana[0].valor += p.valor;
      else if (dia <= 14) receitasPorSemana[1].valor += p.valor;
      else if (dia <= 21) receitasPorSemana[2].valor += p.valor;
      else receitasPorSemana[3].valor += p.valor;
    });
  } else {
    // Visualização de múltiplos meses - agrupar por mês
    const meses: { [key: string]: number } = {};
    
    pagamentosFiltrados.forEach(p => {
      const dataPag = parseLocalDate(p.dataPagamento!);
      const mesAno = `${dataPag.toLocaleDateString('pt-BR', { month: 'short' })}/${dataPag.getFullYear()}`;
      meses[mesAno] = (meses[mesAno] || 0) + p.valor;
    });

    receitasPorSemana = Object.entries(meses).map(([mes, valor]) => ({
      semana: mes,
      valor: valor
    }));
  }

  // Calcular gráfico comparativo: Receitas por Tipo x Semanas (respeitando filtro)
  let receitasComparativo: { semana: string; Semanal: number; Quinzenal: number; Mensal: number; Avulso: number }[] = [];

  if (isUnicoMes) {
    // Visualização de um único mês - dividir em 4 semanas por tipo
    receitasComparativo = [
      { semana: 'Semana 1', Semanal: 0, Quinzenal: 0, Mensal: 0, Avulso: 0 },
      { semana: 'Semana 2', Semanal: 0, Quinzenal: 0, Mensal: 0, Avulso: 0 },
      { semana: 'Semana 3', Semanal: 0, Quinzenal: 0, Mensal: 0, Avulso: 0 },
      { semana: 'Semana 4', Semanal: 0, Quinzenal: 0, Mensal: 0, Avulso: 0 },
    ];

    pagamentosFiltrados.forEach(p => {
      const dataPag = parseLocalDate(p.dataPagamento!);
      const dia = dataPag.getDate();
      let semanaIdx = 0;
      if (dia <= 7) semanaIdx = 0;
      else if (dia <= 14) semanaIdx = 1;
      else if (dia <= 21) semanaIdx = 2;
      else semanaIdx = 3;

      if (p.tipoContrato === 'Semanal') receitasComparativo[semanaIdx].Semanal += p.valor;
      else if (p.tipoContrato === 'Quinzenal') receitasComparativo[semanaIdx].Quinzenal += p.valor;
      else if (p.tipoContrato === 'Mensal') receitasComparativo[semanaIdx].Mensal += p.valor;
      else if (p.tipoContrato === 'Avulso') receitasComparativo[semanaIdx].Avulso += p.valor;
    });
  } else {
    // Visualização de múltiplos meses - agrupar por mês e tipo
    const mesesPorTipo: { [key: string]: any } = {};
    
    pagamentosFiltrados.forEach(p => {
      const dataPag = parseLocalDate(p.dataPagamento!);
      const mesAno = `${dataPag.toLocaleDateString('pt-BR', { month: 'short' })}/${dataPag.getFullYear()}`;
      if (!mesesPorTipo[mesAno]) {
        mesesPorTipo[mesAno] = { semana: mesAno, Semanal: 0, Quinzenal: 0, Mensal: 0, Avulso: 0 };
      }
      
      if (p.tipoContrato === 'Semanal') mesesPorTipo[mesAno].Semanal += p.valor;
      else if (p.tipoContrato === 'Quinzenal') mesesPorTipo[mesAno].Quinzenal += p.valor;
      else if (p.tipoContrato === 'Mensal') mesesPorTipo[mesAno].Mensal += p.valor;
      else if (p.tipoContrato === 'Avulso') mesesPorTipo[mesAno].Avulso += p.valor;
    });

    receitasComparativo = Object.values(mesesPorTipo);
  }

  return (
    <div className={`h-screen flex overflow-hidden ${darkMode ? 'dark' : ''}`}>
      <div className="flex h-full w-full bg-gray-50 dark:bg-gray-900">
        {/* Sidebar Desktop */}
        <aside className={`hidden md:flex ${sidebarOpen ? 'w-64' : 'w-20'} bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transition-all duration-300 flex-col`}>
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
            {sidebarOpen && <h1 className="text-xl font-bold text-gray-800 dark:text-white">CRM Sistema</h1>}
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

          <nav className="flex-1 p-4 space-y-2">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: PieChartIcon },
              { id: 'clientes', label: 'Clientes', icon: Users },
              { id: 'pagamentos', label: 'Pagamentos', icon: DollarSign },
              { id: 'gastos', label: 'Gastos', icon: TrendingUp },
              { id: 'fluxo', label: 'Fluxo de Caixa', icon: TrendingDown },
              { id: 'agenda', label: 'Agenda', icon: Calendar },
              { id: 'alertas', label: 'Alertas', icon: AlertCircle },
              { id: 'metas', label: 'Metas', icon: Target },
              { id: 'notas', label: 'Notas Fiscais', icon: Receipt },
              { id: 'relatorios', label: 'Relatórios', icon: FileText },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center ${sidebarOpen ? 'justify-start' : 'justify-center'} gap-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === item.id
                    ? 'bg-blue-500 text-white'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                <item.icon size={20} />
                {sidebarOpen && <span>{item.label}</span>}
              </button>
            ))}
          </nav>

          <div className="p-4 border-t border-gray-200 dark:border-gray-700 space-y-2">
            <div className="text-xs text-gray-500 dark:text-gray-400 px-4 mb-2">
              {sidebarOpen && `Usuário: ${currentUser?.username}`}
            </div>
            
            <button
              onClick={toggleDarkMode}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600"
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
              {sidebarOpen && <span>{darkMode ? 'Modo Claro' : 'Modo Escuro'}</span>}
            </button>

            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-red-100 dark:bg-red-900/20 text-red-600 hover:bg-red-200 dark:hover:bg-red-900/40"
            >
              <LogOut size={20} />
              {sidebarOpen && <span>Sair</span>}
            </button>
          </div>
        </aside>

        {/* Mobile Menu Overlay - Já existe e está correto */}
        {sidebarOpen && (
          <div 
            className="md:hidden fixed inset-0 bg-black/60 z-40 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar Mobile */}
        <aside className={`md:hidden fixed inset-y-0 left-0 w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transform transition-transform duration-300 z-50 flex flex-col ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}>
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
            <h1 className="text-xl font-bold text-gray-800 dark:text-white">CRM Sistema</h1>
            <button onClick={() => setSidebarOpen(false)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
              <X size={20} />
            </button>
          </div>

          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: PieChartIcon },
              { id: 'clientes', label: 'Clientes', icon: Users },
              { id: 'pagamentos', label: 'Pagamentos', icon: DollarSign },
              { id: 'gastos', label: 'Gastos', icon: TrendingUp },
              { id: 'fluxo', label: 'Fluxo de Caixa', icon: TrendingDown },
              { id: 'agenda', label: 'Agenda', icon: Calendar },
              { id: 'alertas', label: 'Alertas', icon: AlertCircle },
              { id: 'metas', label: 'Metas', icon: Target },
              { id: 'notas', label: 'Notas Fiscais', icon: Receipt },
              { id: 'relatorios', label: 'Relatórios', icon: FileText },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-start gap-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === item.id
                    ? 'bg-blue-500 text-white'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                <item.icon size={20} />
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="p-4 border-t border-gray-200 dark:border-gray-700 space-y-2">
            <div className="text-xs text-gray-500 dark:text-gray-400 px-4 mb-2">
              Usuário: {currentUser?.username}
            </div>
            
            <button
              onClick={toggleDarkMode}
              className="w-full flex items-center justify-start gap-2 px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600"
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
              <span>{darkMode ? 'Modo Claro' : 'Modo Escuro'}</span>
            </button>

            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-start gap-2 px-4 py-2 rounded-lg bg-red-100 dark:bg-red-900/20 text-red-600 hover:bg-red-200 dark:hover:bg-red-900/40"
            >
              <LogOut size={20} />
              <span>Sair</span>
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col h-screen overflow-hidden w-full">
          {/* Header */}
          <header className="flex-shrink-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 md:p-6">
            <div className="flex items-center justify-between gap-2">
              {/* Mobile Menu Button */}
              <button 
                onClick={() => setSidebarOpen(true)}
                className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-800 dark:text-white bg-gray-100 dark:bg-gray-700"
              >
                <Menu size={24} className="text-gray-800 dark:text-white" />
              </button>

              <div className="flex-1 min-w-0">
                <h2 className="text-lg md:text-2xl font-bold text-gray-800 dark:text-white truncate">
                  {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
                </h2>
                <p className="text-xs md:text-sm text-gray-600 dark:text-gray-400 hidden sm:block">
                  {new Date().toLocaleDateString('pt-BR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
              </div>
              
              <div className="flex items-center gap-2">
                {/* Search - Hidden on small mobile */}
                <div className="relative hidden sm:block">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Buscar..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white w-32 md:w-auto"
                  />
                </div>

                {/* Botões de Backup e Refresh - Ícones no mobile */}
                <button
                  onClick={() => {
                    console.log('🔄 Recarregando dados manualmente...');
                    loadData();
                  }}
                  className="flex items-center gap-2 px-3 md:px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                  title="Atualizar dados"
                >
                  <RefreshCw size={20} />
                  <span className="hidden lg:inline">Atualizar</span>
                </button>

                <button
                  onClick={handleExportData}
                  className="flex items-center gap-2 px-3 md:px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                  title="Exportar dados"
                >
                  <Download size={20} />
                  <span className="hidden lg:inline">Exportar</span>
                </button>
                
                <label className="flex items-center gap-2 px-3 md:px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors cursor-pointer">
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportData}
                    className="hidden"
                  />
                  <Download size={20} className="rotate-180" />
                  <span className="hidden lg:inline">Importar</span>
                </label>
                
                {activeTab !== 'dashboard' && activeTab !== 'alertas' && activeTab !== 'relatorios' && activeTab !== 'agenda' && activeTab !== 'fluxo' && activeTab !== 'metas' && activeTab !== 'notas' && (
                  <button
                    onClick={() => {
                      if (activeTab === 'clientes') setShowClienteModal(true);
                      if (activeTab === 'pagamentos') setShowPagamentoModal(true);
                      if (activeTab === 'gastos') setShowGastoModal(true);
                    }}
                    className="flex items-center gap-2 px-3 md:px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    <Plus size={20} />
                    <span className="hidden sm:inline">Adicionar</span>
                  </button>
                )}
              </div>
            </div>
          </header>

          {/* Content - Com scroll independente */}
          <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-gray-50 dark:bg-gray-900">
            {activeTab === 'dashboard' && (
              <DashboardContent 
                stats={stats} 
                receitasPorTipo={receitasPorTipo}
                gastosPorCategoria={gastosPorCategoria}
                comparisonData={comparisonData}
                receitasPorSemana={receitasPorSemana}
                receitasComparativo={receitasComparativo}
                COLORS={COLORS}
                pagamentos={pagamentos}
                periodFilter={periodFilter}
                setPeriodFilter={setPeriodFilter}
                customStartDate={customStartDate}
                setCustomStartDate={setCustomStartDate}
                customEndDate={customEndDate}
                setCustomEndDate={setCustomEndDate}
              />
            )}
            
            {activeTab === 'clientes' && (
              <ClientesContent 
                clientes={clientes} 
                searchTerm={searchTerm}
                onEdit={(cliente: Cliente) => {
                  setEditingCliente(cliente);
                  setShowClienteModal(true);
                }}
                onDelete={async (id: string) => {
                  await deleteCliente(id);
                  loadData();
                }}
              />
            )}
            
            {activeTab === 'pagamentos' && (
              <PagamentosContent 
                pagamentos={pagamentos}
                searchTerm={searchTerm}
                onEdit={(pagamento: Pagamento) => {
                  setEditingPagamento(pagamento);
                  setShowPagamentoModal(true);
                }}
                onDelete={async (id: string) => {
                  await deletePagamento(id);
                  loadData();
                }}
              />
            )}
            
            {activeTab === 'gastos' && (
              <GastosContent 
                gastos={gastos}
                searchTerm={searchTerm}
                onEdit={(gasto: Gasto) => {
                  setEditingGasto(gasto);
                  setShowGastoModal(true);
                }}
                onDelete={async (id: string) => {
                  await deleteGasto(id);
                  loadData();
                }}
              />
            )}
            
            {activeTab === 'agenda' && <AgendaContent clientes={clientes} />}
            {activeTab === 'alertas' && <AlertasContent pagamentos={pagamentos} clientes={clientes} />}
            {activeTab === 'fluxo' && <FluxoCaixaContent pagamentos={pagamentos} gastos={gastos} />}
            {activeTab === 'metas' && <MetasContent pagamentos={pagamentos} clientes={clientes} />}
            {activeTab === 'notas' && <NotasFiscaisContent />}
          </div>
        </main>

        {/* Modais */}
        <ClienteModal 
          isOpen={showClienteModal}
          onClose={() => {
            setShowClienteModal(false);
            setEditingCliente(null);
          }}
          onSave={loadData}
          editingCliente={editingCliente}
        />
        
        <PagamentoModal
          isOpen={showPagamentoModal}
          onClose={() => {
            setShowPagamentoModal(false);
            setEditingPagamento(null);
          }}
          onSave={loadData}
          editingPagamento={editingPagamento}
        />
        
        <GastoModal
          isOpen={showGastoModal}
          onClose={() => {
            setShowGastoModal(false);
            setEditingGasto(null);
          }}
          onSave={loadData}
          editingGasto={editingGasto}
        />
      </div>
    </div>
  );
}

// Novas abas


function FluxoCaixaContent({ pagamentos, gastos }: any) {
  const hoje = new Date();
  const anoAtual = hoje.getFullYear();
  const mesAtual = hoje.getMonth();

  // Função para converter data sem timezone
  const parseLocalDate = (dateString: string): Date => {
    const [year, month, day] = dateString.split('-').map(Number);
    return new Date(year, month - 1, day);
  };

  // Calcular fluxo dos últimos 6 meses + próximos 6 meses
  const meses = [];
  for (let i = -6; i <= 5; i++) {
    const data = new Date(anoAtual, mesAtual + i, 1);
    const mes = data.getMonth();
    const ano = data.getFullYear();
    const nomeMes = data.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    
    // Receitas do mês (pagos)
    const receitasMes = pagamentos
      .filter((p: Pagamento) => {
        if (!p.dataPagamento) return false;
        const dataPag = parseLocalDate(p.dataPagamento);
        return dataPag.getMonth() === mes && dataPag.getFullYear() === ano;
      })
      .reduce((sum: number, p: Pagamento) => sum + p.valor, 0);
    
    // Gastos do mês
    const gastosMes = gastos
      .filter((g: Gasto) => {
        const dataGasto = parseLocalDate(g.data);
        return dataGasto.getMonth() === mes && dataGasto.getFullYear() === ano && g.status === 'Pago';
      })
      .reduce((sum: number, g: Gasto) => sum + g.valor, 0);
    
    // Projeção futura (pagamentos com vencimento no mês)
    const projecaoReceitas = i > 0 ? pagamentos
      .filter((p: Pagamento) => {
        const dataVenc = parseLocalDate(p.dataVencimento);
        return dataVenc.getMonth() === mes && dataVenc.getFullYear() === ano && p.status !== 'Pago';
      })
      .reduce((sum: number, p: Pagamento) => sum + p.valor, 0) : 0;
    
    meses.push({
      nome: nomeMes,
      receitas: receitasMes,
      gastos: gastosMes,
      projecao: projecaoReceitas,
      saldo: receitasMes - gastosMes,
      isFuturo: i > 0,
      isAtual: i === 0,
      acumulado: 0
    });
  }

  // Calcular acumulado
  let acumulado = 0;
  meses.forEach(m => {
    acumulado += m.saldo;
    m.acumulado = acumulado;
  });

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h3 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white">Fluxo de Caixa</h3>
        
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="border-b-2 border-gray-200 dark:border-gray-700">
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">Mês</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700 dark:text-gray-300">Receitas</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700 dark:text-gray-300">Gastos</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700 dark:text-gray-300">Saldo</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700 dark:text-gray-300">Acumulado</th>
              </tr>
            </thead>
            <tbody>
              {meses.map((mes, idx) => (
                <tr 
                  key={idx} 
                  className={`border-b border-gray-100 dark:border-gray-700 ${
                    mes.isAtual ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                  } ${mes.isFuturo ? 'opacity-60' : ''}`}
                >
                  <td className="px-4 py-3 text-gray-800 dark:text-white font-medium">
                    {mes.nome}
                    {mes.isAtual && <span className="ml-2 text-xs bg-blue-500 text-white px-2 py-1 rounded">Atual</span>}
                    {mes.isFuturo && <span className="ml-2 text-xs bg-purple-500 text-white px-2 py-1 rounded">Projeção</span>}
                  </td>
                  <td className="px-4 py-3 text-right text-green-600 font-semibold">
                    R$ {(mes.receitas + mes.projecao).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-4 py-3 text-right text-red-600 font-semibold">
                    R$ {mes.gastos.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </td>
                  <td className={`px-4 py-3 text-right font-bold ${mes.saldo >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    R$ {mes.saldo.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </td>
                  <td className={`px-4 py-3 text-right font-bold ${mes.acumulado >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                    R$ {mes.acumulado.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
            <div className="text-sm text-green-600 dark:text-green-400 mb-1">Total Receitas</div>
            <div className="text-2xl font-bold text-green-700 dark:text-green-300">
              R$ {meses.reduce((sum, m) => sum + m.receitas, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
          </div>
          <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
            <div className="text-sm text-red-600 dark:text-red-400 mb-1">Total Gastos</div>
            <div className="text-2xl font-bold text-red-700 dark:text-red-300">
              R$ {meses.reduce((sum, m) => sum + m.gastos, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
          </div>
          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <div className="text-sm text-blue-600 dark:text-blue-400 mb-1">Saldo Final</div>
            <div className="text-2xl font-bold text-blue-700 dark:text-blue-300">
              R$ {meses[meses.length - 1]?.acumulado.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetasContent({ pagamentos, clientes }: any) {
  const [metaMensal, setMetaMensalState] = useState(10000);
  const [inputMeta, setInputMeta] = useState(10000);
  const [loading, setLoading] = useState(true);

  // Carregar meta do Supabase
  useEffect(() => {
    async function loadMeta() {
      const meta = await getMetaMensal();
      setMetaMensalState(meta);
      setInputMeta(meta);
      setLoading(false);
    }
    loadMeta();
  }, []);

  const handleSalvarMeta = async () => {
    try {
      await setMetaMensal(inputMeta);
      setMetaMensalState(inputMeta);
      alert('Meta atualizada com sucesso!');
    } catch (error) {
      alert('Erro ao atualizar meta. Tente novamente.');
    }
  };

  // Calcular receitas do mês atual
  const hoje = new Date();
  const mesAtual = hoje.getMonth();
  const anoAtual = hoje.getFullYear();
  
  const receitasMesAtual = pagamentos
    .filter((p: Pagamento) => {
      if (p.status !== 'Pago' || !p.dataPagamento) return false;
      const dataPag = new Date(p.dataPagamento);
      return dataPag.getMonth() === mesAtual && dataPag.getFullYear() === anoAtual;
    })
    .reduce((sum: number, p: Pagamento) => sum + p.valor, 0);

  const percentualAtingido = metaMensal > 0 ? (receitasMesAtual / metaMensal) * 100 : 0;

  // Calcular ticket médio
  const clientesAtivos = clientes.filter((c: Cliente) => c.status === 'Ativo');
  const ticketMedio = clientesAtivos.length > 0 
    ? clientesAtivos.reduce((sum: number, c: Cliente) => sum + c.valorContrato, 0) / clientesAtivos.length 
    : 0;

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h3 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white">Metas e Objetivos</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
            <h4 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">Meta Mensal</h4>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Valor da Meta (R$)
                </label>
                <input
                  type="number"
                  value={inputMeta}
                  onChange={(e) => setInputMeta(parseFloat(e.target.value) || 0)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="10000.00"
                />
              </div>
              <button 
                onClick={handleSalvarMeta}
                className="w-full px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                Atualizar Meta
              </button>
            </div>
          </div>
          
          <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
            <h4 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">Estatísticas</h4>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Clientes Ativos:</span>
                <span className="font-semibold text-gray-800 dark:text-white">{clientesAtivos.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Ticket Médio:</span>
                <span className="font-semibold text-gray-800 dark:text-white">R$ {ticketMedio.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Pagamentos Mês:</span>
                <span className="font-semibold text-gray-800 dark:text-white">
                  {pagamentos.filter((p: Pagamento) => {
                    if (!p.dataPagamento) return false;
                    const dataPag = new Date(p.dataPagamento);
                    return dataPag.getMonth() === mesAtual && dataPag.getFullYear() === anoAtual;
                  }).length}
                </span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
            <div className="text-sm text-green-600 dark:text-green-400 mb-1">Meta do Mês</div>
            <div className="text-2xl font-bold text-green-700 dark:text-green-300">R$ {metaMensal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
          </div>
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <div className="text-sm text-blue-600 dark:text-blue-400 mb-1">Realizado</div>
            <div className="text-2xl font-bold text-blue-700 dark:text-blue-300">R$ {receitasMesAtual.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
          </div>
          <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-4">
            <div className="text-sm text-purple-600 dark:text-purple-400 mb-1">% Atingido</div>
            <div className="text-2xl font-bold text-purple-700 dark:text-purple-300">{percentualAtingido.toFixed(1)}%</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function NotasFiscaisContent() {
  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-2xl font-bold text-gray-800 dark:text-white">📄 Notas Fiscais / Recibos</h3>
          <button className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2">
            <Plus size={20} />
            Nova NF/Recibo
          </button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Número</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Data</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Cliente</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Valor</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Tipo</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Ações</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                  Nenhuma nota fiscal registrada ainda.
                  <br />
                  <span className="text-sm">Clique em "Nova NF/Recibo" para adicionar.</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <div className="mt-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
          <p className="text-sm text-yellow-800 dark:text-yellow-200">
            <strong>Dica:</strong> Mantenha suas notas fiscais organizadas para facilitar a contabilidade e declaração de impostos.
          </p>
        </div>
      </div>
    </div>
  );
}

// Componente Dashboard (continuação com Gráfico semanal)
function DashboardContent({ stats, receitasPorTipo, gastosPorCategoria, comparisonData, receitasPorSemana, receitasComparativo, COLORS, pagamentos, periodFilter, setPeriodFilter, customStartDate, setCustomStartDate, customEndDate, setCustomEndDate }: any) {
  return (
    <div className="space-y-6">
      {/* Filtro de Período */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
        <div className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Período
            </label>
            <select
              value={periodFilter}
              onChange={(e) => setPeriodFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="este-mes">Este Mês</option>
              <option value="mes-passado">Mês Passado</option>
              <option value="3-meses">Últimos 3 Meses</option>
              <option value="6-meses">Últimos 6 Meses</option>
              <option value="ano-atual">Ano Atual</option>
              <option value="personalizado">Período Personalizado</option>
            </select>
          </div>
          
          {periodFilter === 'personalizado' && (
            <>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Data Início
                </label>
                <input
                  type="date"
                  value={customStartDate}
                  onChange={(e) => setCustomStartDate(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Data Fim
                </label>
                <input
                  type="date"
                  value={customEndDate}
                  onChange={(e) => setCustomEndDate(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Cards de Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Receitas"
          value={`R$ ${stats.totalReceitas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
          icon={<DollarSign />}
          color="bg-green-500"
        />
        <StatCard
          title="Total Gastos"
          value={`R$ ${stats.totalGastos.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
          icon={<TrendingUp />}
          color="bg-red-500"
        />
        <StatCard
          title="Saldo"
          value={`R$ ${stats.saldo.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
          icon={<DollarSign />}
          color={stats.saldo >= 0 ? 'bg-blue-500' : 'bg-red-500'}
        />
        <StatCard
          title="Clientes Ativos"
          value={stats.clientesAtivos}
          icon={<Users />}
          color="bg-purple-500"
        />
      </div>

      {/* Alertas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <AlertCard
          title="Pagamentos Pendentes"
          value={stats.pagamentosPendentes}
          color="bg-yellow-500"
        />
        <AlertCard
          title="Pagamentos Atrasados"
          value={stats.pagamentosAtrasados}
          color="bg-red-500"
        />
        <AlertCard
          title="Taxa Inadimplência"
          value={`${stats.taxaInadimplencia.toFixed(1)}%`}
          color="bg-orange-500"
        />
      </div>

      {/* Meta */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">Meta Mensal</h3>
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-gray-600 dark:text-gray-400">Meta: R$ {stats.metaMensal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
            <span className="text-gray-600 dark:text-gray-400">Realizado: R$ {stats.totalReceitas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
            <div
              className={`h-4 rounded-full ${stats.percentualMeta >= 100 ? 'bg-green-500' : 'bg-blue-500'}`}
              style={{ width: `${Math.min(stats.percentualMeta, 100)}%` }}
            ></div>
          </div>
          <p className="text-center text-lg font-semibold text-gray-800 dark:text-white">
            {stats.percentualMeta.toFixed(1)}% da meta atingida
          </p>
        </div>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico Pizza - Receitas por Tipo */}
        {receitasPorTipo.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">Receitas por Tipo de Contrato</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={receitasPorTipo}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {receitasPorTipo.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: any) => `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* NOVO: Gráfico Receitas Semanais do Mês */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">Receitas por Semana do Mês</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={receitasPorSemana}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="semana" angle={-15} textAnchor="end" height={80} />
              <YAxis />
              <Tooltip formatter={(value: any) => `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`} />
              <Bar dataKey="valor" fill="#10b981" name="Receita" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* NOVO: Gráfico Comparativo - Receitas por Tipo x Semanas */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 lg:col-span-2">
          <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">Comparativo: Receitas por Tipo x Semanas</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={receitasComparativo}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="semana" />
              <YAxis />
              <Tooltip formatter={(value: any) => `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`} />
              <Legend />
              <Bar dataKey="Semanal" fill="#3b82f6" name="Semanal" />
              <Bar dataKey="Quinzenal" fill="#10b981" name="Quinzenal" />
              <Bar dataKey="Mensal" fill="#f59e0b" name="Mensal" />
              <Bar dataKey="Avulso" fill="#ef4444" name="Avulso" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Gráfico Barras - Comparação */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">Comparativo Financeiro</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={comparisonData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(value: any) => `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`} />
              <Bar dataKey="valor" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Gráfico Pizza - Gastos por Categoria */}
        {gastosPorCategoria.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">Gastos por Categoria</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={gastosPorCategoria}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {gastosPorCategoria.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: any) => `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Últimos Pagamentos */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">Últimos Pagamentos</h3>
          <div className="space-y-3">
            {pagamentos.slice(0, 5).map((pag: Pagamento) => (
              <div key={pag.id} className="flex justify-between items-center border-b border-gray-200 dark:border-gray-700 pb-2">
                <div>
                  <p className="font-medium text-gray-800 dark:text-white">{pag.clienteNome}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{pag.periodoReferente}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-800 dark:text-white">R$ {pag.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                  <StatusBadge status={pag.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Componente de Card de Estatística
function StatCard({ title, value, icon, color }: any) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-800 dark:text-white">{value}</p>
        </div>
        <div className={`${color} p-3 rounded-lg text-white`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

// Componente de Card de Alerta
function AlertCard({ title, value, color }: any) {
  return (
    <div className={`${color} rounded-lg shadow p-6 text-white`}>
      <p className="text-sm mb-1 opacity-90">{title}</p>
      <p className="text-3xl font-bold">{value}</p>
    </div>
  );
}

// Badge de Status
function StatusBadge({ status }: { status: string }) {
  const colors = {
    Pago: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    Pendente: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    Atrasado: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  };

  return (
    <span className={`px-2 py-1 text-xs font-semibold rounded ${colors[status as keyof typeof colors]}`}>
      {status}
    </span>
  );
}

// Componentes simplificados para outras abas (serão expandidos depois)
function ClientesContent({ clientes, searchTerm, onEdit, onDelete }: any) {
  const filtered = clientes.filter((c: Cliente) =>
    c.nome.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <>
      {/* Tabela Desktop */}
      <div className="hidden md:block bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Nome</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Contato</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Tipo</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Valor</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Ações</th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {filtered.map((cliente: Cliente) => (
              <tr key={cliente.id}>
                <td className="px-6 py-4 whitespace-nowrap text-gray-800 dark:text-white">{cliente.nome}</td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-400">{cliente.contato}</td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-400">{cliente.tipoContrato}</td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-400">R$ {cliente.valorContrato.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                <td className="px-6 py-4 whitespace-nowrap"><StatusBadge status={cliente.status} /></td>
                <td className="px-6 py-4 whitespace-nowrap space-x-2">
                  <button onClick={() => onEdit(cliente)} className="text-blue-600 hover:text-blue-900">Editar</button>
                  <button onClick={() => onDelete(cliente.id)} className="text-red-600 hover:text-red-900">Excluir</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Cards Mobile */}
      <div className="md:hidden space-y-4">
        {filtered.map((cliente: Cliente) => (
          <div key={cliente.id} className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
            <div className="flex justify-between items-start mb-3">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">{cliente.nome}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">{cliente.contato}</p>
              </div>
              <StatusBadge status={cliente.status} />
            </div>
            <div className="grid grid-cols-2 gap-2 mb-3 text-sm">
              <div>
                <span className="text-gray-500 dark:text-gray-400">Tipo:</span>
                <span className="ml-2 text-gray-800 dark:text-white font-medium">{cliente.tipoContrato}</span>
              </div>
              <div>
                <span className="text-gray-500 dark:text-gray-400">Valor:</span>
                <span className="ml-2 text-gray-800 dark:text-white font-medium">R$ {cliente.valorContrato.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => onEdit(cliente)} 
                className="flex-1 px-3 py-2 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600"
              >
                Editar
              </button>
              <button 
                onClick={() => onDelete(cliente.id)} 
                className="flex-1 px-3 py-2 bg-red-500 text-white text-sm rounded-lg hover:bg-red-600"
              >
                Excluir
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function PagamentosContent({ pagamentos, searchTerm, onEdit, onDelete }: any) {
  const filtered = pagamentos.filter((p: Pagamento) =>
    p.clienteNome.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleMarcarPago = async (pag: Pagamento) => {
    const pagamentoAtualizado = {
      ...pag,
      status: 'Pago' as any,
      dataPagamento: pag.dataVencimento // Usa a data de vencimento ao invés de hoje
    };
    await updatePagamento(pag.id, pagamentoAtualizado);
    window.location.reload();
  };

  return (
    <>
      {/* Tabela Desktop */}
      <div className="hidden md:block bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Cliente</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Período</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Valor</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Vencimento</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Ações</th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {filtered.map((pag: Pagamento) => (
              <tr key={pag.id}>
                <td className="px-6 py-4 whitespace-nowrap text-gray-800 dark:text-white">{pag.clienteNome}</td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-400">{pag.periodoReferente}</td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-400">R$ {pag.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-400">{format(new Date(pag.dataVencimento), 'dd/MM/yyyy')}</td>
                <td className="px-6 py-4 whitespace-nowrap"><StatusBadge status={pag.status} /></td>
                <td className="px-6 py-4 whitespace-nowrap space-x-2">
                  {pag.status !== 'Pago' && (
                    <button 
                      onClick={() => handleMarcarPago(pag)} 
                      className="text-green-600 hover:text-green-900 font-medium"
                      title="Marcar como pago"
                    >
                      ✓ Pagar
                    </button>
                  )}
                  <button onClick={() => onEdit(pag)} className="text-blue-600 hover:text-blue-900">Editar</button>
                  <button onClick={() => onDelete(pag.id)} className="text-red-600 hover:text-red-900">Excluir</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Cards Mobile */}
      <div className="md:hidden space-y-4">
        {filtered.map((pag: Pagamento) => (
          <div key={pag.id} className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
            <div className="flex justify-between items-start mb-3">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">{pag.clienteNome}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">{pag.periodoReferente}</p>
              </div>
              <StatusBadge status={pag.status} />
            </div>
            <div className="grid grid-cols-2 gap-2 mb-3 text-sm">
              <div>
                <span className="text-gray-500 dark:text-gray-400">Valor:</span>
                <span className="ml-2 text-gray-800 dark:text-white font-medium">R$ {pag.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              </div>
              <div>
                <span className="text-gray-500 dark:text-gray-400">Vencimento:</span>
                <span className="ml-2 text-gray-800 dark:text-white font-medium">{format(new Date(pag.dataVencimento), 'dd/MM/yyyy')}</span>
              </div>
            </div>
            <div className="flex gap-2">
              {pag.status !== 'Pago' && (
                <button 
                  onClick={() => handleMarcarPago(pag)} 
                  className="flex-1 px-3 py-2 bg-green-500 text-white text-sm rounded-lg hover:bg-green-600"
                >
                  ✓ Pagar
                </button>
              )}
              <button 
                onClick={() => onEdit(pag)} 
                className="flex-1 px-3 py-2 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600"
              >
                Editar
              </button>
              <button 
                onClick={() => onDelete(pag.id)} 
                className="flex-1 px-3 py-2 bg-red-500 text-white text-sm rounded-lg hover:bg-red-600"
              >
                Excluir
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function GastosContent({ gastos, searchTerm, onEdit, onDelete }: any) {
  const filtered = gastos.filter((g: Gasto) =>
    g.descricao.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <>
      {/* Tabela Desktop */}
      <div className="hidden md:block bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Data</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Categoria</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Descrição</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Valor</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Ações</th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {filtered.map((gasto: Gasto) => (
              <tr key={gasto.id}>
                <td className="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-400">{format(new Date(gasto.data), 'dd/MM/yyyy')}</td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-400">{gasto.categoria}</td>
                <td className="px-6 py-4 text-gray-800 dark:text-white">{gasto.descricao}</td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-400">R$ {gasto.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                <td className="px-6 py-4 whitespace-nowrap"><StatusBadge status={gasto.status} /></td>
                <td className="px-6 py-4 whitespace-nowrap space-x-2">
                  <button onClick={() => onEdit(gasto)} className="text-blue-600 hover:text-blue-900">Editar</button>
                  <button onClick={() => onDelete(gasto.id)} className="text-red-600 hover:text-red-900">Excluir</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Cards Mobile */}
      <div className="md:hidden space-y-4">
        {filtered.map((gasto: Gasto) => (
          <div key={gasto.id} className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
            <div className="flex justify-between items-start mb-3">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">{gasto.descricao}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">{gasto.categoria}</p>
              </div>
              <StatusBadge status={gasto.status} />
            </div>
            <div className="grid grid-cols-2 gap-2 mb-3 text-sm">
              <div>
                <span className="text-gray-500 dark:text-gray-400">Data:</span>
                <span className="ml-2 text-gray-800 dark:text-white font-medium">{format(new Date(gasto.data), 'dd/MM/yyyy')}</span>
              </div>
              <div>
                <span className="text-gray-500 dark:text-gray-400">Valor:</span>
                <span className="ml-2 text-gray-800 dark:text-white font-medium">R$ {gasto.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => onEdit(gasto)} 
                className="flex-1 px-3 py-2 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600"
              >
                Editar
              </button>
              <button 
                onClick={() => onDelete(gasto.id)} 
                className="flex-1 px-3 py-2 bg-red-500 text-white text-sm rounded-lg hover:bg-red-600"
              >
                Excluir
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function AgendaContent({ clientes }: any) {
  const clientesAtivos = clientes.filter((c: Cliente) => c.status === 'Ativo');
  
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">Próximos Vencimentos</h3>
      <div className="space-y-4">
        {clientesAtivos.map((cliente: Cliente) => {
          const hoje = new Date();
          const proximoVencimento = new Date(hoje.getFullYear(), hoje.getMonth(), cliente.diaVencimento);
          if (proximoVencimento < hoje) {
            proximoVencimento.setMonth(proximoVencimento.getMonth() + 1);
          }
          const diasRestantes = Math.ceil((proximoVencimento.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
          
          return (
            <div key={cliente.id} className="flex justify-between items-center border-b border-gray-200 dark:border-gray-700 pb-4">
              <div>
                <p className="font-medium text-gray-800 dark:text-white">{cliente.nome}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">{cliente.tipoContrato} - R$ {cliente.valorContrato.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-gray-800 dark:text-white">{format(proximoVencimento, 'dd/MM/yyyy')}</p>
                <p className={`text-sm ${diasRestantes <= 3 ? 'text-red-600 font-semibold' : 'text-gray-600 dark:text-gray-400'}`}>
                  {diasRestantes === 0 ? 'Vence hoje' : `${diasRestantes} dias`}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function AlertasContent({ pagamentos, clientes }: any) {
  const hoje = new Date();
  const atrasados = pagamentos.filter((p: Pagamento) => p.status !== 'Pago' && isBefore(new Date(p.dataVencimento), hoje));
  const vencem7dias = pagamentos.filter((p: Pagamento) => {
    if (p.status === 'Pago') return false;
    const venc = new Date(p.dataVencimento);
    return isAfter(venc, hoje) && isBefore(venc, addDays(hoje, 8));
  });

  return (
    <div className="space-y-6">
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4 text-red-800 dark:text-red-200">Pagamentos Atrasados ({atrasados.length})</h3>
        <div className="space-y-3">
          {atrasados.map((pag: Pagamento) => (
            <div key={pag.id} className="flex justify-between items-center bg-white dark:bg-gray-800 p-4 rounded">
              <div>
                <p className="font-medium text-gray-800 dark:text-white">{pag.clienteNome}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Vencimento: {format(new Date(pag.dataVencimento), 'dd/MM/yyyy')}</p>
              </div>
              <p className="font-semibold text-red-600">R$ {pag.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
            </div>
          ))}
          {atrasados.length === 0 && <p className="text-gray-600 dark:text-gray-400">Nenhum pagamento atrasado!</p>}
        </div>
      </div>

      <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4 text-yellow-800 dark:text-yellow-200">Vencem nos Próximos 7 Dias ({vencem7dias.length})</h3>
        <div className="space-y-3">
          {vencem7dias.map((pag: Pagamento) => (
            <div key={pag.id} className="flex justify-between items-center bg-white dark:bg-gray-800 p-4 rounded">
              <div>
                <p className="font-medium text-gray-800 dark:text-white">{pag.clienteNome}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Vencimento: {format(new Date(pag.dataVencimento), 'dd/MM/yyyy')}</p>
              </div>
              <p className="font-semibold text-yellow-600">R$ {pag.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
            </div>
          ))}
          {vencem7dias.length === 0 && <p className="text-gray-600 dark:text-gray-400">Nenhum pagamento vencendo em breve!</p>}
        </div>
      </div>
    </div>
  );
}

function RelatoriosContent({ stats }: any) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
      <h3 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white">Relatório Executivo</h3>
      
      <div className="space-y-6">
        <div>
          <h4 className="text-lg font-semibold mb-3 text-gray-800 dark:text-white">Resumo Financeiro</h4>
          <div className="grid grid-cols-2 gap-4">
            <div className="border border-gray-200 dark:border-gray-700 rounded p-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Receitas</p>
              <p className="text-2xl font-bold text-green-600">R$ {stats.totalReceitas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
            </div>
            <div className="border border-gray-200 dark:border-gray-700 rounded p-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Gastos</p>
              <p className="text-2xl font-bold text-red-600">R$ {stats.totalGastos.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
            </div>
            <div className="border border-gray-200 dark:border-gray-700 rounded p-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">Lucro Líquido</p>
              <p className="text-2xl font-bold text-blue-600">R$ {stats.saldo.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
            </div>
            <div className="border border-gray-200 dark:border-gray-700 rounded p-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">Margem de Lucro</p>
              <p className="text-2xl font-bold text-purple-600">
                {stats.totalReceitas > 0 ? ((stats.saldo / stats.totalReceitas) * 100).toFixed(1) : 0}%
              </p>
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-lg font-semibold mb-3 text-gray-800 dark:text-white">Desempenho vs Meta</h4>
          <div className="border border-gray-200 dark:border-gray-700 rounded p-4">
            <div className="flex justify-between mb-2">
              <span className="text-gray-600 dark:text-gray-400">Meta Mensal:</span>
              <span className="font-semibold text-gray-800 dark:text-white">R$ {stats.metaMensal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between mb-2">
              <span className="text-gray-600 dark:text-gray-400">Realizado:</span>
              <span className="font-semibold text-gray-800 dark:text-white">R$ {stats.totalReceitas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">% Atingido:</span>
              <span className={`font-semibold ${stats.percentualMeta >= 100 ? 'text-green-600' : 'text-orange-600'}`}>
                {stats.percentualMeta.toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-lg font-semibold mb-3 text-gray-800 dark:text-white"> Pontos de Atenção</h4>
          <div className="space-y-2">
            <div className="flex justify-between border border-gray-200 dark:border-gray-700 rounded p-3">
              <span className="text-gray-600 dark:text-gray-400">Pagamentos Atrasados:</span>
              <span className="font-semibold text-red-600">{stats.pagamentosAtrasados}</span>
            </div>
            <div className="flex justify-between border border-gray-200 dark:border-gray-700 rounded p-3">
              <span className="text-gray-600 dark:text-gray-400">Taxa de Inadimplência:</span>
              <span className="font-semibold text-red-600">{stats.taxaInadimplencia.toFixed(1)}%</span>
            </div>
            <div className="flex justify-between border border-gray-200 dark:border-gray-700 rounded p-3">
              <span className="text-gray-600 dark:text-gray-400">Clientes Ativos:</span>
              <span className="font-semibold text-green-600">{stats.clientesAtivos}</span>
            </div>
          </div>
        </div>

        <button className="w-full px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center gap-2">
          <Download size={20} />
          Exportar Relatório PDF
        </button>
      </div>
    </div>
  );
}
