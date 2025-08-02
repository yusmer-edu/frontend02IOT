import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Filter, Download } from 'lucide-react';
import Chart from '../components/Chart';
import DataTable from '../components/DataTable';
import DateFilter from '../components/DateFilter';
import { temperaturaService, humedadService, humedadSueloService, SensorData } from '../services/api';
import { format, subDays } from 'date-fns';

interface HistorialProps {
  darkMode: boolean;
}

const Historial: React.FC<HistorialProps> = ({ darkMode }) => {
  const [temperaturaData, setTemperaturaData] = useState<SensorData[]>([]);
  const [humedadData, setHumedadData] = useState<SensorData[]>([]);
  const [humedadSueloData, setHumedadSueloData] = useState<SensorData[]>([]);
  const [filteredData, setFilteredData] = useState({
    temperatura: [] as SensorData[],
    humedad: [] as SensorData[],
    humedadSuelo: [] as SensorData[]
  });
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [dateRange, setDateRange] = useState({
    start: format(subDays(new Date(), 7), 'yyyy-MM-dd'),
    end: format(new Date(), 'yyyy-MM-dd')
  });
  const [activeTab, setActiveTab] = useState<'temperatura' | 'humedad' | 'humedadSuelo'>('temperatura');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistoricalData();
  }, []);

  useEffect(() => {
    filterDataByDateRange();
  }, [temperaturaData, humedadData, humedadSueloData, dateRange]);

  const fetchHistoricalData = async () => {
    try {
      setLoading(true);
      
      const [tempResponse, humResponse, humSueloResponse] = await Promise.all([
        temperaturaService.obtenerTodos(),
        humedadService.obtenerTodos(),
        humedadSueloService.obtenerTodos()
      ]);

      setTemperaturaData(tempResponse.data);
      setHumedadData(humResponse.data);
      setHumedadSueloData(humSueloResponse.data);
      
    } catch (error) {
      console.error('Error fetching historical data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterDataByDateRange = () => {
    const filterByRange = (data: SensorData[]) => {
      return data.filter(item => {
        const itemDate = format(new Date(item.fecha), 'yyyy-MM-dd');
        return itemDate >= dateRange.start && itemDate <= dateRange.end;
      });
    };

    setFilteredData({
      temperatura: filterByRange(temperaturaData),
      humedad: filterByRange(humedadData),
      humedadSuelo: filterByRange(humedadSueloData)
    });
  };

  const filterDataBySpecificDate = async (date: string) => {
    try {
      setLoading(true);
      
      const [tempResponse, humResponse] = await Promise.all([
        temperaturaService.obtenerPorFecha(date),
        humedadService.obtenerPorFecha(date)
      ]);

      setFilteredData({
        temperatura: tempResponse.data,
        humedad: humResponse.data,
        humedadSuelo: humedadSueloData.filter(item => 
          format(new Date(item.fecha), 'yyyy-MM-dd') === date
        )
      });
      
    } catch (error) {
      console.error('Error filtering by date:', error);
    } finally {
      setLoading(false);
    }
  };

  const prepareChartData = () => {
    const { temperatura, humedad, humedadSuelo } = filteredData;
    const maxLength = Math.max(temperatura.length, humedad.length, humedadSuelo.length);
    const chartData = [];

    for (let i = 0; i < maxLength; i++) {
      const temp = temperatura[i];
      const hum = humedad[i];
      const humSuelo = humedadSuelo[i];

      chartData.push({
        fecha: temp?.fecha || hum?.fecha || humSuelo?.fecha || '',
        temperatura: temp?.valor || null,
        humedad: hum?.valor || null,
        humedadSuelo: humSuelo?.valor || null
      });
    }

    return chartData;
  };

  const exportAllData = () => {
    const allData = [
      ...filteredData.temperatura.map(item => ({ ...item, tipo: 'Temperatura' })),
      ...filteredData.humedad.map(item => ({ ...item, tipo: 'Humedad Aire' })),
      ...filteredData.humedadSuelo.map(item => ({ ...item, tipo: 'Humedad Suelo' }))
    ].sort((a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime());

    const headers = ['Tipo', 'ID', 'Dispositivo', 'Valor', 'Fecha'];
    const csvContent = [
      headers.join(','),
      ...allData.map(row => [
        row.tipo,
        row.id,
        row.dispositivo,
        row.valor,
        row.fecha
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `historial_completo_${dateRange.start}_${dateRange.end}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const tabs = [
    { key: 'temperatura', label: 'Temperatura', color: 'text-red-500' },
    { key: 'humedad', label: 'Humedad Aire', color: 'text-blue-500' },
    { key: 'humedadSuelo', label: 'Humedad Suelo', color: 'text-green-500' }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-gradient-to-r from-orange-600 to-red-600 rounded-xl p-6 text-white"
      >
        <div className="flex items-center space-x-3">
          <Calendar className="w-8 h-8" />
          <div>
            <h1 className="text-3xl font-bold mb-2">Historial de Datos</h1>
            <p className="text-orange-100">
              Análisis histórico y filtrado por fechas
            </p>
          </div>
        </div>
      </motion.div>

      {/* Filtros */}
      <motion.div
        className="card p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <Filter className="w-5 h-5 text-gray-500 dark:text-gray-400" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Filtros de Fecha
            </h3>
          </div>
          
          <button
            onClick={exportAllData}
            className="flex items-center space-x-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Exportar Todo</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <DateFilter
            selectedDate={selectedDate}
            onDateChange={(date) => {
              setSelectedDate(date);
              filterDataBySpecificDate(date);
            }}
            label="Fecha específica"
          />
          
          <div className="flex flex-col">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Fecha inicio
            </label>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <div className="flex flex-col">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Fecha fin
            </label>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </motion.div>

      {/* Gráfico histórico combinado */}
      <Chart
        data={prepareChartData()}
        type="line"
        title={`Historial Completo (${dateRange.start} - ${dateRange.end})`}
        dataKeys={[
          { key: 'temperatura', name: 'Temperatura (°C)', color: '#ef4444' },
          { key: 'humedad', name: 'Humedad Aire (%)', color: '#3b82f6' },
          { key: 'humedadSuelo', name: 'Humedad Suelo (%)', color: '#10b981' }
        ]}
        xAxisKey="fecha"
        height={400}
        loading={loading}
      />

      {/* Tabs para datos individuales */}
      <motion.div
        className="card p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <div className="flex space-x-1 mb-6 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <span className={activeTab === tab.key ? tab.color : ''}>
                {tab.label}
              </span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Chart
            data={filteredData[activeTab].map(item => ({
              fecha: item.fecha,
              valor: item.valor
            }))}
            type="area"
            title={`Historial - ${tabs.find(t => t.key === activeTab)?.label}`}
            dataKeys={[
              { 
                key: 'valor', 
                name: tabs.find(t => t.key === activeTab)?.label || '', 
                color: activeTab === 'temperatura' ? '#ef4444' : activeTab === 'humedad' ? '#3b82f6' : '#10b981'
              }
            ]}
            xAxisKey="fecha"
            height={300}
            loading={loading}
          />

          <DataTable
            data={filteredData[activeTab].slice(0, 20)}
            title={`Datos - ${tabs.find(t => t.key === activeTab)?.label}`}
            loading={loading}
          />
        </div>
      </motion.div>
    </div>
  );
};

export default Historial;