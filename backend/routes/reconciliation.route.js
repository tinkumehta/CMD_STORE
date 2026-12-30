import express from 'express';
import { uploadReconciliation, getSummary, clearData } from '../controllers/reconciliation.controller.js';
import { authenticate, isAdmin } from '../middleware/auth.js';
import { reconUpload } from '../middleware/reconUpload.js';
import { ensureTables } from '../models/reconSchema.js';

const router = express.Router();

router.use(async (req, res, next) => {
  try {
    await ensureTables();
    next();
  } catch (err) {
    console.error('RECONCILIATION TABLE SETUP ERROR:', err.sqlMessage || err.message);
    res.status(500).json({ error: `Table setup failed: ${err.sqlMessage || err.message}` });
  }
});

router.post('/upload', authenticate, isAdmin, reconUpload, uploadReconciliation);
router.get('/summary',  getSummary);
router.delete('/data', authenticate, isAdmin, clearData);

export default router;