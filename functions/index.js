import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getMessaging } from 'firebase-admin/messaging';
import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { defineSecret } from 'firebase-functions/params';
import * as logger from 'firebase-functions/logger';

initializeApp();
const db = getFirestore();

// Secrets configured via: firebase functions:secrets:set <SECRET_NAME>
const EMAIL_API_KEY = defineSecret('EMAIL_API_KEY');
const OWNER_EMAIL = defineSecret('OWNER_EMAIL');
const WHATSAPP_TOKEN = defineSecret('WHATSAPP_TOKEN');
const WHATSAPP_PHONE_ID = defineSecret('WHATSAPP_PHONE_ID');
const OWNER_WHATSAPP = defineSecret('OWNER_WHATSAPP');

function formatBudgetINR(budget) {
  if (typeof budget !== 'number' || Number.isNaN(budget)) {
    return 'Not specified';
  }
  return `₹${budget.toLocaleString('en-IN')}`;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Send email alert via Resend REST API (default).
 * You can swap this body for Brevo (https://api.brevo.com/v3/smtp/email)
 * or Nodemailer SMTP if preferred.
 */
async function sendEmailAlert({ inquiryId, inquiry }) {
  const apiKey = EMAIL_API_KEY.value();
  const ownerEmail = OWNER_EMAIL.value();

  if (!apiKey || !ownerEmail) {
    logger.warn('Email notification skipped: EMAIL_API_KEY or OWNER_EMAIL secret is missing.', {
      inquiryId,
    });
    return;
  }

  const budgetText = formatBudgetINR(inquiry.budget);
  const subject = `New Portfolio Inquiry: ${inquiry.service} (${budgetText}) - ${inquiry.name}`;

  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111;">
      <h2 style="margin-bottom: 12px;">New Portfolio Project Inquiry</h2>
      <p><strong>Service:</strong> ${escapeHtml(inquiry.service)}</p>
      <p><strong>Name:</strong> ${escapeHtml(inquiry.name)}</p>
      <p><strong>Phone:</strong> ${escapeHtml(inquiry.phone)}</p>
      <p><strong>Email:</strong> ${escapeHtml(inquiry.email)}</p>
      <p><strong>Budget:</strong> ${escapeHtml(budgetText)}</p>
      <p><strong>Message:</strong></p>
      <blockquote style="margin: 8px 0; padding: 12px; background: #f4f4f5; border-left: 4px solid #0038FF;">
        ${escapeHtml(inquiry.message).replace(/\n/g, '<br />')}
      </blockquote>
      <p style="font-size: 12px; color: #666;">Inquiry ID: ${escapeHtml(inquiryId)}</p>
    </div>
  `;

  // Option A (Default): Resend API
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      // Replace with your verified Resend sender domain in production
      from: 'Portfolio Leads <onboarding@resend.dev>',
      to: [ownerEmail],
      reply_to: inquiry.email,
      subject,
      html,
    }),
  });

  // Option B: Brevo Transactional Email API
  // const response = await fetch('https://api.brevo.com/v3/smtp/email', {
  //   method: 'POST',
  //   headers: {
  //     'api-key': apiKey,
  //     'Content-Type': 'application/json',
  //   },
  //   body: JSON.stringify({
  //     sender: { name: 'Portfolio Leads', email: ownerEmail },
  //     to: [{ email: ownerEmail }],
  //     replyTo: { email: inquiry.email, name: inquiry.name },
  //     subject,
  //     htmlContent: html,
  //   }),
  // });

  // Option C: Nodemailer (install `nodemailer` inside `/functions`)
  // const transporter = nodemailer.createTransport({ service: 'gmail', auth: { user: ownerEmail, pass: apiKey } });
  // await transporter.sendMail({ from: ownerEmail, to: ownerEmail, replyTo: inquiry.email, subject, html });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Email provider responded with ${response.status}: ${errorBody}`);
  }

  logger.info('Email notification sent successfully.', { inquiryId, to: ownerEmail });
}

/**
 * Send WhatsApp alert via Meta WhatsApp Cloud API (default).
 * Note: For business-initiated notifications outside a 24h customer window,
 * Meta Cloud API requires an approved message template (`type: 'template'`).
 * During testing with a recent sandbox/test conversation, `type: 'text'` also works.
 */
