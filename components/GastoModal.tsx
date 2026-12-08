'use client';

import { useState, useEffect } from 'react';
import Modal from './Modal';
import { Gasto, CategoriaGasto, FormaPagamento } from '@/types';
import { addGasto, updateGasto } from '@/lib/storage-wrapper';
import { format } from 'date-fns';

interface GastoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  editingGasto?: Gasto | null;
}

export default function GastoModal({ isOpen, onClose, onSave, editingGasto }: GastoModalProps) {
  const [formData, setFormData] = useState<Partial<Gasto>>({
    data: format(new Date(), 'yyyy-MM-dd'),
    categoria: 'Outros',
    descricao: '',
    valor: 0,
    formaPagamento: 'Dinheiro',
    status: 'Pendente',
    observacoes: ''
  });

  // Atualiza formData quando editingGasto mudar
  useEffect(() => {
    if (editingGasto) {
      setFormData({
        ...editingGasto,
        data: editingGasto.data ? format(new Date(editingGasto.data), 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd')
      });
    } else {
      setFormData({
        data: format(new Date(), 'yyyy-MM-dd'),
        categoria: 'Outros',
        descricao: '',
        valor: 0,
        formaPagamento: 'Dinheiro',
        status: 'Pendente',
        observacoes: ''
      });
    }
  }, [editingGasto, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const novoGasto: Gasto = {
      id: editingGasto?.id || Date.now().toString(),
      data: formData.data!,
      categoria: formData.categoria as CategoriaGasto,
      descricao: formData.descricao!,
      valor: Number(formData.valor),
      formaPagamento: formData.formaPagamento as FormaPagamento,
      status: formData.status as 'Pago' | 'Pendente',
      observacoes: formData.observacoes
    };

    try {
      if (editingGasto) {
        await updateGasto(editingGasto.id, novoGasto);
      } else {
        await addGasto(novoGasto);
      }
      
      onSave();
      onClose();
    } catch (error) {
      console.error('Erro ao salvar gasto:', error);
      alert('Erro ao salvar gasto. Tente novamente.');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={editingGasto ? 'Editar Gasto' : 'Novo Gasto'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Data *
            </label>
            <input
              type="date"
              required
              value={formData.data}
              onChange={(e) => setFormData({ ...formData, data: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Categoria *
            </label>
            <select
              required
              value={formData.categoria}
              onChange={(e) => setFormData({ ...formData, categoria: e.target.value as CategoriaGasto })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="Materiais">Materiais</option>
              <option value="Aluguel">Aluguel</option>
              <option value="Salários">Salários</option>
              <option value="Marketing">Marketing</option>
              <option value="Outros">Outros</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Descrição *
          </label>
          <input
            type="text"
            required
            value={formData.descricao}
            onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            placeholder="Descrição do gasto"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              Forma de Pagamento *
            </label>
            <select
              required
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

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Status *
          </label>
          <select
            required
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value as 'Pago' | 'Pendente' })}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
          >
            <option value="Pago">Pago</option>
            <option value="Pendente">Pendente</option>
          </select>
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

        <div className="flex gap-3 pt-4 pb-6 md:pb-4">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-3 md:py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="flex-1 px-4 py-3 md:py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            {editingGasto ? 'Atualizar' : 'Salvar'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
