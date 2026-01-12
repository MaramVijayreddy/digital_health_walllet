const { getDatabase } = require('../database/initDb');
const { downloadMedia, parseWebhook, sendMessage } = require('../services/whatsappService');
const path = require('path');
const fs = require('fs');

/**
 * Handle WhatsApp webhook
 * This endpoint receives messages from WhatsApp
 */
const handleWebhook = async (req, res) => {
  try {
    // Parse the webhook payload
    const messageData = parseWebhook(req.body);
    
    if (!messageData) {
      // Not a media message or invalid format
      return res.status(200).json({ status: 'ok', message: 'Not a media message' });
    }

    const { phoneNumber, mediaId, mimeType, caption } = messageData;

    if (!phoneNumber) {
      return res.status(400).json({ error: 'Phone number not found' });
    }

    // Normalize phone number (remove + and spaces, keep only digits)
    const normalizedPhone = phoneNumber.replace(/[^\d]/g, '');

    // Find user by phone number
    const db = await getDatabase();
    
    db.get('SELECT * FROM users WHERE phone = ? OR phone LIKE ?', 
      [normalizedPhone, `%${normalizedPhone}%`], 
      async (err, user) => {
        if (err) {
          console.error('Database error:', err);
          return res.status(500).json({ error: 'Database error' });
        }

        if (!user) {
          // User not found - send message asking them to register
          await sendMessage(phoneNumber, 
            'Hello! Please register on the Health Wallet platform first. ' +
            'Visit our website to create an account and link your phone number.'
          );
          return res.status(200).json({ 
            status: 'ok', 
            message: 'User not found - notification sent' 
          });
        }

        // Download media from WhatsApp
        let mediaData;
        try {
          mediaData = await downloadMedia(mediaId, mimeType);
        } catch (downloadError) {
          console.error('Error downloading media:', downloadError);
          await sendMessage(phoneNumber, 
            'Sorry, I couldn\'t download your file. Please try again or upload via the web interface.'
          );
          return res.status(500).json({ error: 'Failed to download media' });
        }

        // Save file to disk
        const uploadsDir = path.join(__dirname, '../uploads');
        if (!fs.existsSync(uploadsDir)) {
          fs.mkdirSync(uploadsDir, { recursive: true });
        }

        const filename = mediaData.filename;
        const filePath = path.join(uploadsDir, filename);
        
        fs.writeFileSync(filePath, mediaData.buffer);

        // Parse caption for metadata (format: "Type: Blood Test, Date: 2024-01-15, Notes: Annual checkup")
        const metadata = parseCaption(caption);
        
        // Set default report type and date if not provided
        const reportType = metadata.reportType || 'Other';
        const reportDate = metadata.reportDate || new Date().toISOString().split('T')[0];
        const notes = metadata.notes || 'Uploaded via WhatsApp';

        // Save report to database
        const relativePath = path.join('uploads', filename);
        const originalFilename = caption || filename;

        db.run(
          `INSERT INTO reports (user_id, filename, original_filename, file_path, file_type, report_type, report_date, vitals_data, notes)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            user.id,
            filename,
            originalFilename,
            relativePath,
            mediaData.mimetype,
            reportType,
            reportDate,
            metadata.vitalsData || null,
            notes
          ],
          function (insertErr) {
            if (insertErr) {
              console.error('Error saving report:', insertErr);
              // Delete the file if database insert fails
              if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
              }
              return res.status(500).json({ error: 'Failed to save report' });
            }

            // Send confirmation message
            sendMessage(phoneNumber, 
              `✅ Report uploaded successfully!\n\n` +
              `Type: ${reportType}\n` +
              `Date: ${reportDate}\n` +
              `You can view it in your Health Wallet dashboard.`
            ).catch(err => console.error('Error sending confirmation:', err));

            res.status(200).json({ 
              status: 'ok', 
              message: 'Report uploaded successfully',
              reportId: this.lastID
            });
          }
        );
      }
    );

  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * Parse caption text for metadata
 * Format examples:
 * - "Type: Blood Test, Date: 2024-01-15"
 * - "Blood Test, 2024-01-15"
 * - "Type: X-Ray, Date: 2024-01-15, Notes: Annual checkup"
 */
function parseCaption(caption) {
  const metadata = {};
  
  if (!caption) return metadata;

  // Try to extract Type
  const typeMatch = caption.match(/(?:Type|type)[:\s]+([^,]+)/i);
  if (typeMatch) {
    metadata.reportType = typeMatch[1].trim();
  }

  // Try to extract Date
  const dateMatch = caption.match(/(?:Date|date)[:\s]+(\d{4}-\d{2}-\d{2}|\d{2}\/\d{2}\/\d{4})/i);
  if (dateMatch) {
    let dateStr = dateMatch[1].trim();
    // Convert DD/MM/YYYY to YYYY-MM-DD
    if (dateStr.includes('/')) {
      const parts = dateStr.split('/');
      if (parts.length === 3) {
        dateStr = `${parts[2]}-${parts[1]}-${parts[0]}`;
      }
    }
    metadata.reportDate = dateStr;
  }

  // Try to extract Notes
  const notesMatch = caption.match(/(?:Notes|notes)[:\s]+(.+)/i);
  if (notesMatch) {
    metadata.notes = notesMatch[1].trim();
  }

  // Try to extract Vitals (JSON format)
  const vitalsMatch = caption.match(/\{.*"[\w\s]+":\s*[\d\w\s/"]+.*\}/i);
  if (vitalsMatch) {
    try {
      metadata.vitalsData = vitalsMatch[0];
    } catch (e) {
      // Invalid JSON, ignore
    }
  }

  return metadata;
}

/**
 * Verify webhook (for Meta Business API)
 */
const verifyWebhook = (req, res) => {
  try {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN;

    if (mode === 'subscribe' && token === verifyToken) {
      console.log('Webhook verified');
      res.status(200).send(challenge);
    } else {
      res.status(403).send('Forbidden');
    }
  } catch (error) {
    console.error('Webhook verification error:', error);
    res.status(500).send('Error');
  }
};

/**
 * Link phone number to user account
 */
const linkPhoneNumber = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { phoneNumber } = req.body;

    if (!phoneNumber) {
      return res.status(400).json({ error: 'Phone number is required' });
    }

    // Normalize phone number
    const normalizedPhone = phoneNumber.replace(/[^\d]/g, '');

    const db = await getDatabase();

    // Update user's phone number
    db.run(
      'UPDATE users SET phone = ? WHERE id = ?',
      [normalizedPhone, userId],
      function (err) {
        if (err) {
          console.error('Error updating phone number:', err);
          return res.status(500).json({ error: 'Failed to update phone number' });
        }

        res.json({ 
          message: 'Phone number linked successfully',
          phoneNumber: normalizedPhone
        });
      }
    );
  } catch (error) {
    console.error('Link phone error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = {
  handleWebhook,
  verifyWebhook,
  linkPhoneNumber
};

