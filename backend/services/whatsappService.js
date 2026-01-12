const axios = require('axios');
const fs = require('fs');
const path = require('path');

/**
 * WhatsApp Service - Handles WhatsApp API interactions
 * Supports multiple providers: Twilio, Meta Business API
 */

const WHATSAPP_PROVIDER = process.env.WHATSAPP_PROVIDER || 'twilio'; // 'twilio' or 'meta'
const WHATSAPP_API_KEY = process.env.WHATSAPP_API_KEY;
const WHATSAPP_API_SECRET = process.env.WHATSAPP_API_SECRET;
const WHATSAPP_ACCOUNT_SID = process.env.WHATSAPP_ACCOUNT_SID; // For Twilio
const WHATSAPP_PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID; // For Meta
const WHATSAPP_ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN; // For Meta

/**
 * Download media from WhatsApp message
 * @param {string} mediaId - Media ID from WhatsApp
 * @param {string} mimeType - MIME type of the media
 * @returns {Promise<{buffer: Buffer, filename: string, mimetype: string}>}
 */
async function downloadMedia(mediaId, mimeType) {
  try {
    let mediaUrl, headers = {};

    if (WHATSAPP_PROVIDER === 'twilio') {
      // Twilio WhatsApp API - mediaId is actually the MediaUrl from webhook
      // For Twilio, the mediaId parameter should be the full MediaUrl
      mediaUrl = mediaId;
      
      // Twilio uses Basic Auth with Account SID and Auth Token
      if (!WHATSAPP_ACCOUNT_SID || !WHATSAPP_API_KEY || !WHATSAPP_API_SECRET) {
        throw new Error('Twilio credentials not configured');
      }
      
      const auth = Buffer.from(`${WHATSAPP_ACCOUNT_SID}:${WHATSAPP_API_SECRET}`).toString('base64');
      headers = {
        Authorization: `Basic ${auth}`
      };
      
    } else if (WHATSAPP_PROVIDER === 'meta') {
      // Meta Business API
      if (!WHATSAPP_PHONE_NUMBER_ID || !WHATSAPP_ACCESS_TOKEN) {
        throw new Error('Meta API credentials not configured');
      }
      
      // Get media URL from Meta
      mediaUrl = `https://graph.facebook.com/v18.0/${mediaId}`;
      headers = {
        Authorization: `Bearer ${WHATSAPP_ACCESS_TOKEN}`
      };
      
    } else {
      throw new Error(`Unsupported WhatsApp provider: ${WHATSAPP_PROVIDER}`);
    }

    // Download the media file
    const response = await axios.get(mediaUrl, {
      headers,
      responseType: 'arraybuffer'
    });

    const buffer = Buffer.from(response.data, 'binary');
    
    // Determine file extension
    const ext = getExtensionFromMimeType(mimeType);
    const filename = `whatsapp_${Date.now()}.${ext}`;

    return {
      buffer,
      filename,
      mimetype: mimeType
    };

  } catch (error) {
    console.error('Error downloading WhatsApp media:', error);
    throw new Error(`Failed to download media: ${error.message}`);
  }
}

/**
 * Get file extension from MIME type
 */
function getExtensionFromMimeType(mimeType) {
  const mimeMap = {
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/png': 'png',
    'image/gif': 'gif',
    'application/pdf': 'pdf',
    'image/webp': 'webp'
  };
  return mimeMap[mimeType] || 'bin';
}

/**
 * Parse WhatsApp webhook payload (Twilio format)
 */
function parseTwilioWebhook(body) {
  try {
    const { From, To, NumMedia, MediaUrl0, MediaContentType0, Body, MessageSid } = body;
    
    if (NumMedia === '0' || !MediaUrl0) {
      return null; // No media in this message
    }

    // Extract phone number (remove whatsapp: prefix)
    const fromNumber = From ? From.replace(/whatsapp:/g, '') : null;
    
    return {
      phoneNumber: fromNumber,
      mediaUrl: MediaUrl0,
      mediaId: MessageSid,
      mimeType: MediaContentType0,
      caption: Body || '',
      provider: 'twilio'
    };
  } catch (error) {
    console.error('Error parsing Twilio webhook:', error);
    return null;
  }
}

/**
 * Parse WhatsApp webhook payload (Meta format)
 */
function parseMetaWebhook(body) {
  try {
    const entry = body.entry?.[0];
    const changes = entry?.changes?.[0];
    const value = changes?.value;
    const messages = value?.messages?.[0];
    
    if (!messages || !messages.type || messages.type !== 'image' && messages.type !== 'document') {
      return null; // Not a media message
    }

    const from = messages.from;
    const mediaId = messages.image?.id || messages.document?.id;
    const mimeType = messages.image?.mime_type || messages.document?.mime_type;
    const caption = messages.caption || '';

    return {
      phoneNumber: from,
      mediaId: mediaId,
      mimeType: mimeType,
      caption: caption,
      provider: 'meta'
    };
  } catch (error) {
    console.error('Error parsing Meta webhook:', error);
    return null;
  }
}

/**
 * Parse webhook payload (generic)
 */
function parseWebhook(body) {
  if (WHATSAPP_PROVIDER === 'twilio') {
    return parseTwilioWebhook(body);
  } else if (WHATSAPP_PROVIDER === 'meta') {
    return parseMetaWebhook(body);
  } else {
    // Try to detect format
    if (body.From || body.To) {
      return parseTwilioWebhook(body);
    } else if (body.entry) {
      return parseMetaWebhook(body);
    }
    return null;
  }
}

/**
 * Send WhatsApp message (optional - for confirmations)
 */
async function sendMessage(phoneNumber, message) {
  try {
    // Implementation depends on provider
    // This is a placeholder - implement based on your provider
    console.log(`Sending WhatsApp message to ${phoneNumber}: ${message}`);
    return true;
  } catch (error) {
    console.error('Error sending WhatsApp message:', error);
    return false;
  }
}

module.exports = {
  downloadMedia,
  parseWebhook,
  sendMessage,
  WHATSAPP_PROVIDER
};

