import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, Thermometer, Droplets, Sprout } from 'lucide-react';
import MetricCard from '../components/MetricCard';
import Chart from '../components/Chart';
import DataTable from '../components/DataTable';
import { temperaturaService, humedadService, humedadSueloService, SensorData } from '../services/api';

interface RealTimeProps {
  darkMode: boolean;
}

const RealTime: React.FC<RealTimeProps> = ({ darkMode }) => {
  const [temperaturaData, setTemperaturaData] = useState<SensorData[]>([]);
  const [humedadData, setHumedadData] = useState<SensorData[]>([]);
  const [humedadSueloData, setHumedadSueloData] = useState<SensorData[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [autoRefresh, setAutoRefresh] = useState(true);

  const fetchRealTimeData = async () => {
    try {
      setLoading(true);
      
      const [tempResponse, humResponse, humSueloResponse] = await Promise.all([
        temperaturaService.obtenerTodos(),
        humedadService.obtenerTodos(),
        humedadSueloService.obtenerTodos()
      ]);

      // Obtener solo los últimos 50 registros para tiempo real
      setTemperaturaData(tempResponse.data.slice(-50));
      setHumedadData(humResponse.data.slice(-50));
      setHumedadSueloData(humSueloResponse.data.slice(-50));
      
      setLastUpdate(new Date());
    } catch (error) {
      console.error('Error fetching real-time data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRealTimeData();
  }, []);

  // Auto-refresh cada 30 segundos
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      fetchRealTimeData();
    }, 30000);

    return () => clearInterval(interval);
  }, [autoRefresh]);

  const getLatestValue = (data: SensorData[]) => {
    return data.length > 0 ? data[data.length - 1].valor : 0;
  };

  const prepareRealtimeChartData = () => {
    const maxLength = Math.max(temperaturaData.length, humedadData.length, humedadSueloData.length);
    const chartData = [];

    for (let i = Math.max(0, maxLength - 20); i < maxLength; i++) {
      const temp = temperaturaData[i];
      const hum = humedadData[i];
      const humSuelo = humedadSueloData[i];

      chartData.push({
        tiempo: temp?.fecha || hum?.fecha || humSuelo?.fecha || '',
        temperatura: temp?.valor || null,
        humedad: hum?.valor || null,
        humedadSuelo: humSuelo?.valor || null
      });
    }

    return chartData;
  };

  const chartData = prepareRealtimeChartData();

  return (
    <div className="space-y-6">
      {/* Header con controles */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-gradient-to-r from-green-600 to-blue-600 rounded-xl p-6 text-white"
      >
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold mb-2">Datos en Tiempo Real</h1>
            <p className="text-green-100">
              Última actualización: {lastUpdate.toLocaleTimeString('es-ES')}
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            <label className="flex items-center space-x-2 text-white">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="rounded"
              />
              <span className="text-sm">Auto-actualizar</span>
            </label>
            
            <button
              onClick={fetchRealTimeData}
              disabled={loading}
              className="flex items-center space-x-2 px-4 py-2 bg-white bg-opacity-20 rounded-lg hover:bg-opacity-30 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span className="text-sm">Actualizar</span>
            </button>
          </div>
        </div>
      </motion.div>

      {/* Valores actuales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <MetricCard
          title="Temperatura Actual"
          value={getLatestValue(temperaturaData)}
          unit="°C"
          icon={Thermometer}
          color="bg-red-500"
          loading={loading}
        />
        
        <MetricCard
          title="Humedad Aire Actual"
          value={getLatestValue(humedadData)}
          unit="%"
          icon={Droplets}
          color="bg-blue-500"
          loading={loading}
        />
        
        <MetricCard
          title="Humedad Suelo Actual"
          value={getLatestValue(humedadSueloData)}
          unit="%"
          icon={Sprout}
          color="bg-green-500"
          loading={loading}
        />
      </div>

      {/* Gráfico en tiempo real */}
      <Chart
        data={chartData}
        type="line"
        title="Monitoreo en Tiempo Real (Últimos 20 registros)"
        dataKeys={[
          { key: 'temperatura', name: 'Temperatura (°C)', color: '#ef4444' },
          { key: 'humedad', name: 'Humedad Aire (%)', color: '#3b82f6' },
          { key: 'humedadSuelo', name: 'Humedad Suelo (%)', color: '#10b981' }
        ]}
        xAxisKey="tiempo"
        height={400}
        loading={loading}
      />

      {/* Gráficos individuales */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Chart
          data={temperaturaData.slice(-15).map(item => ({
            fecha: item.fecha,
            valor: item.valor
          }))}
          type="area"
          title="Temperatura"
          dataKeys={[
            { key: 'valor', name: 'Temperatura (°C)', color: '#ef4444' }
          ]}
          xAxisKey="fecha"
          height={250}
          loading={loading}
        />

        <Chart
          data={humedadData.slice(-15).map(item => ({
            fecha: item.fecha,
            valor: item.valor
          }))}
          type="area"
          title="Humedad del Aire"
          dataKeys={[
            { key: 'valor', name: 'Humedad (%)', color: '#3b82f6' }
          ]}
          xAxisKey="fecha"
          height={250}
          loading={loading}
        />

        <Chart
          data={humedadSueloData.slice(-15).map(item => ({
            fecha: item.fecha,
            valor: item.valor
          }))}
          type="area"
          title="Humedad del Suelo"
          dataKeys={[
            { key: 'valor', name: 'Humedad Suelo (%)', color: '#10b981' }
          ]}
          xAxisKey="fecha"
          height={250}
          loading={loading}
        />
      </div>

      {/* Tabla de datos recientes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <DataTable
          data={temperaturaData.slice(-10)}
          title="Últimas Lecturas - Temperatura"
          loading={loading}
        />
        
        <DataTable
          data={humedadData.slice(-10)}
          title="Últimas Lecturas - Humedad Aire"
          loading={loading}
        />
        
        <DataTable
          data={humedadSueloData.slice(-10)}
          title="Últimas Lecturas - Humedad Suelo"
          loading={loading}
        />
      </div>
    </div>
  );
};

export default RealTime;