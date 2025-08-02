import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { motion } from 'framer-motion';
import Sidebar from './components/Sidebar';
import Panel from './pages/Panel';
import RealTime from './pages/RealTime';
import IA from './pages/IA';
import Historial from './pages/Historial';
import Config from './pages/Config';
import './styles/globals.css';

function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className={`${darkMode ? 'dark' : ''} min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300`}>
      <Router>
        <div className="flex h-screen overflow-hidden">
          <Sidebar 
            isOpen={sidebarOpen} 
            toggleSidebar={toggleSidebar}
            darkMode={darkMode}
            toggleDarkMode={toggleDarkMode}
          />
          
          <motion.main 
            className={`flex-1 overflow-y-auto transition-all duration-300 ${
              sidebarOpen ? 'ml-64' : 'ml-16'
            }`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <div className="p-6">
              <Routes>
                <Route path="/" element={<Panel darkMode={darkMode} />} />
                <Route path="/panel" element={<Panel darkMode={darkMode} />} />
                <Route path="/realtime" element={<RealTime darkMode={darkMode} />} />
                <Route path="/ia" element={<IA darkMode={darkMode} />} />
                <Route path="/historial" element={<Historial darkMode={darkMode} />} />
                <Route path="/config" element={<Config darkMode={darkMode} />} />
              </Routes>
            </div>
          </motion.main>
        </div>
      </Router>
    </div>
  );
}

export default App;