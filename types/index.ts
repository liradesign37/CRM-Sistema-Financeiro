export type TipoContrato = 'Semanal' | 'Quinzenal' | 'Mensal' | 'Avulso';
export type StatusCliente = 'Ativo' | 'Inativo';
export type StatusPagamento = 'Pago' | 'Pendente' | 'Atrasado';
export type FormaPagamento = 'Dinheiro' | 'PIX' | 'Cartão Débito' | 'Cartão Crédito' | 'Transferência' | 'Boleto';
export type CategoriaGasto = 'Materiais' | 'Aluguel' | 'Salários' | 'Marketing' | 'Outros';

export interface Cliente {
  id: string;
  nome: string;
  contato: string;
  tipoContrato: TipoContrato;
  valorContrato: number;
  diaVencimento: number;
  diaVencimento2?: number; // Segundo vencimento para contratos quinzenais
  dataCadastro: string;
  status: StatusCliente;
  observacoes?: string;
}

export interface Pagamento {
  id: string;
  dataPagamento?: string;
  clienteId: string;
  clienteNome: string;
  tipoContrato: TipoContrato;
  periodoReferente: string;
  valor: number;
  formaPagamento?: FormaPagamento;
  dataVencimento: string;
  status: StatusPagamento;
  observacoes?: string;
}

export interface Gasto {
  id: string;
  data: string;
  categoria: CategoriaGasto;
  descricao: string;
  valor: number;
  formaPagamento: FormaPagamento;
  status: 'Pago' | 'Pendente';
  observacoes?: string;
}

export interface DashboardStats {
  totalReceitas: number;
  totalGastos: number;
  saldo: number;
  ticketMedio: number;
  clientesAtivos: number;
  pagamentosPendentes: number;
  pagamentosAtrasados: number;
  taxaInadimplencia: number;
  metaMensal: number;
  percentualMeta: number;
}

export interface ReceitasPorTipo {
  tipo: TipoContrato;
  valor: number;
  percentual: number;
}

export interface GastoPorCategoria {
  categoria: CategoriaGasto;
  valor: number;
}
