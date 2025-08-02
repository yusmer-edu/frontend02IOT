import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  BarChart3, 
  Activity, 
  Brain, 
  Calendar, 
  Settings, 
  Menu,
  Sun,
  Moon,
  Droplets
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  toggleSidebar: () => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, toggleSidebar, darkMode, toggleDarkMode }) => {
  const location = useLocation();

  const menuItems = [
    { path: '/panel', icon: BarChart3, label: 'Panel General', color: 'text-blue-500' },
    { path: '/realtime', icon: Activity, label: 'Tiempo Real', color: 'text-green-500' },
    { path: '/ia', icon: Brain, label: 'Análisis IA', color: 'text-purple-500' },
    { path: '/historial', icon: Calendar, label: 'Historial', color: 'text-orange-500' },
    { path: '/config', icon: Settings, label: 'Configuración', color: 'text-gray-500' },
  ];

  return (
    <motion.div
      className={`fixed left-0 top-0 h-full bg-white dark:bg-gray-900 shadow-xl border-r border-gray-200 dark:border-gray-700 z-50 transition-all duration-300 ${
        isOpen ? 'w-64' : 'w-16'
      }`}
      initial={{ x: -100 }}
      animate={{ x: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
        <motion.div 
          className="flex items-center space-x-3"
          animate={{ opacity: isOpen ? 1 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <div className="p-2 bg-gradient-to-r from-blue-500 to-green-500 rounded-lg">
            <Droplets className="w-6 h-6 text-white" />
          </div>
          {isOpen && (
            <div>
              <h1 className="text-lg font-bold text-gray-800 dark:text-white">AgroBot</h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">Sistema de Riego</p>
            </div>
          )}
        </motion.div>
        
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          <Menu className="w-5 h-5 text-gray-600 dark:text-gray-400" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="mt-6 px-3">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`flex items-center space-x-3 px-3 py-3 rounded-lg transition-all duration-200 group ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-50 to-green-50 dark:from-blue-900/20 dark:to-green-900/20 border-l-4 border-blue-500'
                      : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
                >
                  <Icon 
                    className={`w-5 h-5 ${
                      isActive ? item.color : 'text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-300'
                    }`} 
                  />
                  {isOpen && (
                    <motion.span
                      className={`font-medium ${
                        isActive 
                          ? 'text-gray-900 dark:text-white' 
                          : 'text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white'
                      }`}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      {item.label}
                    </motion.span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="absolute bottom-4 left-0 right-0 px-3">
        <button
          onClick={toggleDarkMode}
          className={`w-full flex items-center justify-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
            isOpen ? 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700' : 'hover:bg-gray-100 dark:hover:bg-gray-800'
          }`}
        >
          {darkMode ? (
            <Sun className="w-5 h-5 text-yellow-500" />
          ) : (
            <Moon className="w-5 h-5 text-gray-600" />
          )}
          {isOpen && (
            <span className="text-sm text-gray-700 dark:text-gray-300">
              {darkMode ? 'Modo Claro' : 'Modo Oscuro'}
            </span>
          )}
        </button>
      </div>
    </motion.div>
  );
};

export default Sidebar;