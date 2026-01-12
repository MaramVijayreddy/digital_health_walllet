const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const {
  addVital,
  getVitals,
  getVitalTrends,
  deleteVital
} = require('../controllers/vitalController');

router.post('/', authenticateToken, addVital);
router.get('/', authenticateToken, getVitals);
router.get('/trends', authenticateToken, getVitalTrends);
router.delete('/:id', authenticateToken, deleteVital);

module.exports = router;

