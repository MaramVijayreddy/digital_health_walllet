const express = require('express');
const router = express.Router();
const { handleWebhook, verifyWebhook, linkPhoneNumber } = require('../controllers/whatsappController');
const { authenticateToken } = require('../middleware/auth');

// Webhook endpoint - receives messages from WhatsApp
// This should be configured in your WhatsApp provider dashboard
router.post('/webhook', handleWebhook);

// Webhook verification (for Meta Business API)
router.get('/webhook', verifyWebhook);

// Link phone number to user account (protected route)
router.post('/link-phone', authenticateToken, linkPhoneNumber);

module.exports = router;

