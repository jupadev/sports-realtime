import express from 'express';
import { arcjetAdminProtect } from '../middleware/arcjetProtection.js';
import { authenticateAdmin } from '../middleware/auth.js';
import broadcastController from '../controllers/broadcastController.js';

const router = express.Router();

// Admin endpoints with strict Arcjet rate limiting + JWT auth
router.post(
  '/update-score',
  arcjetAdminProtect,
  authenticateAdmin,
  broadcastController.updateScore
);

router.post(
  '/add-commentary',
  arcjetAdminProtect,
  authenticateAdmin,
  broadcastController.addCommentary
);

router.patch(
  '/match-status/:matchId',
  arcjetAdminProtect,
  authenticateAdmin,
  broadcastController.updateMatchStatus
);

export default router;
