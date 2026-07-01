const express = require('express');
const jwt = require('jsonwebtoken');
const { GoogleAuth } = require('google-auth-library');
const cors = require('cors');
const axios = require('axios');
const crypto = require('crypto');

const app = express();
app.use(cors());
app.use(express.json());

const serviceAccount = require('./service-account.json');

const ISSUER_ID = '3388000000023167475'; // ← your numeric issuer ID
const CLASS_ID = `${ISSUER_ID}.my_event_class_001`;

const auth = new GoogleAuth({
  credentials: serviceAccount,
  scopes: ['https://www.googleapis.com/auth/wallet_object.issuer'],
});

async function getAccessToken() {
  const client = await auth.getClient();
  const tokenResponse = await client.getAccessToken();
  return tokenResponse.token;
}

// Generate a random secret per user
function generateSecret() {
  return crypto.randomBytes(10).toString('hex').toUpperCase();
}

// Pre-generate initial rotating values for Google
// Google needs these to show the QR immediately before
// it starts computing them on its own
function generateInitialValues(userId) {
  const values = [];
  const now = Date.now();

  for (let i = 0; i < 50; i++) {
    const timeWindow = Math.floor((now + i * 30000) / 30000);
    const value = `${userId}_${timeWindow}_${crypto.randomBytes(4).toString('hex')}`;
    values.push(value);
  }

  return values;
}

async function createPassClass(accessToken) {
  const url = `https://walletobjects.googleapis.com/walletobjects/v1/eventTicketClass`;

  const classBody = {
    id: CLASS_ID,
    issuerName: 'My App',
    reviewStatus: 'UNDER_REVIEW',
    eventName: {
      defaultValue: { language: 'en-US', value: 'My Tech Event 2026' },
    },
    logo: {
      sourceUri: {
        uri: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=660&h=660',
      },
      contentDescription: {
        defaultValue: { language: 'en-US', value: 'Event Logo' },
      },
    },
    hexBackgroundColor: '#210B2C',
  };

  try {
    const response = await axios.post(url, classBody, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    console.log('✅ Pass class created:', response.data.id);
  } catch (err) {
    if (err.response?.status === 409) {
      console.log('Pass class already exists, continuing...');
    } else {
      console.error('Class error:', err.response?.data || err.message);
      throw err;
    }
  }
}

async function createPassObject(accessToken, objectId, userId) {
  const url = `https://walletobjects.googleapis.com/walletobjects/v1/eventTicketObject`;

  // Unique QR value every single registration
  const qrValue = `EVT_${userId}_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;

  const objectBody = {
    id: objectId,
    classId: CLASS_ID,
    state: 'ACTIVE',
    barcode: {
      type: 'QR_CODE',
      value: qrValue,
      alternateText: `ID: ${userId}`,
    },
    seatInfo: {
      seat: { defaultValue: { language: 'en-us', value: '1' } },
      row: { defaultValue: { language: 'en-us', value: 'A' } },
      section: { defaultValue: { language: 'en-us', value: '1' } },
      gate: { defaultValue: { language: 'en-us', value: '1' } },
    },
    ticketHolderName: `User ${userId}`,
  };

  try {
    const response = await axios.post(url, objectBody, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    console.log('✅ Pass object created:', response.data.id);
    return { data: response.data, qrValue };
  } catch (err) {
    console.error('Object error:', err.response?.data || err.message);
    throw err;
  }
}

app.post('/register', async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'userId is required' });
    }

    const objectId = `${ISSUER_ID}.user_${userId}_${Date.now()}`;

    const accessToken = await getAccessToken();

    await createPassClass(accessToken);

    // Get qrValue back from object creation
    const { qrValue } = await createPassObject(accessToken, objectId, userId);

    const claims = {
      iss: serviceAccount.client_email,
      aud: 'google',
      typ: 'savetowallet',
      iat: Math.floor(Date.now() / 1000),
      origins: ['http://localhost'],
      payload: {
        eventTicketObjects: [{ id: objectId }],
      },
    };

    const token = jwt.sign(claims, serviceAccount.private_key, {
      algorithm: 'RS256',
    });

    const saveUrl = `https://pay.google.com/gp/v/save/${token}`;

    console.log('✅ Registration successful for:', userId);
    console.log('🎫 QR Value:', qrValue);

    res.json({ saveUrl, qrValue });

  } catch (err) {
    console.error('❌ Register error:', err.response?.data || err.message);
    res.status(500).json({ error: err.message });
  }
});
app.get('/', (req, res) => res.send('Wallet backend is running!'));

app.listen(3000, () => console.log('Server running on http://localhost:3000'));