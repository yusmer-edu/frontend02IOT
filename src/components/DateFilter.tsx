import React from 'react';
import { Calendar } from 'lucide-react';

interface DateFilterProps {
  selectedDate: string;
  onDateChange: (date: string) => void;
  label?: string;
}

const DateFilter: React.FC<DateFilterProps> = ({ 
  selectedDate, 
  onDateChange, 
  label = "Filtrar por fecha" 
}) => {
  return (
    <div className="flex items-center space-x-2">
      <Calendar className="w-5 h-5 text-gray-500 dark:text-gray-400" />
      <div className="flex flex-col">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          {label}
        </label>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => onDateChange(e.target.value)}
          className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>
    </div>
  );
};

export default DateFilter;