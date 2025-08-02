import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Thermometer, Droplets, Sprout, TrendingUp } from 'lucide-react';
import MetricCard from '../components/MetricCard';
import Chart from '../components/Chart';
import { temperaturaService, humedadService, humedadSueloService, SensorData } from '../services/api';

interface PanelProps {
  darkMode: boolean;
}

const Panel: React.FC<PanelProps> = ({ darkMode }) => {
  const [temperaturaData, setTemperaturaData] = useState<SensorData[]>([]);
  const [humedadData, setHumedadData] = useState<SensorData[]>([]);
  const [humedadSueloData, setHumedadSueloData] = useState<SensorData[]>([]);
  const [estadisticas, setEstadisticas] = useState({
    temperatura: { media: 0, mediana: 0 },
    humedad: { media: 0, mediana: 0 },
    humedadSuelo: { media: 0, mediana: 0 }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Obtener datos de sensores
        const [tempResponse, humResponse, humSueloResponse] = await Promise.all([
          temperaturaService.obtenerTodos(),
          humedadService.obtenerTodos(),
          humedadSueloService.obtenerTodos()
        ]);

        setTemperaturaData(tempResponse.data);
        setHumedadData(humResponse.data);
        setHumedadSueloData(humSueloResponse.data);

        // Obtener estadísticas
        const [tempMedia, tempMediana, humMedia, humMediana, humSueloMedia, humSueloMediana] = await Promise.all([
          temperaturaService.obtenerMedia(),
          temperaturaService.obtenerMediana(),
          humedadService.obtenerMedia(),
          humedadService.obtenerMediana(),
          humedadSueloService.obtenerMedia(),
          humedadSueloService.obtenerMediana()
        ]);

        setEstadisticas({
          temperatura: { 
            media: tempMedia.data?.media || 0, 
            mediana: tempMediana.data?.mediana || 0 
          },
          humedad: { 
            media: humMedia.data?.media || 0, 
            mediana: humMediana.data?.mediana || 0 
          },
          humedadSuelo: { 
            media: humSueloMedia.data?.media || 0, 
            mediana: humSueloMediana.data?.mediana || 0 
          }
        });

      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Preparar datos para gráficos combinados
  const prepareChartData = () => {
    const maxLength = Math.max(temperaturaData.length, humedadData.length, humedadSueloData.length);
    const chartData = [];

    for (let i = 0; i < Math.min(maxLength, 20); i++) {
      const temp = temperaturaData[i];
      const hum = humedadData[i];
      const humSuelo = humedadSueloData[i];

      chartData.push({
        fecha: temp?.fecha || hum?.fecha || humSuelo?.fecha || '',
        temperatura: temp?.valor || 0,
        humedad: hum?.valor || 0,
        humedadSuelo: humSuelo?.valor || 0
      });
    }

    return chartData.reverse(); // Mostrar datos más recientes al final
  };

  const chartData = prepareChartData();

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-gradient-to-r from-blue-600 to-green-600 rounded-xl p-6 text-white agriculture-bg"
      >
        <h1 className="text-3xl font-bold mb-2">Panel General</h1>
        <p className="text-blue-100">
          Monitoreo integral del sistema de riego inteligente
        </p>
      </motion.div>

      {/* Métricas principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Temperatura Media"
          value={estadisticas.temperatura.media}
          unit="°C"
          icon={Thermometer}
          color="bg-red-500"
          loading={loading}
          trend={{ value: 2.5, isPositive: true }}
        />
        
        <MetricCard
          title="Humedad del Aire"
          value={estadisticas.humedad.media}
          unit="%"
          icon={Droplets}
          color="bg-blue-500"
          loading={loading}
          trend={{ value: 1.2, isPositive: false }}
        />
        
        <MetricCard
          title="Humedad del Suelo"
          value={estadisticas.humedadSuelo.media}
          unit="%"
          icon={Sprout}
          color="bg-green-500"
          loading={loading}
          trend={{ value: 3.1, isPositive: true }}
        />
        
        <MetricCard
          title="Eficiencia Sistema"
          value="94.2"
          unit="%"
          icon={TrendingUp}
          color="bg-purple-500"
          loading={loading}
          trend={{ value: 0.8, isPositive: true }}
        />
      </div>

      {/* Gráficos principales */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Chart
          data={chartData}
          type="line"
          title="Tendencias de Sensores"
          dataKeys={[
            { key: 'temperatura', name: 'Temperatura (°C)', color: '#ef4444' },
            { key: 'humedad', name: 'Humedad Aire (%)', color: '#3b82f6' },
            { key: 'humedadSuelo', name: 'Humedad Suelo (%)', color: '#10b981' }
          ]}
          xAxisKey="fecha"
          height={350}
          loading={loading}
        />

        <Chart
          data={chartData}
          type="area"
          title="Análisis de Humedad"
          dataKeys={[
            { key: 'humedad', name: 'Humedad Aire (%)', color: '#3b82f6' },
            { key: 'humedadSuelo', name: 'Humedad Suelo (%)', color: '#10b981' }
          ]}
          xAxisKey="fecha"
          height={350}
          loading={loading}
        />
      </div>

      {/* Estadísticas detalladas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          className="card p-6"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Estadísticas de Temperatura
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Media:</span>
              <span className="font-medium text-gray-900 dark:text-white">
                {estadisticas.temperatura.media.toFixed(1)}°C
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Mediana:</span>
              <span className="font-medium text-gray-900 dark:text-white">
                {estadisticas.temperatura.mediana.toFixed(1)}°C
              </span>
            </div>
          </div>
        </motion.div>

        <motion.div
          className="card p-6"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Estadísticas de Humedad Aire
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Media:</span>
              <span className="font-medium text-gray-900 dark:text-white">
                {estadisticas.humedad.media.toFixed(1)}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Mediana:</span>
              <span className="font-medium text-gray-900 dark:text-white">
                {estadisticas.humedad.mediana.toFixed(1)}%
              </span>
            </div>
          </div>
        </motion.div>

        <motion.div
          className="card p-6"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Estadísticas de Humedad Suelo
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Media:</span>
              <span className="font-medium text-gray-900 dark:text-white">
                {estadisticas.humedadSuelo.media.toFixed(1)}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Mediana:</span>
              <span className="font-medium text-gray-900 dark:text-white">
                {estadisticas.humedadSuelo.mediana.toFixed(1)}%
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Panel;