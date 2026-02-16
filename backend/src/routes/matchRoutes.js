import express from 'express';
import { arcjetPublicProtect } from '../middleware/arcjetProtection.js';
import { authenticateAdmin } from '../middleware/auth.js';
import { arcjetAdminProtect } from '../middleware/arcjetProtection.js';
import matchController from '../controllers/matchController.js';

const router = express.Router();

// Public endpoints with permissive Arcjet rate limiting
router.get('/', arcjetPublicProtect, matchController.getAllMatches);
router.get('/live', arcjetPublicProtect, matchController.getLiveMatches);
router.get('/upcoming', arcjetPublicProtect, matchController.getUpcomingMatches);
router.get('/:id', arcjetPublicProtect, matchController.getMatchById);
router.get('/:id/commentary', arcjetPublicProtect, matchController.getMatchWithCommentary);

// Admin endpoints
router.post(
  '/',
  arcjetAdminProtect,
  authenticateAdmin,
  matchController.createMatch
);

export default router;
