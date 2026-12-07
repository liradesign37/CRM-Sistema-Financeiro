import { Cliente, Pagamento, Gasto } from '@/types';

const STORAGE_KEYS = {
  CLIENTES: 'crm_clientes',
  PAGAMENTOS: 'crm_pagamentos',
  GASTOS: 'crm_gastos',
  META_MENSAL: 'crm_meta_mensal',
};

// Helper para verificar se está no browser
const isBrowser = typeof window !== 'undefined';

// CLIENTES
export const getClientes = (): Cliente[] => {
  if (!isBrowser) return [];
  const data = localStorage.getItem(STORAGE_KEYS.CLIENTES);
  return data ? JSON.parse(data) : [];
};

export const saveClientes = (clientes: Cliente[]): void => {
  if (!isBrowser) return;
  localStorage.setItem(STORAGE_KEYS.CLIENTES, JSON.stringify(clientes));
};

export const addCliente = (cliente: Cliente): void => {
  const clientes = getClientes();
  clientes.push(cliente);
  saveClientes(clientes);
};

export const updateCliente = (id: string, updatedCliente: Cliente): void => {
  const clientes = getClientes();
  const index = clientes.findIndex(c => c.id === id);
  if (index !== -1) {
    clientes[index] = updatedCliente;
    saveClientes(clientes);
  }
};

export const deleteCliente = (id: string): void => {
  const clientes = getClientes();
  saveClientes(clientes.filter(c => c.id !== id));
};

// PAGAMENTOS
export const getPagamentos = (): Pagamento[] => {
  if (!isBrowser) return [];
  const data = localStorage.getItem(STORAGE_KEYS.PAGAMENTOS);
  return data ? JSON.parse(data) : [];
};

export const savePagamentos = (pagamentos: Pagamento[]): void => {
  if (!isBrowser) return;
  localStorage.setItem(STORAGE_KEYS.PAGAMENTOS, JSON.stringify(pagamentos));
};

export const addPagamento = (pagamento: Pagamento): void => {
  const pagamentos = getPagamentos();
  pagamentos.push(pagamento);
  savePagamentos(pagamentos);
};

export const updatePagamento = (id: string, updatedPagamento: Pagamento): void => {
  const pagamentos = getPagamentos();
  const index = pagamentos.findIndex(p => p.id === id);
  if (index !== -1) {
    pagamentos[index] = updatedPagamento;
    savePagamentos(pagamentos);
  }
};

export const deletePagamento = (id: string): void => {
  const pagamentos = getPagamentos();
  savePagamentos(pagamentos.filter(p => p.id !== id));
};

// GASTOS
export const getGastos = (): Gasto[] => {
  if (!isBrowser) return [];
  const data = localStorage.getItem(STORAGE_KEYS.GASTOS);
  return data ? JSON.parse(data) : [];
};

export const saveGastos = (gastos: Gasto[]): void => {
  if (!isBrowser) return;
  localStorage.setItem(STORAGE_KEYS.GASTOS, JSON.stringify(gastos));
};

export const addGasto = (gasto: Gasto): void => {
  const gastos = getGastos();
  gastos.push(gasto);
  saveGastos(gastos);
};

export const updateGasto = (id: string, updatedGasto: Gasto): void => {
  const gastos = getGastos();
  const index = gastos.findIndex(g => g.id === id);
  if (index !== -1) {
    gastos[index] = updatedGasto;
    saveGastos(gastos);
  }
};

export const deleteGasto = (id: string): void => {
  const gastos = getGastos();
  saveGastos(gastos.filter(g => g.id !== id));
};

// META MENSAL
export const getMetaMensal = (): number => {
  if (!isBrowser) return 10000;
  const data = localStorage.getItem(STORAGE_KEYS.META_MENSAL);
  return data ? parseFloat(data) : 10000;
};

export const setMetaMensal = (meta: number): void => {
  if (!isBrowser) return;
  localStorage.setItem(STORAGE_KEYS.META_MENSAL, meta.toString());
};

// INICIALIZAR DADOS DE EXEMPLO
export const initializeSampleData = (): void => {
  if (!isBrowser) return;
  
  const clientes = getClientes();
  if (clientes.length === 0) {
    const sampleClientes: Cliente[] = [
      {
        id: '1',
        nome: 'Cliente Exemplo 1',
        contato: '(11) 99999-9999',
        tipoContrato: 'Mensal',
        valorContrato: 1500,
        diaVencimento: 5,
        dataCadastro: new Date().toISOString(),
        status: 'Ativo',
        observacoes: 'Cliente VIP'
      },
      {
        id: '2',
        nome: 'Cliente Exemplo 2',
        contato: '(11) 88888-8888',
        tipoContrato: 'Semanal',
        valorContrato: 400,
        diaVencimento: 1,
        dataCadastro: new Date().toISOString(),
        status: 'Ativo'
      },
      {
        id: '3',
        nome: 'Cliente Exemplo 3',
        contato: '(11) 77777-7777',
        tipoContrato: 'Quinzenal',
        valorContrato: 800,
        diaVencimento: 15,
        dataCadastro: new Date().toISOString(),
        status: 'Ativo'
      }
    ];
    saveClientes(sampleClientes);

    const samplePagamentos: Pagamento[] = [
      {
        id: '1',
        dataPagamento: new Date().toISOString(),
        clienteId: '1',
        clienteNome: 'Cliente Exemplo 1',
        tipoContrato: 'Mensal',
        periodoReferente: 'Janeiro/2025',
        valor: 1500,
        formaPagamento: 'PIX',
        dataVencimento: new Date(2025, 0, 5).toISOString(),
        status: 'Pago'
      },
      {
        id: '2',
        clienteId: '2',
        clienteNome: 'Cliente Exemplo 2',
        tipoContrato: 'Semanal',
        periodoReferente: 'Semana 1 - Jan/2025',
        valor: 400,
        dataVencimento: new Date(2025, 0, 8).toISOString(),
        status: 'Pendente'
      }
    ];
    savePagamentos(samplePagamentos);

    const sampleGastos: Gasto[] = [
      {
        id: '1',
        data: new Date().toISOString(),
        categoria: 'Materiais',
        descricao: 'Materiais de escritório',
        valor: 250,
        formaPagamento: 'Cartão Crédito',
        status: 'Pago'
      }
    ];
    saveGastos(sampleGastos);
  }
};