async function sendWhatsAppAlert({ inquiryId, inquiry }) {
  const token = WHATSAPP_TOKEN.value();
  const phoneNumberId = WHATSAPP_PHONE_ID.value();
  const ownerWhatsApp = OWNER_WHATSAPP.value();

  if (!token || !phoneNumberId || !ownerWhatsApp) {
    logger.warn(
      'WhatsApp notification skipped: WHATSAPP_TOKEN, WHATSAPP_PHONE_ID, or OWNER_WHATSAPP secret is missing.',
      { inquiryId }
    );
    return;
  }

  const budgetText = formatBudgetINR(inquiry.budget);
  const messageBody = [
    `*New Portfolio Inquiry*`,
    `Service: ${inquiry.service}`,
    `Name: ${inquiry.name}`,
    `Phone: ${inquiry.phone}`,
    `Email: ${inquiry.email}`,
    `Budget: ${budgetText}`,
    `Message: ${inquiry.message}`,
  ].join('\n');

  const response = await fetch(
    `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: ownerWhatsApp,
        type: 'text',
        text: {
          preview_url: false,
          body: messageBody,
        },
        // For approved WhatsApp templates outside the 24h window, swap `type: 'text'` with:
        // type: 'template',
        // template: {
        //   name: 'new_portfolio_lead',
        //   language: { code: 'en' },
        //   components: [{
        //     type: 'body',
        //     parameters: [
        //       { type: 'text', text: inquiry.service },
        //       { type: 'text', text: inquiry.name },
        //       { type: 'text', text: budgetText },
        //     ],
        //   }],
        // },
      }),
    }
  );

  // Alternative: Custom webhook provider (e.g. Twilio / Make / Zapier / n8n)
  // await fetch(WEBHOOK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ inquiryId, ...inquiry }) });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`WhatsApp API responded with ${response.status}: ${errorBody}`);
  }

  logger.info('WhatsApp notification sent successfully.', { inquiryId, to: ownerWhatsApp });
}

/**
 * Send FCM Web Push notifications to all registered owner devices in `push_tokens`
 * and remove any invalid or expired tokens returned by FCM.
 */
async function sendPushAlert({ inquiryId, inquiry }) {
  const snapshot = await db.collection('push_tokens').get();
  if (snapshot.empty) {
    logger.info('Push notification skipped: no tokens registered in push_tokens.', { inquiryId });
    return;
  }

  const tokenDocs = snapshot.docs
    .map((docSnap) => ({
      id: docSnap.id,
      token: docSnap.data()?.token || docSnap.id,
    }))
    .filter((entry) => typeof entry.token === 'string' && entry.token.length > 0);

  if (tokenDocs.length === 0) {
    logger.info('Push notification skipped: push_tokens contained no valid tokens.', { inquiryId });
    return;
  }

  const budgetText = formatBudgetINR(inquiry.budget);
  const title = `New ${inquiry.service || 'Project'} Inquiry`;
  const body = `${inquiry.name} (${budgetText}) - ${String(inquiry.message || '').slice(0, 90)}`;

  const response = await getMessaging().sendEachForMulticast({
    tokens: tokenDocs.map((entry) => entry.token),
    notification: {
      title,
      body,
    },
    data: {
      inquiryId: String(inquiryId),
      service: String(inquiry.service || ''),
      name: String(inquiry.name || ''),
      budget: budgetText,
      title,
      body,
      url: '/dashboard',
    },
    webpush: {
      fcmOptions: {
        link: '/dashboard',
      },
    },
  });

  const staleDeletions = [];
  response.responses.forEach((res, idx) => {
    if (!res.success) {
      const code = res.error?.code;
      if (
        code === 'messaging/registration-token-not-registered' ||
        code === 'messaging/invalid-registration-token'
      ) {
        const staleDocId = tokenDocs[idx].id;
        staleDeletions.push(db.collection('push_tokens').doc(staleDocId).delete());
      } else {
        logger.warn('FCM send failed for token.', {
          inquiryId,
          code,
          error: res.error?.message,
        });
      }
    }
  });

  if (staleDeletions.length > 0) {
    await Promise.allSettled(staleDeletions);
    logger.info('Removed invalid/expired FCM tokens from push_tokens.', {
      inquiryId,
      removedCount: staleDeletions.length,
    });
  }

  logger.info('Push notification multicast completed.', {
    inquiryId,
    successCount: response.successCount,
    failureCount: response.failureCount,
  });
}

export const notifyOnPortfolioInquiry = onDocumentCreated(
  {
    document: 'portfolio_inquiries/{inquiryId}',
    region: 'asia-south1',
    secrets: [
      EMAIL_API_KEY,
      OWNER_EMAIL,
      WHATSAPP_TOKEN,
      WHATSAPP_PHONE_ID,
      OWNER_WHATSAPP,
    ],
  },
  async (event) => {
    const inquiryId = event.params.inquiryId;
    const inquiry = event.data?.data();

    if (!inquiry) {
      logger.warn('onDocumentCreated triggered with empty snapshot data.', { inquiryId });
      return;
    }

    logger.info('Processing new portfolio inquiry.', {
      inquiryId,
      service: inquiry.service,
      budget: inquiry.budget,
      createdAt: inquiry.createdAt ?? null,
    });

    const [emailResult, whatsappResult, pushResult] = await Promise.allSettled([
      sendEmailAlert({ inquiryId, inquiry }),
      sendWhatsAppAlert({ inquiryId, inquiry }),
      sendPushAlert({ inquiryId, inquiry }),
    ]);

    if (emailResult.status === 'rejected') {
      logger.error('Failed to send email alert for portfolio inquiry.', {
        inquiryId,
        error: emailResult.reason?.message ?? String(emailResult.reason),
      });
    }

    if (whatsappResult.status === 'rejected') {
      logger.error('Failed to send WhatsApp alert for portfolio inquiry.', {
        inquiryId,
        error: whatsappResult.reason?.message ?? String(whatsappResult.reason),
      });
    }

    if (pushResult.status === 'rejected') {
      logger.error('Failed to send push notification alert for portfolio inquiry.', {
        inquiryId,
        error: pushResult.reason?.message ?? String(pushResult.reason),
      });
    }
  }
);
