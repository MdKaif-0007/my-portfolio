import crypto from 'node:crypto';

function loadServiceAccount() {
  const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT?.trim();
  if (rawJson) {
    try {
      const parsed = rawJson.startsWith('{')
        ? JSON.parse(rawJson)
        : JSON.parse(Buffer.from(rawJson, 'base64').toString('utf8'));
      if (parsed.project_id && parsed.client_email && parsed.private_key) {
        return {
          projectId: parsed.project_id,
          clientEmail: parsed.client_email,
          privateKey: String(parsed.private_key).replace(/\\n/g, '\n'),
        };
      }
    } catch (err) {
      console.error('Invalid FIREBASE_SERVICE_ACCOUNT JSON:', err.message);
    }
  }

  const projectId = (
    process.env.FIREBASE_PROJECT_ID ||
    process.env.VITE_FIREBASE_PROJECT_ID ||
    ''
  ).trim();
  const clientEmail = (process.env.FIREBASE_CLIENT_EMAIL || '').trim();
  const privateKey = (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n').trim();

  if (projectId && clientEmail && privateKey) {
    return { projectId, clientEmail, privateKey };
  }

  return null;
}

function base64UrlEncode(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(input, 'utf8');
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

async function getGoogleAccessToken({ clientEmail, privateKey }) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claimSet = base64UrlEncode(
    JSON.stringify({
      iss: clientEmail,
      scope: [
        'https://www.googleapis.com/auth/datastore',
        'https://www.googleapis.com/auth/firebase.messaging',
      ].join(' '),
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    })
  );

  const unsignedJwt = `${header}.${claimSet}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(unsignedJwt);
  signer.end();
  const signature = base64UrlEncode(signer.sign(privateKey));
  const assertion = `${unsignedJwt}.${signature}`;

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  });

  const tokenJson = await tokenRes.json();
  if (!tokenRes.ok || !tokenJson.access_token) {
    throw new Error(`OAuth token exchange failed: ${JSON.stringify(tokenJson)}`);
  }
  return tokenJson.access_token;
}

function readFirestoreValue(field) {
  if (!field) return '';
  if ('stringValue' in field) return field.stringValue;
  if ('integerValue' in field) return Number(field.integerValue);
  if ('doubleValue' in field) return Number(field.doubleValue);
  return '';
}

function formatBudgetINR(budget) {
  if (typeof budget !== 'number' || Number.isNaN(budget)) return 'Not specified';
  return `₹${budget.toLocaleString('en-IN')}`;
}

async function fetchInquiryFromFirestore(projectId, accessToken, inquiryId) {
  const safeId = encodeURIComponent(inquiryId);
  const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/portfolio_inquiries/${safeId}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (res.status === 404) return null;
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed reading inquiry ${inquiryId}: ${res.status} ${text}`);
  }

  const doc = await res.json();
  const fields = doc.fields || {};
  return {
    inquiryId,
    service: String(readFirestoreValue(fields.service) || 'Website'),
    name: String(readFirestoreValue(fields.name) || 'Unknown'),
    phone: String(readFirestoreValue(fields.phone) || ''),
    email: String(readFirestoreValue(fields.email) || ''),
    budget: Number(readFirestoreValue(fields.budget) || 0),
    message: String(readFirestoreValue(fields.message) || ''),
  };
}

async function fetchPushTokens(projectId, accessToken) {
  const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/push_tokens?pageSize=200`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed reading push_tokens: ${res.status} ${text}`);
  }

  const data = await res.json();
  const docs = Array.isArray(data.documents) ? data.documents : [];
  const entries = [];
  const seen = new Set();

  for (const doc of docs) {
    const docId = doc.name?.split('/').pop();
    const token = String(doc.fields?.token?.stringValue || docId || '').trim();
    if (!token || seen.has(token)) continue;
    seen.add(token);
    entries.push({ docId, token });
  }
  return entries;
}

async function deletePushTokenDoc(projectId, accessToken, docId) {
  if (!docId) return;
  const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/push_tokens/${encodeURIComponent(docId)}`;
  await fetch(url, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${accessToken}` },
  }).catch(() => {});
}

