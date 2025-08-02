import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para manejo de errores
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

// Servicios para Temperatura
export const temperaturaService = {
  obtenerTodos: () => api.get('/temperatura'),
  obtenerPorFecha: (fecha: string) => api.get(`/temperatura/fecha?fecha=${fecha}`),
  obtenerPromedioDia: () => api.get('/temperatura/promedio-dia'),
  obtenerMedia: () => api.get('/temperatura/media'),
  obtenerMediana: () => api.get('/temperatura/mediana'),
};

// Servicios para Humedad del Aire
export const humedadService = {
  obtenerTodos: () => api.get('/humedad'),
  obtenerPorFecha: (fecha: string) => api.get(`/humedad/fecha?fecha=${fecha}`),
  obtenerPromedioDia: () => api.get('/humedad/promedio-dia'),
  obtenerMedia: () => api.get('/humedad/media'),
  obtenerMediana: () => api.get('/humedad/mediana'),
};

// Servicios para Humedad del Suelo
export const humedadSueloService = {
  obtenerTodos: () => api.get('/humedadSuelo'),
  obtenerGrafico: () => api.get('/humedadSuelo/gráfico'),
  obtenerMedia: () => api.get('/humedadSuelo/media'),
  obtenerMediana: () => api.get('/humedadSuelo/mediana'),
};

// Tipos de datos
export interface SensorData {
  id: number;
  dispositivo: number;
  valor: number;
  fecha: string;
}

export interface EstadisticasData {
  media?: number;
  mediana?: number;
  promedio?: number;
}

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

export default api;