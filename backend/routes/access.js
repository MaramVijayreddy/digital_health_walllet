const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const {
  shareReport,
  getSharedReportsList,
  revokeAccess
} = require('../controllers/accessController');

router.post('/share', authenticateToken, shareReport);
router.get('/shared-list', authenticateToken, getSharedReportsList);
router.delete('/:id', authenticateToken, revokeAccess);

module.exports = router;