async function sendFcmPushToDevices(projectId, accessToken, lead) {
  const tokens = await fetchPushTokens(projectId, accessToken);
  if (tokens.length === 0) {
    return { sent: 0, failed: 0, total: 0 };
  }

  const formattedBudget = formatBudgetINR(lead.budget);
  const fcmUrl = `https://fcm.googleapis.com/v1/projects/${projectId}/messages:send`;

  const results = await Promise.allSettled(
    tokens.map(async ({ docId, token }) => {
      const res = await fetch(fcmUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: {
            token,
            data: {
              title: `New ${lead.service} Lead: ${lead.name}`,
              body: `${formattedBudget} • ${lead.phone}`,
              inquiryId: String(lead.inquiryId),
              service: lead.service,
              name: lead.name,
              budget: String(lead.budget ?? ''),
              url: '/dashboard',
            },
            webpush: {
              headers: {
                Urgency: 'high',
              },
            },
          },
        }),
      });

      if (res.ok) return { ok: true };

      const errPayload = await res.json().catch(() => ({}));
      const errCode =
        errPayload?.error?.details?.find((d) => d.errorCode)?.errorCode ||
        errPayload?.error?.status ||
        '';
      const errMsg = String(errPayload?.error?.message || '');

      if (
        errCode === 'UNREGISTERED' ||
        errCode === 'INVALID_ARGUMENT' ||
        errMsg.includes('not a valid FCM registration token')
      ) {
        await deletePushTokenDoc(projectId, accessToken, docId);
      }

      return { ok: false, error: errMsg || errCode || `HTTP ${res.status}` };
    })
  );

  let sent = 0;
  let failed = 0;
  for (const r of results) {
    if (r.status === 'fulfilled' && r.value.ok) sent += 1;
    else failed += 1;
  }

  return { sent, failed, total: tokens.length };
}

async function sendOptionalEmailAlert(lead) {
  const apiKey = process.env.EMAIL_API_KEY?.trim();
  const ownerEmail = process.env.OWNER_EMAIL?.trim();
  const fromEmail = process.env.FROM_EMAIL?.trim() || 'Portfolio Alerts <onboarding@resend.dev>';
  if (!apiKey || !ownerEmail) return { skipped: true };

  const formattedBudget = formatBudgetINR(lead.budget);
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [ownerEmail],
      subject: `New ${lead.service} Inquiry from ${lead.name} (${formattedBudget})`,
      text: [
        `New portfolio inquiry received (${lead.inquiryId})`,
        `Service: ${lead.service}`,
        `Name: ${lead.name}`,
        `Phone: ${lead.phone}`,
        `Email: ${lead.email}`,
        `Budget: ${formattedBudget}`,
        '',
        'Message:',
        lead.message,
      ].join('\n'),
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Resend API error ${res.status}: ${body}`);
  }
  return { skipped: false, ok: true };
}

async function sendOptionalWhatsAppAlert(lead) {
  const token = process.env.WHATSAPP_TOKEN?.trim();
  const phoneId = process.env.WHATSAPP_PHONE_ID?.trim();
  const ownerWhatsApp = process.env.OWNER_WHATSAPP?.trim();
  if (!token || !phoneId || !ownerWhatsApp) return { skipped: true };

  const formattedBudget = formatBudgetINR(lead.budget);
  const textBody = [
    `*New Portfolio Inquiry*`,
    `Service: ${lead.service}`,
    `Name: ${lead.name}`,
    `Phone: ${lead.phone}`,
    `Email: ${lead.email}`,
    `Budget: ${formattedBudget}`,
    `Message: ${lead.message}`,
  ].join('\n');

  const res = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: ownerWhatsApp,
      type: 'text',
      text: { body: textBody },
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`WhatsApp API error ${res.status}: ${body}`);
  }
  return { skipped: false, ok: true };
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const inquiryId = typeof req.body?.inquiryId === 'string' ? req.body.inquiryId.trim() : '';
  if (!inquiryId || !/^[A-Za-z0-9_-]{4,128}$/.test(inquiryId)) {
    return res.status(400).json({ ok: false, error: 'Invalid inquiryId' });
  }

  const serviceAccount = loadServiceAccount();
  if (!serviceAccount) {
    return res.status(200).json({
      ok: false,
      skipped: true,
      reason: 'FIREBASE_SERVICE_ACCOUNT is not configured in environment variables.',
    });
  }

  try {
    const accessToken = await getGoogleAccessToken(serviceAccount);
    const lead = await fetchInquiryFromFirestore(serviceAccount.projectId, accessToken, inquiryId);

    if (!lead) {
      return res.status(404).json({ ok: false, error: 'Inquiry not found' });
    }

    const [pushResult, emailResult, whatsappResult] = await Promise.allSettled([
      sendFcmPushToDevices(serviceAccount.projectId, accessToken, lead),
      sendOptionalEmailAlert(lead),
      sendOptionalWhatsAppAlert(lead),
    ]);

    return res.status(200).json({
      ok: true,
      push: pushResult.status === 'fulfilled' ? pushResult.value : { error: pushResult.reason?.message },
      email: emailResult.status === 'fulfilled' ? emailResult.value : { error: emailResult.reason?.message },
      whatsapp: whatsappResult.status === 'fulfilled' ? whatsappResult.value : { error: whatsappResult.reason?.message },
    });
  } catch (error) {
    console.error('notify-inquiry error:', error);
    return res.status(500).json({ ok: false, error: 'Internal notification error' });
  }
}
