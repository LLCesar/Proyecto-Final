import * as express from 'express';
import { 
  createCampaign, 
  updateCampaign, 
  deleteCampaign,
  toggleCampaignStatus,
  createCandidate,
  updateCandidate,
  deleteCandidate,
  getCandidatesByCampaign,
  getGeneralReport,
  getCampaignReport
} from '../controllers/adminController';
import { authenticate, isAdmin } from '../middleware/auth';

const router = express.Router();

// Todas las rutas requieren autenticación y permisos de admin
router.use(authenticate);
router.use(isAdmin);

// Campañas
router.post('/campaigns', createCampaign);
router.put('/campaigns/:id', updateCampaign);
router.delete('/campaigns/:id', deleteCampaign);
router.patch('/campaigns/:id/status', toggleCampaignStatus);

// Candidatos
router.post('/candidates', createCandidate);
router.put('/candidates/:id', updateCandidate);
router.delete('/candidates/:id', deleteCandidate);
router.get('/campaigns/:campaignId/candidates', getCandidatesByCampaign);

// Reportes
router.get('/reports/general', getGeneralReport);
router.get('/reports/campaign/:id', getCampaignReport);

export default router;
