// Wrapper que usa Supabase quando possível, LocalStorage como fallback
import { Cliente, Pagamento, Gasto } from '@/types';
import {
  getClientesSupabase,
  addClienteSupabase,
  updateClienteSupabase,
  deleteClienteSupabase,
  getPagamentosSupabase,
  addPagamentoSupabase,
  updatePagamentoSupabase,
  deletePagamentoSupabase,
  getGastosSupabase,
  addGastoSupabase,
  updateGastoSupabase,
  deleteGastoSupabase,
  getConfiguracaoSupabase,
  updateMetaMensalSupabase,
} from './supabase-storage';

const isBrowser = typeof window !== 'undefined';

function getCurrentUserId(): string | null {
  if (!isBrowser) return null;
  const userJson = localStorage.getItem('currentUser');
  if (!userJson) return null;
  const user = JSON.parse(userJson);
  return user.id;
}

// ============================================
// CLIENTES
// ============================================

export async function getClientes(): Promise<Cliente[]> {
  const userId = getCurrentUserId();
  if (!userId) return [];
  
  try {
    const data = await getClientesSupabase(userId);
    return data.map((item: any) => ({
      id: item.id,
      nome: item.nome,
      contato: item.contato,
      tipoContrato: item.tipo_contrato,
      valorContrato: parseFloat(item.valor_contrato),
      diaVencimento: item.dia_vencimento,
      diaVencimento2: item.dia_vencimento_2,
      dataCadastro: item.data_cadastro,
      status: item.status,
      observacoes: item.observacoes,
    }));
  } catch (error) {
    console.error('Erro ao buscar clientes:', error);
    return [];
  }
}

export async function addCliente(cliente: Cliente): Promise<void> {
  const userId = getCurrentUserId();
  console.log('👤 User ID:', userId);
  
  if (!userId) throw new Error('Usuário não autenticado');
  
  const dbCliente = {
    id: cliente.id,
    nome: cliente.nome,
    contato: cliente.contato,
    tipo_contrato: cliente.tipoContrato,
    valor_contrato: cliente.valorContrato,
    dia_vencimento: cliente.diaVencimento,
    dia_vencimento_2: cliente.diaVencimento2,
    data_cadastro: cliente.dataCadastro,
    status: cliente.status,
    observacoes: cliente.observacoes,
  };
  
  try {
    await addClienteSupabase(dbCliente, userId);
  } catch (error: any) {
    console.error('❌ Erro do Supabase:', error);
    throw error;
  }
}

export async function updateCliente(id: string, cliente: Cliente): Promise<void> {
  const dbCliente = {
    nome: cliente.nome,
    contato: cliente.contato,
    tipo_contrato: cliente.tipoContrato,
    valor_contrato: cliente.valorContrato,
    dia_vencimento: cliente.diaVencimento,
    dia_vencimento_2: cliente.diaVencimento2,
    status: cliente.status,
    observacoes: cliente.observacoes,
  };
  
  await updateClienteSupabase(id, dbCliente);
}

export async function deleteCliente(id: string): Promise<void> {
  await deleteClienteSupabase(id);
}

// ============================================
// PAGAMENTOS
// ============================================

export async function getPagamentos(): Promise<Pagamento[]> {
  const userId = getCurrentUserId();
  if (!userId) return [];
  
  try {
    const data = await getPagamentosSupabase(userId);
    return data.map((item: any) => ({
      id: item.id,
      clienteId: item.cliente_id,
      clienteNome: item.cliente_nome,
      tipoContrato: item.tipo_contrato,
      periodoReferente: item.periodo_referente,
      valor: parseFloat(item.valor),
      formaPagamento: item.forma_pagamento,
      dataVencimento: item.data_vencimento,
      dataPagamento: item.data_pagamento,
      status: item.status,
      observacoes: item.observacoes,
    }));
  } catch (error) {
    console.error('Erro ao buscar pagamentos:', error);
    return [];
  }
}

