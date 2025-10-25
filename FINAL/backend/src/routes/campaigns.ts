import * as express from 'express';
import { getAllCampaigns, getCampaignById } from '../controllers/campaignController';
import { authenticate } from '../middleware/auth';

const router = express.Router();

router.get('/', authenticate, getAllCampaigns);
router.get('/:id', authenticate, getCampaignById);

export default router;