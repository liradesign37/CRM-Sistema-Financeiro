'use client';

 import { useState, useEffect } from 'react';
import Modal from './Modal';
import { Pagamento, TipoContrato, FormaPagamento, StatusPagamento } from '@/types';
import { addPagamento, updatePagamento, getClientes } from '@/lib/storage-wrapper';
import { format } from 'date-fns';

interface PagamentoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  editingPagamento?: Pagamento | null;
}

export default function PagamentoModal({ isOpen, onClose, onSave, editingPagamento }: PagamentoModalProps) {
  const [clientes, setClientes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [formData, setFormData] = useState<Partial<Pagamento>>({
    clienteId: '',
    clienteNome: '',
    tipoContrato: 'Mensal',
    periodoReferente: '',
    valor: 0,
    formaPagamento: 'PIX',
    dataVencimento: format(new Date(), 'yyyy-MM-dd'),
    dataPagamento: '',
    status: 'Pendente',
    observacoes: ''
  });

  useEffect(() => {
    if (isOpen) {
      loadClientes();
    }
  }, [isOpen]);

  async function loadClientes() {
    try {
      const data = await getClientes();
      setClientes(data);
      setLoading(false);
    } catch (error) {
      console.error('Erro ao carregar clientes:', error);
      setLoading(false);
    }
  }

  // Atualiza formData quando editingPagamento mudar
  useEffect(() => {
    if (editingPagamento) {
      console.log('🔄 Carregando pagamento para edição:', editingPagamento);
      console.log('Data Vencimento (banco):', editingPagamento.dataVencimento);
      console.log('Data Pagamento (banco):', editingPagamento.dataPagamento);
      
      const dataVencFormatada = editingPagamento.dataVencimento ? format(new Date(editingPagamento.dataVencimento), 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd');
      const dataPagFormatada = editingPagamento.dataPagamento ? format(new Date(editingPagamento.dataPagamento), 'yyyy-MM-dd') : '';
      
      console.log('Data Vencimento (formatada):', dataVencFormatada);
      console.log('Data Pagamento (formatada):', dataPagFormatada);
      
      setFormData({
        ...editingPagamento,
        dataVencimento: dataVencFormatada,
        dataPagamento: dataPagFormatada
      });
    } else {
      setFormData({
        clienteId: '',
        clienteNome: '',
        tipoContrato: 'Mensal',
        periodoReferente: '',
        valor: 0,
        formaPagamento: 'PIX',
        dataVencimento: format(new Date(), 'yyyy-MM-dd'),
        dataPagamento: '',
        status: 'Pendente',
        observacoes: ''
      });
    }
  }, [editingPagamento, isOpen]);

  const handleClienteChange = (clienteId: string) => {
    const cliente = clientes.find(c => c.id === clienteId);
    if (cliente) {
      setFormData({
        ...formData,
        clienteId: cliente.id,
        clienteNome: cliente.nome,
        tipoContrato: cliente.tipoContrato,
        valor: cliente.valorContrato
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('📝 Salvando pagamento...');
    console.log('Data Vencimento (formulário):', formData.dataVencimento);
    console.log('Data Pagamento (formulário):', formData.dataPagamento);
    
    // Calcular status automaticamente
    let status: StatusPagamento = 'Pendente';
    if (formData.dataPagamento) {
      status = 'Pago';
    } else if (formData.dataVencimento && new Date(formData.dataVencimento) < new Date()) {
      status = 'Atrasado';
    }
    
    const novoPagamento: Pagamento = {
      id: editingPagamento?.id || Date.now().toString(),
      clienteId: formData.clienteId!,
      clienteNome: formData.clienteNome!,
      tipoContrato: formData.tipoContrato as TipoContrato,
      periodoReferente: formData.periodoReferente!,
      valor: Number(formData.valor),
      formaPagamento: formData.formaPagamento as FormaPagamento,
      dataVencimento: formData.dataVencimento!,
      dataPagamento: formData.dataPagamento || undefined,
      status,
      observacoes: formData.observacoes
    };

    console.log('💾 Objeto completo sendo salvo:', novoPagamento);

    try {
      if (editingPagamento) {
        console.log('✏️ Atualizando pagamento ID:', editingPagamento.id);
        await updatePagamento(editingPagamento.id, novoPagamento);
      } else {
        console.log('➕ Criando novo pagamento');
        await addPagamento(novoPagamento);
      }
      
      console.log('✅ Pagamento salvo com sucesso!');
      onSave();
      onClose();
    } catch (error) {
      console.error('❌ Erro ao salvar pagamento:', error);
      alert('Erro ao salvar pagamento. Tente novamente.');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={editingPagamento ? 'Editar Pagamento' : 'Novo Pagamento'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Cliente *
          </label>
          <select
            required
            value={formData.clienteId}
            onChange={(e) => handleClienteChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
          >
            <option value="">Selecione um cliente</option>
            {clientes.filter(c => c.status === 'Ativo').map(cliente => (
              <option key={cliente.id} value={cliente.id}>
                {cliente.nome} - {cliente.tipoContrato}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Período Referente *
          </label>
          <input
            type="text"
            required
            value={formData.periodoReferente}
            onChange={(e) => setFormData({ ...formData, periodoReferente: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            placeholder="Ex: Janeiro/2025 ou Semana 1 - Jan/2025"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Valor *
            </label>
            <input
              type="number"
              required
              min="0"
              step="0.01"
              value={formData.valor}
              onChange={(e) => setFormData({ ...formData, valor: parseFloat(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Forma de Pagamento
            </label>
            <select
              value={formData.formaPagamento}
              onChange={(e) => setFormData({ ...formData, formaPagamento: e.target.value as FormaPagamento })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="Dinheiro">Dinheiro</option>
              <option value="PIX">PIX</option>
              <option value="Cartão Débito">Cartão Débito</option>
              <option value="Cartão Crédito">Cartão Crédito</option>
              <option value="Transferência">Transferência</option>
              <option value="Boleto">Boleto</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Data Vencimento *
            </label>
            <input
              type="date"
              required
              value={formData.dataVencimento}
              onChange={(e) => setFormData({ ...formData, dataVencimento: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Data Pagamento
            </label>
            <input
              type="date"
              value={formData.dataPagamento}
              onChange={(e) => setFormData({ ...formData, dataPagamento: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Observações
          </label>
          <textarea
            value={formData.observacoes}
            onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            rows={2}
            placeholder="Observações..."
          />
        </div>

        <div className="flex gap-3 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            {editingPagamento ? 'Atualizar' : 'Salvar'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
