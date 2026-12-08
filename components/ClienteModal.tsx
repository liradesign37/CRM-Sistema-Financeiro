'use client';

import { useState, useEffect } from 'react';
import Modal from './Modal';
import { Cliente, TipoContrato, StatusCliente } from '@/types';
import { addCliente, updateCliente } from '@/lib/storage-wrapper';

interface ClienteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  editingCliente?: Cliente | null;
}

export default function ClienteModal({ isOpen, onClose, onSave, editingCliente }: ClienteModalProps) {
  const [formData, setFormData] = useState<Partial<Cliente>>({
    nome: '',
    contato: '',
    tipoContrato: 'Mensal',
    valorContrato: 0,
    diaVencimento: 1,
    diaVencimento2: undefined,
    status: 'Ativo',
    observacoes: ''
  });

  // Atualiza formData quando editingCliente mudar
  useEffect(() => {
    if (editingCliente) {
      setFormData(editingCliente);
    } else {
      setFormData({
        nome: '',
        contato: '',
        tipoContrato: 'Mensal',
        valorContrato: 0,
        diaVencimento: 1,
        diaVencimento2: undefined,
        status: 'Ativo',
        observacoes: ''
      });
    }
  }, [editingCliente, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('📝 Dados do formulário:', formData);
    
    const novoCliente: Cliente = {
      id: editingCliente?.id || Date.now().toString(),
      nome: formData.nome!,
      contato: formData.contato!,
      tipoContrato: formData.tipoContrato as TipoContrato,
      valorContrato: Number(formData.valorContrato),
      diaVencimento: Number(formData.diaVencimento),
      diaVencimento2: formData.tipoContrato === 'Quinzenal' ? Number(formData.diaVencimento2) : undefined,
      dataCadastro: editingCliente?.dataCadastro || new Date().toISOString(),
      status: formData.status as StatusCliente,
      observacoes: formData.observacoes
    };

    console.log('💾 Cliente formatado:', novoCliente);

    try {
      if (editingCliente) {
        console.log('✏️ Atualizando cliente:', editingCliente.id);
        await updateCliente(editingCliente.id, novoCliente);
      } else {
        console.log('➕ Criando novo cliente');
        await addCliente(novoCliente);
      }
      
      console.log('✅ Cliente salvo com sucesso!');
      onSave();
      onClose();
    } catch (error: any) {
      console.error('❌ Erro ao salvar cliente:', error);
      console.error('Detalhes do erro:', error.message, error.code);
      alert(`Erro ao salvar cliente: ${error.message || 'Tente novamente.'}`);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={editingCliente ? 'Editar Cliente' : 'Novo Cliente'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Nome/Empresa *
          </label>
          <input
            type="text"
            required
            value={formData.nome}
            onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            placeholder="Nome do cliente"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Contato *
          </label>
          <input
            type="text"
            required
            value={formData.contato}
            onChange={(e) => setFormData({ ...formData, contato: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            placeholder="(11) 99999-9999"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Tipo de Contrato *
            </label>
            <select
              required
              value={formData.tipoContrato}
              onChange={(e) => setFormData({ ...formData, tipoContrato: e.target.value as TipoContrato })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="Semanal">Semanal</option>
              <option value="Quinzenal">Quinzenal</option>
              <option value="Mensal">Mensal</option>
              <option value="Avulso">Avulso</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Status *
            </label>
            <select
              required
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as StatusCliente })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="Ativo">Ativo</option>
              <option value="Inativo">Inativo</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Valor do Contrato *
            </label>
            <input
              type="number"
              required
              min="0"
              step="0.01"
              value={formData.valorContrato}
              onChange={(e) => setFormData({ ...formData, valorContrato: parseFloat(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              placeholder="0.00"
            />
          </div>

          {/* Campo muda dependendo do tipo de contrato */}
          {formData.tipoContrato !== 'Avulso' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {formData.tipoContrato === 'Mensal' ? 'Dia do Vencimento *' : 
                 formData.tipoContrato === 'Quinzenal' ? 'Dias de Vencimento *' : 
                 'Dia da Semana *'}
              </label>
              
              {formData.tipoContrato === 'Mensal' ? (
                <input
                  type="number"
                  required
                  min="1"
                  max="31"
                  value={formData.diaVencimento}
                  onChange={(e) => setFormData({ ...formData, diaVencimento: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="1 a 31"
                />
              ) : formData.tipoContrato === 'Quinzenal' ? (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <input
                      type="number"
                      required
                      min="1"
                      max="31"
                      value={formData.diaVencimento}
                      onChange={(e) => setFormData({ ...formData, diaVencimento: parseInt(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      placeholder="Dia 1"
                    />
                  </div>
                  <div>
                    <input
                      type="number"
                      required
                      min="1"
                      max="31"
                      value={formData.diaVencimento2 || ''}
                      onChange={(e) => setFormData({ ...formData, diaVencimento2: parseInt(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      placeholder="Dia 2"
                    />
                  </div>
                </div>
              ) : (
                <select
                  required
                  value={formData.diaVencimento}
                  onChange={(e) => setFormData({ ...formData, diaVencimento: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="0">Domingo</option>
                  <option value="1">Segunda-feira</option>
                  <option value="2">Terça-feira</option>
                  <option value="3">Quarta-feira</option>
                  <option value="4">Quinta-feira</option>
                  <option value="5">Sexta-feira</option>
                  <option value="6">Sábado</option>
                </select>
              )}
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Observações
          </label>
          <textarea
            value={formData.observacoes}
            onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            rows={3}
            placeholder="Observações sobre o cliente..."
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
            {editingCliente ? 'Atualizar' : 'Salvar'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
