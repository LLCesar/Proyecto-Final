import  express from 'express';
import  cors from 'cors';
import  dotenv from 'dotenv';
import { connectDB } from './src/config/database';
import { errorHandler } from './src/middleware/errorHandler';

// Importar rutas
import authRoutes from './src/routes/auth';
import campaignRoutes from './src/routes/campaigns';
import voteRoutes from './src/routes/votes';
import adminRoutes from './src/routes/admin';

// Configurar variables de entorno
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Conectar a la base de datos
connectDB();

// Rutas
app.get('/', (req: express.Request, res: express.Response) => {
  res.json({
    success: true,
    message: 'API Sistema de Votación - Colegio de Ingenieros',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      campaigns: '/api/campaigns',
      votes: '/api/votes',
      admin: '/api/admin'
    }
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/votes', voteRoutes);
app.use('/api/admin', adminRoutes);

// Middleware de manejo de errores
app.use(errorHandler);

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
  console.log(`📍 URL: http://localhost:${PORT}`);
  console.log(`🌍 Entorno: ${process.env.NODE_ENV || 'development'}`);
});

export default app;