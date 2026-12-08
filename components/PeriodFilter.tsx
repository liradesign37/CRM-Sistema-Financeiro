import React from 'react';

interface PeriodFilterProps {
  periodFilter: string;
  setPeriodFilter: (value: string) => void;
  customStartDate: string;
  setCustomStartDate: (value: string) => void;
  customEndDate: string;
  setCustomEndDate: (value: string) => void;
}

export default function PeriodFilter({
  periodFilter,
  setPeriodFilter,
  customStartDate,
  setCustomStartDate,
  customEndDate,
  setCustomEndDate
}: PeriodFilterProps) {
  const periods = [
    { value: 'este-mes', label: 'Este Mês' },
    { value: 'mes-passado', label: 'Mês Passado' },
    { value: '3-meses', label: '3 Meses' },
    { value: '6-meses', label: '6 Meses' },
    { value: 'ano-atual', label: 'Ano Atual' },
    { value: 'personalizado', label: 'Personalizado' },
  ];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
        Período
      </label>
      
      {/* Mobile: Botões grandes */}
      <div className="md:hidden grid grid-cols-2 gap-2 mb-4">
        {periods.map((period) => (
          <button
            key={period.value}
            onClick={() => setPeriodFilter(period.value)}
            className={`px-4 py-3 rounded-lg font-medium transition-all ${
              periodFilter === period.value
                ? 'bg-blue-500 text-white shadow-md'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            {period.label}
          </button>
        ))}
      </div>

      {/* Desktop: Dropdown tradicional */}
      <select
        value={periodFilter}
        onChange={(e) => setPeriodFilter(e.target.value)}
        className="hidden md:block w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
      >
        {periods.map((period) => (
          <option key={period.value} value={period.value}>
            {period.label}
          </option>
        ))}
      </select>

      {/* Datas personalizadas */}
      {periodFilter === 'personalizado' && (
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
              Data Início
            </label>
            <input
              type="date"
              value={customStartDate}
              onChange={(e) => setCustomStartDate(e.target.value)}
              className="w-full px-3 py-2 md:py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white text-base"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
              Data Fim
            </label>
            <input
              type="date"
              value={customEndDate}
              onChange={(e) => setCustomEndDate(e.target.value)}
              className="w-full px-3 py-2 md:py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white text-base"
            />
          </div>
        </div>
      )}
    </div>
  );
}