export async function addPagamento(pagamento: Pagamento): Promise<void> {
  const userId = getCurrentUserId();
  if (!userId) throw new Error('Usuário não autenticado');
  
  const dbPagamento = {
    id: pagamento.id,
    cliente_id: pagamento.clienteId,
    cliente_nome: pagamento.clienteNome,
    tipo_contrato: pagamento.tipoContrato,
    periodo_referente: pagamento.periodoReferente,
    valor: pagamento.valor,
    forma_pagamento: pagamento.formaPagamento,
    data_vencimento: pagamento.dataVencimento,
    data_pagamento: pagamento.dataPagamento,
    status: pagamento.status,
    observacoes: pagamento.observacoes,
  };
  
  await addPagamentoSupabase(dbPagamento, userId);
}

export async function updatePagamento(id: string, pagamento: Pagamento): Promise<void> {
  const dbPagamento = {
    cliente_id: pagamento.clienteId,
    cliente_nome: pagamento.clienteNome,
    tipo_contrato: pagamento.tipoContrato,
    periodo_referente: pagamento.periodoReferente,
    valor: pagamento.valor,
    forma_pagamento: pagamento.formaPagamento,
    data_vencimento: pagamento.dataVencimento,
    data_pagamento: pagamento.dataPagamento || null,
    status: pagamento.status,
    observacoes: pagamento.observacoes,
  };
  
  await updatePagamentoSupabase(id, dbPagamento);
}

export async function deletePagamento(id: string): Promise<void> {
  await deletePagamentoSupabase(id);
}

// ============================================
// GASTOS
// ============================================

export async function getGastos(): Promise<Gasto[]> {
  const userId = getCurrentUserId();
  if (!userId) return [];
  
  try {
    const data = await getGastosSupabase(userId);
    return data.map((item: any) => ({
      id: item.id,
      data: item.data,
      categoria: item.categoria,
      descricao: item.descricao,
      valor: parseFloat(item.valor),
      formaPagamento: item.forma_pagamento,
      status: item.status,
      observacoes: item.observacoes,
    }));
  } catch (error) {
    console.error('Erro ao buscar gastos:', error);
    return [];
  }
}

export async function addGasto(gasto: Gasto): Promise<void> {
  const userId = getCurrentUserId();
  if (!userId) throw new Error('Usuário não autenticado');
  
  const dbGasto = {
    id: gasto.id,
    data: gasto.data,
    categoria: gasto.categoria,
    descricao: gasto.descricao,
    valor: gasto.valor,
    forma_pagamento: gasto.formaPagamento,
    status: gasto.status,
    observacoes: gasto.observacoes,
  };
  
  await addGastoSupabase(dbGasto, userId);
}

export async function updateGasto(id: string, gasto: Gasto): Promise<void> {
  const dbGasto = {
    data: gasto.data,
    categoria: gasto.categoria,
    descricao: gasto.descricao,
    valor: gasto.valor,
    forma_pagamento: gasto.formaPagamento,
    status: gasto.status,
    observacoes: gasto.observacoes,
  };
  
  await updateGastoSupabase(id, dbGasto);
}

export async function deleteGasto(id: string): Promise<void> {
  await deleteGastoSupabase(id);
}

// ============================================
// META MENSAL
// ============================================

export async function getMetaMensal(): Promise<number> {
  const userId = getCurrentUserId();
  if (!userId) return 10000;
  
  try {
    const config = await getConfiguracaoSupabase(userId);
    return config?.meta_mensal || 10000;
  } catch (error) {
    console.error('Erro ao buscar meta mensal:', error);
    return 10000;
  }
}

export async function setMetaMensal(valor: number): Promise<void> {
  const userId = getCurrentUserId();
  if (!userId) return;
  
  try {
    await updateMetaMensalSupabase(userId, valor);
  } catch (error) {
    console.error('Erro ao salvar meta mensal:', error);
    throw error;
  }
}

// ============================================
// INICIALIZAÇÃO
// ============================================

export function initializeSampleData(): void {
  // Não precisa mais de dados de exemplo, usa o Supabase
}
