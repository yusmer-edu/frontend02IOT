import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Settings, Wifi, Database, Bell, Shield, Download, Upload } from 'lucide-react';

interface ConfigProps {
  darkMode: boolean;
}

const Config: React.FC<ConfigProps> = ({ darkMode }) => {
  const [config, setConfig] = useState({
    apiUrl: 'http://localhost:3000',
    refreshInterval: 30,
    notifications: true,
    autoRefresh: true,
    dataRetention: 30,
    exportFormat: 'csv',
    alertThresholds: {
      tempMin: 10,
      tempMax: 35,
      humidityMin: 30,
      humidityMax: 80,
      soilMoistureMin: 25,
      soilMoistureMax: 75
    }
  });

  const [chatbotConfig, setChatbotConfig] = useState('');

  const handleConfigChange = (key: string, value: any) => {
    setConfig(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleThresholdChange = (key: string, value: number) => {
    setConfig(prev => ({
      ...prev,
      alertThresholds: {
        ...prev.alertThresholds,
        [key]: value
      }
    }));
  };

  const handleSaveConfig = () => {
    localStorage.setItem('agrobot-config', JSON.stringify(config));
    alert('Configuración guardada exitosamente');
  };

  const handleLoadConfig = () => {
    const savedConfig = localStorage.getItem('agrobot-config');
    if (savedConfig) {
      setConfig(JSON.parse(savedConfig));
      alert('Configuración cargada exitosamente');
    }
  };

  const handleExportConfig = () => {
    const dataStr = JSON.stringify(config, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'agrobot-config.json';
    link.click();
  };

  const handleImportConfig = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const importedConfig = JSON.parse(e.target?.result as string);
          setConfig(importedConfig);
          alert('Configuración importada exitosamente');
        } catch (error) {
          alert('Error al importar la configuración');
        }
      };
      reader.readAsText(file);
    }
  };

  const handleChatbotUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const chatbotData = JSON.parse(e.target?.result as string);
          setChatbotConfig(JSON.stringify(chatbotData, null, 2));
          alert('Configuración del chatbot cargada exitosamente');
        } catch (error) {
          alert('Error al cargar la configuración del chatbot');
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-gradient-to-r from-gray-600 to-gray-800 rounded-xl p-6 text-white"
      >
        <div className="flex items-center space-x-3">
          <Settings className="w-8 h-8" />
          <div>
            <h1 className="text-3xl font-bold mb-2">Configuración</h1>
            <p className="text-gray-200">
              Personaliza el comportamiento del sistema
            </p>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Configuración de Conexión */}
        <motion.div
          className="card p-6"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <Wifi className="w-5 h-5 mr-2 text-blue-500" />
            Conexión API
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                URL del Backend
              </label>
              <input
                type="text"
                value={config.apiUrl}
                onChange={(e) => handleConfigChange('apiUrl', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Intervalo de Actualización (segundos)
              </label>
              <input
                type="number"
                value={config.refreshInterval}
                onChange={(e) => handleConfigChange('refreshInterval', parseInt(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </motion.div>

        {/* Configuración de Datos */}
        <motion.div
          className="card p-6"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <Database className="w-5 h-5 mr-2 text-green-500" />
            Gestión de Datos
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Retención de Datos (días)
              </label>
              <input
                type="number"
                value={config.dataRetention}
                onChange={(e) => handleConfigChange('dataRetention', parseInt(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Formato de Exportación
              </label>
              <select
                value={config.exportFormat}
                onChange={(e) => handleConfigChange('exportFormat', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="csv">CSV</option>
                <option value="json">JSON</option>
                <option value="xlsx">Excel</option>
              </select>
            </div>
          </div>
        </motion.div>

        {/* Configuración de Alertas */}
        <motion.div
          className="card p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <Bell className="w-5 h-5 mr-2 text-yellow-500" />
            Umbrales de Alerta
          </h3>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Temp. Mínima (°C)
                </label>
                <input
                  type="number"
                  value={config.alertThresholds.tempMin}
                  onChange={(e) => handleThresholdChange('tempMin', parseFloat(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Temp. Máxima (°C)
                </label>
                <input
                  type="number"
                  value={config.alertThresholds.tempMax}
                  onChange={(e) => handleThresholdChange('tempMax', parseFloat(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Humedad Aire Mín. (%)
                </label>
                <input
                  type="number"
                  value={config.alertThresholds.humidityMin}
                  onChange={(e) => handleThresholdChange('humidityMin', parseFloat(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Humedad Aire Máx. (%)
                </label>
                <input
                  type="number"
                  value={config.alertThresholds.humidityMax}
                  onChange={(e) => handleThresholdChange('humidityMax', parseFloat(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Humedad Suelo Mín. (%)
                </label>
                <input
                  type="number"
                  value={config.alertThresholds.soilMoistureMin}
                  onChange={(e) => handleThresholdChange('soilMoistureMin', parseFloat(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Humedad Suelo Máx. (%)
                </label>
                <input
                  type="number"
                  value={config.alertThresholds.soilMoistureMax}
                  onChange={(e) => handleThresholdChange('soilMoistureMax', parseFloat(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Configuración del Chatbot */}
        <motion.div
          className="card p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <Shield className="w-5 h-5 mr-2 text-purple-500" />
            Configuración del Chatbot
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Cargar Configuración JSON
              </label>
              <input
                type="file"
                accept=".json"
                onChange={handleChatbotUpload}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Configuración Actual
              </label>
              <textarea
                value={chatbotConfig}
                onChange={(e) => setChatbotConfig(e.target.value)}
                rows={6}
                placeholder="Configuración del chatbot en formato JSON..."
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
              />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Opciones Generales */}
      <motion.div
        className="card p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Opciones Generales
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={config.notifications}
                onChange={(e) => handleConfigChange('notifications', e.target.checked)}
                className="rounded"
              />
              <span className="text-gray-700 dark:text-gray-300">Habilitar notificaciones</span>
            </label>
            
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={config.autoRefresh}
                onChange={(e) => handleConfigChange('autoRefresh', e.target.checked)}
                className="rounded"
              />
              <span className="text-gray-700 dark:text-gray-300">Auto-actualización</span>
            </label>
          </div>
          
          <div className="flex flex-col space-y-3">
            <button
              onClick={handleSaveConfig}
              className="flex items-center justify-center space-x-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Guardar Configuración</span>
            </button>
            
            <button
              onClick={handleLoadConfig}
              className="flex items-center justify-center space-x-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
            >
              <Upload className="w-4 h-4" />
              <span>Cargar Configuración</span>
            </button>
            
            <button
              onClick={handleExportConfig}
              className="flex items-center justify-center space-x-2 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Exportar Config</span>
            </button>
            
            <label className="flex items-center justify-center space-x-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors cursor-pointer">
              <Upload className="w-4 h-4" />
              <span>Importar Config</span>
              <input
                type="file"
                accept=".json"
                onChange={handleImportConfig}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Config;