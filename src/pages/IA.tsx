import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Brain, TrendingUp, TrendingDown, AlertTriangle, CheckCircle, MessageCircle } from 'lucide-react';
import Chart from '../components/Chart';
import { temperaturaService, humedadService, humedadSueloService, SensorData } from '../services/api';

interface IAProps {
  darkMode: boolean;
}

interface AnalysisResult {
  type: 'success' | 'warning' | 'error';
  title: string;
  description: string;
  recommendation: string;
}

interface ChatMessage {
  id: number;
  type: 'user' | 'bot';
  message: string;
  timestamp: Date;
}

const IA: React.FC<IAProps> = ({ darkMode }) => {
  const [temperaturaData, setTemperaturaData] = useState<SensorData[]>([]);
  const [humedadData, setHumedadData] = useState<SensorData[]>([]);
  const [humedadSueloData, setHumedadSueloData] = useState<SensorData[]>([]);
  const [loading, setLoading] = useState(true);
  const [analysis, setAnalysis] = useState<AnalysisResult[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState('');

  // Respuestas predefinidas del chatbot
  const botResponses = {
    temperatura: "La temperatura actual está dentro del rango óptimo para la mayoría de cultivos (18-28°C). Se recomienda monitorear durante las horas más calurosas del día.",
    humedad: "Los niveles de humedad del aire son adecuados. Una humedad entre 60-70% es ideal para prevenir enfermedades fúngicas.",
    riego: "Basándome en los datos de humedad del suelo, el sistema está funcionando correctamente. No se requiere riego adicional en este momento.",
    tendencias: "Las tendencias muestran un patrón estable en los últimos días. Los sensores están registrando valores consistentes.",
    recomendaciones: "Recomiendo mantener el monitoreo actual y considerar ajustes menores en el sistema de riego durante las horas de mayor temperatura.",
    default: "Puedo ayudarte con análisis de temperatura, humedad, recomendaciones de riego y tendencias de los sensores. ¿Qué te gustaría saber?"
  };

  useEffect(() => {
    fetchDataAndAnalyze();
    
    // Mensaje inicial del bot
    setChatMessages([{
      id: 1,
      type: 'bot',
      message: '¡Hola! Soy tu asistente de análisis agrícola. Puedo ayudarte a interpretar los datos de tus sensores y darte recomendaciones. ¿En qué puedo ayudarte?',
      timestamp: new Date()
    }]);
  }, []);

  const fetchDataAndAnalyze = async () => {
    try {
      setLoading(true);
      
      const [tempResponse, humResponse, humSueloResponse] = await Promise.all([
        temperaturaService.obtenerTodos(),
        humedadService.obtenerTodos(),
        humedadSueloService.obtenerTodos()
      ]);

      const tempData = tempResponse.data.slice(-30);
      const humData = humResponse.data.slice(-30);
      const humSueloData = humSueloResponse.data.slice(-30);

      setTemperaturaData(tempData);
      setHumedadData(humData);
      setHumedadSueloData(humSueloData);

      // Realizar análisis automático
      performAnalysis(tempData, humData, humSueloData);
      
    } catch (error) {
      console.error('Error fetching data for analysis:', error);
    } finally {
      setLoading(false);
    }
  };

  const performAnalysis = (tempData: SensorData[], humData: SensorData[], humSueloData: SensorData[]) => {
    const analysisResults: AnalysisResult[] = [];

    // Análisis de temperatura
    if (tempData.length > 0) {
      const avgTemp = tempData.reduce((sum, item) => sum + item.valor, 0) / tempData.length;
      const latestTemp = tempData[tempData.length - 1].valor;

      if (latestTemp > 35) {
        analysisResults.push({
          type: 'warning',
          title: 'Temperatura Elevada',
          description: `La temperatura actual (${latestTemp.toFixed(1)}°C) está por encima del rango óptimo.`,
          recommendation: 'Considerar aumentar la frecuencia de riego y proporcionar sombra a los cultivos sensibles.'
        });
      } else if (latestTemp < 10) {
        analysisResults.push({
          type: 'error',
          title: 'Riesgo de Helada',
          description: `La temperatura actual (${latestTemp.toFixed(1)}°C) está muy baja.`,
          recommendation: 'Activar sistemas de protección contra heladas y monitorear cultivos sensibles.'
        });
      } else {
        analysisResults.push({
          type: 'success',
          title: 'Temperatura Óptima',
          description: `La temperatura promedio (${avgTemp.toFixed(1)}°C) está en el rango ideal.`,
          recommendation: 'Mantener el monitoreo actual de temperatura.'
        });
      }
    }

    // Análisis de humedad del suelo
    if (humSueloData.length > 0) {
      const avgHumSuelo = humSueloData.reduce((sum, item) => sum + item.valor, 0) / humSueloData.length;
      const latestHumSuelo = humSueloData[humSueloData.length - 1].valor;

      if (latestHumSuelo < 30) {
        analysisResults.push({
          type: 'warning',
          title: 'Suelo Seco',
          description: `La humedad del suelo (${latestHumSuelo.toFixed(1)}%) está por debajo del nivel recomendado.`,
          recommendation: 'Activar riego inmediato para evitar estrés hídrico en los cultivos.'
        });
      } else if (latestHumSuelo > 80) {
        analysisResults.push({
          type: 'warning',
          title: 'Exceso de Humedad',
          description: `La humedad del suelo (${latestHumSuelo.toFixed(1)}%) está muy alta.`,
          recommendation: 'Reducir frecuencia de riego y mejorar drenaje para evitar pudrición de raíces.'
        });
      } else {
        analysisResults.push({
          type: 'success',
          title: 'Humedad del Suelo Adecuada',
          description: `La humedad del suelo (${latestHumSuelo.toFixed(1)}%) está en el rango óptimo.`,
          recommendation: 'Continuar con el programa de riego actual.'
        });
      }
    }

    // Análisis de tendencias
    if (tempData.length >= 7) {
      const recentAvg = tempData.slice(-7).reduce((sum, item) => sum + item.valor, 0) / 7;
      const previousAvg = tempData.slice(-14, -7).reduce((sum, item) => sum + item.valor, 0) / 7;
      const trend = ((recentAvg - previousAvg) / previousAvg) * 100;

      if (Math.abs(trend) > 10) {
        analysisResults.push({
          type: 'warning',
          title: 'Cambio de Tendencia Detectado',
          description: `Se detectó un cambio del ${trend.toFixed(1)}% en la temperatura promedio.`,
          recommendation: 'Monitorear de cerca los próximos días y ajustar el riego si es necesario.'
        });
      }
    }

    setAnalysis(analysisResults);
  };

  const handleSendMessage = () => {
    if (!userInput.trim()) return;

    const newUserMessage: ChatMessage = {
      id: chatMessages.length + 1,
      type: 'user',
      message: userInput,
      timestamp: new Date()
    };

    setChatMessages(prev => [...prev, newUserMessage]);

    // Simular respuesta del bot
    setTimeout(() => {
      let botResponse = botResponses.default;
      const input = userInput.toLowerCase();

      if (input.includes('temperatura')) {
        botResponse = botResponses.temperatura;
      } else if (input.includes('humedad')) {
        botResponse = botResponses.humedad;
      } else if (input.includes('riego')) {
        botResponse = botResponses.riego;
      } else if (input.includes('tendencia')) {
        botResponse = botResponses.tendencias;
      } else if (input.includes('recomendacion')) {
        botResponse = botResponses.recomendaciones;
      }

      const botMessage: ChatMessage = {
        id: chatMessages.length + 2,
        type: 'bot',
        message: botResponse,
        timestamp: new Date()
      };

      setChatMessages(prev => [...prev, botMessage]);
    }, 1000);

    setUserInput('');
  };

  const prepareComparisonData = () => {
    const maxLength = Math.min(temperaturaData.length, humedadData.length, humedadSueloData.length, 20);
    const chartData = [];

    for (let i = maxLength - 20; i < maxLength; i++) {
      if (i >= 0) {
        chartData.push({
          fecha: temperaturaData[i]?.fecha || '',
          temperatura: temperaturaData[i]?.valor || 0,
          humedad: humedadData[i]?.valor || 0,
          humedadSuelo: humedadSueloData[i]?.valor || 0
        });
      }
    }

    return chartData;
  };

  const getAnalysisIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-6 h-6 text-green-500" />;
      case 'warning':
        return <AlertTriangle className="w-6 h-6 text-yellow-500" />;
      case 'error':
        return <AlertTriangle className="w-6 h-6 text-red-500" />;
      default:
        return <Brain className="w-6 h-6 text-blue-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl p-6 text-white"
      >
        <div className="flex items-center space-x-3">
          <Brain className="w-8 h-8" />
          <div>
            <h1 className="text-3xl font-bold mb-2">Análisis con IA</h1>
            <p className="text-purple-100">
              Análisis inteligente de datos y recomendaciones automatizadas
            </p>
          </div>
        </div>
      </motion.div>

      {/* Análisis automático */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          className="card p-6"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <Brain className="w-5 h-5 mr-2 text-purple-500" />
            Análisis Automático
          </h3>
          
          <div className="space-y-4">
            {loading ? (
              <div className="animate-pulse space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
                ))}
              </div>
            ) : (
              analysis.map((item, index) => (
                <motion.div
                  key={index}
                  className={`p-4 rounded-lg border-l-4 ${
                    item.type === 'success' 
                      ? 'bg-green-50 dark:bg-green-900/20 border-green-500' 
                      : item.type === 'warning'
                      ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-500'
                      : 'bg-red-50 dark:bg-red-900/20 border-red-500'
                  }`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                >
                  <div className="flex items-start space-x-3">
                    {getAnalysisIcon(item.type)}
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 dark:text-white">
                        {item.title}
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        {item.description}
                      </p>
                      <p className="text-sm font-medium text-gray-800 dark:text-gray-200 mt-2">
                        Recomendación: {item.recommendation}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </motion.div>

        {/* Chatbot */}
        <motion.div
          className="card p-6"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <MessageCircle className="w-5 h-5 mr-2 text-blue-500" />
            Asistente IA
          </h3>
          
          <div className="h-64 overflow-y-auto mb-4 space-y-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
            {chatMessages.map((message) => (
              <motion.div
                key={message.id}
                className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div
                  className={`max-w-xs px-3 py-2 rounded-lg text-sm ${
                    message.type === 'user'
                      ? 'bg-blue-500 text-white'
                      : 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-600'
                  }`}
                >
                  {message.message}
                </div>
              </motion.div>
            ))}
          </div>
          
          <div className="flex space-x-2">
            <input
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Pregunta sobre tus cultivos..."
              className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              onClick={handleSendMessage}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              Enviar
            </button>
          </div>
        </motion.div>
      </div>

      {/* Gráficos de análisis comparativo */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Chart
          data={prepareComparisonData()}
          type="line"
          title="Análisis Comparativo de Sensores"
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
          data={prepareComparisonData()}
          type="bar"
          title="Variaciones por Período"
          dataKeys={[
            { key: 'temperatura', name: 'Temperatura', color: '#ef4444' },
            { key: 'humedad', name: 'Humedad Aire', color: '#3b82f6' },
            { key: 'humedadSuelo', name: 'Humedad Suelo', color: '#10b981' }
          ]}
          xAxisKey="fecha"
          height={350}
          loading={loading}
        />
      </div>
    </div>
  );
};

export default IA;