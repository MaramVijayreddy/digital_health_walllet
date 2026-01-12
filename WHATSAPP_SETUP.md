# WhatsApp Upload Setup Guide

This guide explains how to set up WhatsApp upload functionality for the Digital Health Wallet.

## Overview

The WhatsApp upload feature allows users to send medical reports directly via WhatsApp. The system will:
1. Receive messages via webhook
2. Download media files from WhatsApp
3. Match phone numbers to user accounts
4. Save reports to the database
5. Send confirmation messages back to users

## Supported Providers

The system supports two WhatsApp API providers:

### 1. Twilio (Recommended for testing)
- Easier setup
- Sandbox available for testing
- Good documentation

### 2. Meta Business API (Official WhatsApp Business API)
- Production-ready
- Requires business verification
- More features available

## Setup Instructions

### Step 1: Configure Environment Variables

Add the following to your `backend/.env` file:

#### For Twilio:
```env
WHATSAPP_PROVIDER=twilio
WHATSAPP_API_KEY=your-twilio-api-key
WHATSAPP_API_SECRET=your-twilio-api-secret
WHATSAPP_ACCOUNT_SID=your-twilio-account-sid
```

#### For Meta Business API:
```env
WHATSAPP_PROVIDER=meta
WHATSAPP_PHONE_NUMBER_ID=your-phone-number-id
WHATSAPP_ACCESS_TOKEN=your-access-token
WHATSAPP_VERIFY_TOKEN=your-verify-token
```

### Step 2: Get Your WhatsApp API Credentials

#### Option A: Twilio Setup

1. **Sign up for Twilio**: Go to https://www.twilio.com/try-twilio
2. **Get a Twilio Account SID and Auth Token**:
   - Go to Console Dashboard
   - Copy Account SID and Auth Token
3. **Enable WhatsApp Sandbox**:
   - Go to Messaging → Try it out → Send a WhatsApp message
   - Follow instructions to join the sandbox
   - You'll get a Twilio WhatsApp number
4. **Configure Webhook URL**:
   - In Twilio Console → Messaging → Settings → WhatsApp Sandbox Settings
   - Set Webhook URL: `https://your-domain.com/api/whatsapp/webhook`
   - Method: POST

#### Option B: Meta Business API Setup

1. **Create Meta App**: Go to https://developers.facebook.com/
2. **Add WhatsApp Product**: In your app, add WhatsApp product
3. **Get Phone Number ID and Access Token**:
   - Go to WhatsApp → API Setup
   - Copy Phone Number ID and Access Token
4. **Configure Webhook**:
   - Set Webhook URL: `https://your-domain.com/api/whatsapp/webhook`
   - Set Verify Token (create a random string)
   - Subscribe to messages events

### Step 3: Update Backend .env File

Copy credentials to `backend/.env`:

```env
# Add your WhatsApp credentials here
WHATSAPP_PROVIDER=twilio  # or 'meta'
WHATSAPP_API_KEY=ACxxxxxxxxxxxxx
WHATSAPP_API_SECRET=your-secret
WHATSAPP_ACCOUNT_SID=ACxxxxxxxxxxxxx
```

### Step 4: Install Dependencies

```bash
cd backend
npm install
```

### Step 5: Expose Your Server (for Webhook)

WhatsApp webhooks need to reach your server. Options:

1. **For Development**: Use ngrok or similar tunneling service
   ```bash
   ngrok http 5000
   # Use the ngrok URL in webhook configuration
   ```

2. **For Production**: Deploy to a server with a public domain

### Step 6: Link Phone Number to User Account

Users need to link their phone number to their account:

1. **Via API** (after login):
   ```bash
   POST /api/whatsapp/link-phone
   Authorization: Bearer <token>
   {
     "phoneNumber": "+1234567890"
   }
   ```

2. **Or update during registration**: The phone number field in registration can be used

### Step 7: Test the Integration

1. **Send a test message**:
   - Send an image or PDF via WhatsApp to your Twilio/Meta number
   - Include metadata in caption (optional):
     ```
     Type: Blood Test, Date: 2024-01-15, Notes: Annual checkup
     ```

2. **Check the server logs** for processing messages

3. **Verify in database** that the report was saved

## Message Format

Users can send medical reports with optional metadata in the caption:

**Format 1: Structured**
```
Type: Blood Test
Date: 2024-01-15
Notes: Annual checkup
```

**Format 2: Simple**
```
Blood Test, 2024-01-15
```

**Format 3: With Vitals**
```
Type: Blood Test
Date: 2024-01-15
Vitals: {"BP": "120/80", "Sugar": "90"}
```

## Supported File Types

- PDF documents
- Images (JPG, PNG, GIF, WebP)
- Maximum file size: Depends on WhatsApp limits (usually 16MB)

## How It Works

1. **User sends media** via WhatsApp to your configured number
2. **WhatsApp sends webhook** to `/api/whatsapp/webhook`
3. **System parses webhook** to extract phone number and media ID
4. **System finds user** by phone number in database
5. **System downloads media** from WhatsApp API
6. **System saves file** to uploads directory
7. **System saves metadata** to database
8. **System sends confirmation** message back to user

## Troubleshooting

### Webhook not receiving messages
- Check webhook URL is publicly accessible
- Verify webhook URL in WhatsApp provider dashboard
- Check server logs for errors
- Test with ngrok for local development

### Media download failing
- Verify API credentials are correct
- Check API key permissions
- Verify media ID is valid
- Check network connectivity

### User not found
- User must link phone number to account first
- Phone number must match format (normalized)
- Check database for user's phone number

### Reports not saving
- Check database permissions
- Verify uploads directory exists and is writable
- Check server logs for database errors
- Verify file type is supported

## Security Considerations

1. **Webhook Verification**: Implement webhook signature verification for production
2. **Rate Limiting**: Add rate limiting to webhook endpoint
3. **Phone Number Validation**: Validate and normalize phone numbers
4. **File Validation**: Validate file types and sizes
5. **User Authentication**: Ensure phone numbers are linked to authenticated users

## Next Steps

1. Add webhook signature verification
2. Implement rate limiting
3. Add support for voice messages (transcription)
4. Add support for multiple files in one message
5. Add support for interactive buttons (report type selection)

