import * as express from 'express';
import { castVote, getUserVotes } from '../controllers/voteController';
import { authenticate } from '../middleware/auth';

const router = express.Router();

router.post('/', authenticate, castVote);
router.get('/my-votes', authenticate, getUserVotes);

export default router;