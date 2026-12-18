import { neon } from '@neondatabase/serverless';
import crypto from 'crypto';

// id -> display name, duplicated from src/constants.ts (not imported — same
// reason as the rest of this file's duplicated helpers: Vercel's per-function
// bundler doesn't reliably trace modules outside each function's own file).
// Used to turn a line item's variant_id ("m5-215 G") into a readable name
// ("Cranberry Mix") for the order notification. Keep in sync with
// src/constants.ts if a product is added, renamed, or removed.
const PRODUCT_NAMES: Record<string, string> = {
  g6: 'The Ultimate Festive Luxury Hamper',
  g7: 'The Royal Festive Hamper',
  g8: 'The Diwali Sweet & Savoury Hamper',
  g9: 'The Diwali Sweet Celebrations Hamper',
  g10: 'The Royal Mithai Duo',
  g11: 'Diwali Special Dryfruit Ghughra Tin',
  g12: 'The Festive Elegance Hamper',
  g4: 'Trio of Traditions',
  g5: 'The Gourmet Discovery',
  g1: 'The Royal Heritage Box',
  g2: 'Wellness Mukhwas Collection',
  g3: 'Sweet Memories Platter',
  m5: 'Cranberry Mix',
  m2: 'Chatpati Mango',
  m13: 'Digestive Crunch',
  m4: 'Tender Coconut Vanilla Chips',
  m3: 'Black Grape & Til Goli',
  m1: 'Amla Ginger',
  m10: 'Dryfruit and Seeds',
  m12: 'Ginger Chat',
  sf3: 'Kharek Coconut Almond',
  m8: 'Date & Almond',
  m11: 'Amla Ginger Beet',
  m15: 'Winter Wellness Combo',
  m9: 'Tender Coconut Chocolate Chips',
  m14: 'Mukhwas Trial Pack',
  sw1: 'Pista Ghugra / Rava Dryfruit Ghugra',
  sw3: 'Kaju/Badam/Pista Badam Rotla',
  sw4: 'Kaju / Badam / Pista Badam Puri',
  sw5: 'Almond Motichoor Ladoo',
  sw10: 'Magaz',
  sw11: 'Dryfruit Mathdi',
  s1: 'Chakri',
  s3: 'Farsi Puri',
  s4: 'Masala Puri / Kothmir Marcha Puri',
  s6: 'Banana Chips',
  s8: 'Sweet Sakarpara',
  s9: 'Thiki Sev',
  s10: 'Mini Khasta Kachori',
  s2: 'Roasted Chevdo',
  s12: 'Methi Masala Stick',
  s13: 'Peri-Peri Makhana',
  s14: 'Dry Fruit Makhana',
  s15: 'Cheese Herb Sticks',
  hw2: 'Masala Protein Beans Mix',
  hw1: 'Homemade Healthy Granola',
  sm1: 'Dry Fruit Milk Masala',
  sm2: 'Chai Masala',
};

// variant_id is "${productId}-${weight}" (e.g. "m5-215 G") — same convention
// used by scripts/shopflo-catalog-sync.ts and ShopfloCheckoutView.tsx.
const describeVariant = (variantId: string): string => {
  const dashIndex = variantId.indexOf('-');
  if (dashIndex === -1) return variantId;
  const productId = variantId.slice(0, dashIndex);
  const weight = variantId.slice(dashIndex + 1);
  const name = PRODUCT_NAMES[productId];
  return name ? `${name} (${weight})` : variantId;
};

// Single dispatcher for the whole Shopflo Checkout integration (token
// creation + order webhook), matching the same pattern already proven for
// Shiprocket Checkout in this codebase — see api/shiprocket-checkout.ts for
// the full reasoning. Short version: this project sits at Vercel Hobby's
// 12-serverless-function cap, so this stays ONE file, and the clean URLs
// below are vercel.json rewrites (not separate files or a [bracket] route,
// which silently doesn't work on Vercel's generic function convention):
//   POST /api/shopflo-checkout/token          -> Create Checkout Token (called by our own frontend)
//   POST /api/shopflo-checkout/order-webhook  -> Order Webhook (called by Shopflo)
//
// Reference: https://documenter.getpostman.com/view/24352092/2sB3dWsSPH
// ("Steps to Integrate Shopflo on Custom Websites" + "Create Checkout Token V2"),
// and the "Order Webhook" section of the Shopflo Checkout: Custom Platform guide.

async function createToken(req: any, res: any) {
  const API_KEY = process.env.SHOPFLO_API_KEY;
  if (!API_KEY) {
    console.error('[shopflo-checkout/token] SHOPFLO_API_KEY not configured');
    return res.status(500).json({ error: 'Shopflo Checkout not configured' });
  }

  const { sessionId, items, backUrl, successUrl } = req.body || {};
  if (!sessionId) return res.status(400).json({ error: 'sessionId is required' });
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'items are required' });
  }

  // Our cart items already carry the correct per-unit price (resolved at
  // add-to-cart time from weight/variant selection) — no catalog lookup
  // needed here, since a custom-platform Token API call passes full item
  // details inline rather than referencing a pre-synced Shopflo catalog ID.
  const shopfloItems = items.map((item: any) => ({
    id: String(item.id),
    quantity: item.quantity,
    name: item.name,
    product_name: item.name,
    variant_name: String(item.variantName || ''),
    price: item.price,
    sku: String(item.id),
    product_id: String(item.productId),
    image: item.image,
    line_price: { sub_total: (item.price * item.quantity).toFixed(2) },
  }));

  const payload = {
    sf_session_id: sessionId,
    items: shopfloItems,
    // is_flash_redirect (per the integration setup doc's explicit note):
    // without it, Shopflo won't automatically send the browser to our
    // success_url after payment. Nested under layout.metadata since that's
    // the only "metadata" key shown in the doc's ui_config example — TODO:
    // confirm this placement with a real test order once Shopflo whitelists
    // this endpoint, in case it actually belongs one level up.
    ui_config: {
      layout: {
        available_elements: ['HEADER', 'ORDER_SUMMARY', 'COUPON_INPUT', 'COUPON_LIST'],
        metadata: { is_order_summary_open: true, is_flash_redirect: true },
      },
    },
    back_url: backUrl || 'https://amieshomemade.com/shop?cart=open',
    success_url: successUrl || 'https://amieshomemade.com/order-confirmed?checkout_id={checkout_id}&platform_order_id={platform_order_id}',
  };

  try {
    const shopfloRes = await fetch('https://api.shopflo.co/kratos/api/v2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': API_KEY },
      body: JSON.stringify(payload),
    });
    const data = await shopfloRes.json();
    if (!shopfloRes.ok || !data?.success) {
      console.error('[shopflo-checkout/token] Shopflo returned an error:', shopfloRes.status, JSON.stringify(data));
      return res.status(502).json({ error: 'Shopflo Checkout rejected the request', details: data });
    }
    return res.status(200).json({ checkoutUrl: data?.data?.checkout_url, tokenId: data?.data?.token_id });
  } catch (err: any) {
    console.error('[shopflo-checkout/token] Request failed:', err.message);
    return res.status(500).json({ error: 'Failed to reach Shopflo Checkout' });
  }
}

// --- Order webhook helpers (mirrors api/notify-order.ts's pattern exactly) ---

const toHeaderSafe = (s: any) =>
  String(s ?? '')
    .replace(/[–—]/g, '-')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[^\x00-\xFF]/g, '');

const NTFY_TOPIC = 'amies-homemade-9157537842';

const escapeHtml = (s: any) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));

// How the customer is paying. Shopflo's payload is Shopify-style, so we look at
// financial_status plus every gateway-ish field we know of. Confirmed from the
// Shopflo dashboard that COD orders show "Payment pending"; the exact payload
// field that says COD was not verified, so anything we cannot classify is
// reported as UNKNOWN (never assumed paid).
type PaymentKind = 'COD' | 'PAID' | 'PENDING' | 'UNKNOWN';
function detectPayment(order: any): PaymentKind {
  const gateways = [
    order.gateway, order.payment_gateway, order.payment_method, order.payment_mode, order.payment_type,
    ...(Array.isArray(order.payment_gateway_names) ? order.payment_gateway_names : []),
    ...(Array.isArray(order.transactions) ? order.transactions.map((t: any) => t?.gateway) : []),
  ].filter(Boolean).join(' ').toLowerCase();
  if (/\bcod\b|cash|on[\s_-]?delivery/.test(gateways)) return 'COD';
  const fin = String(order.financial_status || order.payment_status || '').toLowerCase();
  if (fin === 'paid') return 'PAID';
  if (fin === 'pending') return 'PENDING';
  return 'UNKNOWN';
}

function buildOrderEmailHtml(params: { orderId: string; name: string; itemsSummary: string; address: string; city: string; grandTotal: number; payment: PaymentKind }): string {
  const itemRows = params.itemsSummary.split('\n').filter(Boolean).map(line =>
    `<tr><td style="padding:6px 0;color:#4A3728;font-size:14px;">${escapeHtml(line)}</td></tr>`
  ).join('');
  const delivery = params.city.toLowerCase().includes('ahmedabad') ? '1 working day' : '3-5 working days';
  return `
<div style="font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;max-width:600px;margin:0 auto;background:#FFF8EE;">
  <div style="background:#F04E4E;padding:32px 24px;text-align:center;">
    <h1 style="color:#fff;font-size:24px;margin:0;">Order Confirmed!</h1>
    <p style="color:#fff;opacity:0.85;font-size:13px;margin:8px 0 0;">Order ID: ${escapeHtml(params.orderId)}</p>
  </div>
  <div style="padding:24px;">
    <p style="color:#4A3728;font-size:14px;">Hi ${escapeHtml(params.name)},</p>
    <p style="color:#4A3728;font-size:14px;">Thank you for your order! Here's a summary of what you ordered:</p>
    <table width="100%" style="border-top:1px solid #4A372820;border-bottom:1px solid #4A372820;margin:16px 0;">${itemRows}</table>
    <table width="100%" style="font-size:14px;color:#4A3728;">
      <tr><td style="font-weight:bold;padding-top:8px;">${params.payment === 'PAID' ? 'Grand Total Paid' : params.payment === 'COD' ? 'Grand Total (Pay on Delivery)' : 'Order Total'}</td><td align="right" style="font-weight:bold;padding-top:8px;color:#F04E4E;">Rs.${params.grandTotal}</td></tr>
    </table>
    <p style="color:#4A3728;font-size:13px;margin-top:20px;"><strong>Delivering to:</strong><br/>${escapeHtml(params.address)}, ${escapeHtml(params.city)}</p>
    <p style="color:#4A3728;font-size:13px;">Estimated delivery: ${delivery}</p>
    <p style="color:#4A3728;font-size:13px;margin-top:20px;">Questions? Message us on WhatsApp: <a href="https://wa.me/919054038876" style="color:#F04E4E;">+91 90540 38876</a></p>
  </div>
</div>`.trim();
}

async function sendOrderConfirmationEmail(params: { to: string; orderId: string; name: string; itemsSummary: string; address: string; city: string; grandTotal: number; payment: PaymentKind }) {
  const RESEND_KEY = process.env.RESEND_API_KEY;
  if (!RESEND_KEY) return;
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${RESEND_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: "Amie's Homemade <hello@amieshomemade.com>",
        to: params.to,
        subject: `Order Confirmed - ${params.orderId} | Amie's Homemade`,
        html: buildOrderEmailHtml(params),
      }),
    });
    if (!res.ok) console.error(`[shopflo-checkout/order-webhook] Resend failed: ${res.status} ${await res.text().catch(() => '')}`);
  } catch (err: any) {
    console.error('[shopflo-checkout/order-webhook] Resend error:', err.message);
  }
}

const sha256Hex = (s: string) => crypto.createHash('sha256').update(s, 'utf8').digest('hex');
const normEmail = (v: string) => v.trim().toLowerCase();
const normPhone = (v: string) => {
  let digits = v.replace(/\D/g, '');
  if (digits.length === 10) digits = '91' + digits;
  else if (digits.length === 11 && digits.startsWith('0')) digits = '91' + digits.slice(1);
  return digits;
};
const normLocation = (v: string) => v.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
const hashField = (value: string | undefined, normalize: (v: string) => string): string | undefined => {
  if (!value) return undefined;
  const normalized = normalize(String(value));
  return normalized ? sha256Hex(normalized) : undefined;
};

// Same exact set as api/notify-order.ts / api/razorpay-webhook.ts / src/metaTracking.ts.
const INTERNAL_TEST_PHONES = new Set(['9054038876', '9909942126', '7842010929']);
const isInternalTestPhone = (phone?: string): boolean =>
  !!phone && INTERNAL_TEST_PHONES.has(String(phone).replace(/\D/g, '').slice(-10));

async function sendMetaPurchaseBackstop(params: { eventId: string; value: number; name: string; phone: string; email: string; city: string; state?: string; zip?: string }): Promise<void> {
  const PIXEL_ID = process.env.META_PIXEL_ID;
  const ACCESS_TOKEN = process.env.META_CAPI_ACCESS_TOKEN;
  if (!PIXEL_ID || !ACCESS_TOKEN) return;

  const [firstName, ...lastNameParts] = params.name.trim().split(/\s+/);
  const userData: Record<string, string[]> = {};
  const em = hashField(params.email, normEmail); if (em) userData.em = [em];
  const ph = hashField(params.phone, normPhone); if (ph) userData.ph = [ph];
  const fn = hashField(firstName, normLocation); if (fn) userData.fn = [fn];
  const ln = hashField(lastNameParts.join(' '), normLocation); if (ln) userData.ln = [ln];
  const ct = hashField(params.city, normLocation); if (ct) userData.ct = [ct];
  const st = hashField(params.state, normLocation); if (st) userData.st = [st];
  const zp = hashField(params.zip, normLocation); if (zp) userData.zp = [zp];
  const country = hashField('in', normLocation); if (country) userData.country = [country];
  // Hashed phone doubles as external_id (same as the Razorpay backstop) — raises Meta's
  // Event Match Quality now that Shopflo orders have no browser-side Purchase.
  const externalId = hashField(params.phone, normPhone); if (externalId) userData.external_id = [externalId];

  const testEventCode = process.env.META_TEST_EVENT_CODE;
  const payload = {
    data: [{
      event_name: 'Purchase',
      event_time: Math.floor(Date.now() / 1000),
      event_id: params.eventId,
      event_source_url: 'https://amieshomemade.com/checkout',
      action_source: 'website',
      user_data: userData,
      custom_data: { value: params.value, currency: 'INR' },
    }],
    ...(testEventCode ? { test_event_code: testEventCode } : {}),
  };

  try {
    const res = await fetch(`https://graph.facebook.com/v21.0/${PIXEL_ID}/events?access_token=${ACCESS_TOKEN}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) console.error(`[shopflo-checkout/order-webhook] Meta CAPI failed: ${res.status} ${await res.text().catch(() => '')}`);
  } catch (err: any) {
    console.error('[shopflo-checkout/order-webhook] Meta CAPI error:', err.message);
  }
}

async function orderWebhook(req: any, res: any) {
  // Field names confirmed against two real live orders (2026-10-05) — the
  // payload is Shopify-style, nested one level under `order`, not flat as
  // Shopflo's generic sample doc implied. Keeping the log line since it's
  // cheap insurance if Shopflo ever changes their payload shape again.
  console.log('[shopflo-checkout/order-webhook] raw payload:', JSON.stringify(req.body));

  const body = req.body || {};
  const order = body.order || body;
  const shippingAddr = order.shipping_address || order.billing_address || {};
  const shopfloOrderId = String(order.id || order.name || '');
  const orderId = `AM-SF${Date.now().toString().slice(-8)}`;
  const phone = order.phone || shippingAddr.phone || order.customer?.phone || '';
  const email = order.email || order.customer?.email || '';
  const name = shippingAddr.name || order.billing_address?.name || order.customer?.name || 'Customer';
  const address = [shippingAddr.address1, shippingAddr.address2].filter(Boolean).join(', ');
  const city = shippingAddr.city || '';
  const state = shippingAddr.province || shippingAddr.state || shippingAddr.province_code || '';
  const pincode = shippingAddr.zip || shippingAddr.pincode || '';
  const grandTotal = Number(order.total_price || order.subtotal_price || 0);
  const lineItems = order.line_items || [];
  const payment = detectPayment(order);
  console.log(`[shopflo-checkout/order-webhook] payment=${payment} financial_status=${order.financial_status} gateway=${order.gateway} gateways=${JSON.stringify(order.payment_gateway_names)} method=${order.payment_method}`);

  if (!address || !city) {
    console.error('[shopflo-checkout/order-webhook] Missing shipping address fields in payload — check field names against a real webhook and adjust this handler.');
  }

  const itemsSummary = lineItems.map((item: any) =>
    `${item.quantity}x ${item.variant_id ? describeVariant(item.variant_id) : (item.name || 'item')}`
  ).join('\n');

  const successUrl = `https://amieshomemade.com/order-confirmed`;

  try {
    const dbUrl = process.env.DATABASE_URL;
    if (!dbUrl) {
      console.error('[shopflo-checkout/order-webhook] DATABASE_URL not set');
      // Still must return the required shape even when we can't log the order.
      return res.status(200).json({ success_url: successUrl, platform_order_id: orderId });
    }

    const sql = neon(dbUrl);
    const inserted = await sql`
      INSERT INTO orders (
        order_id, name, phone, email, city, address, items_summary,
        total_weight, subtotal, coupon_discount, shipping_fee, grand_total, payment_id, payment_method
      ) VALUES (
        ${orderId}, ${name}, ${phone}, ${email}, ${city}, ${address}, ${itemsSummary},
        0, ${grandTotal}, 0, 0, ${grandTotal}, ${shopfloOrderId || orderId}, 'SHOPFLO'
      )
      ON CONFLICT (payment_id) DO NOTHING
      RETURNING id
    `;

    if (inserted.length === 0) {
      console.log(`[shopflo-checkout/order-webhook] order ${shopfloOrderId} already logged`);
      return res.status(200).json({ success_url: successUrl, platform_order_id: orderId });
    }

    // grandTotal <= 0 is never a real order (e.g. Shopflo's own webhook
    // connectivity tests, which arrive with no phone/email either — an
    // empty phone can't be matched against INTERNAL_TEST_PHONES at all).
    if (!isInternalTestPhone(phone) && grandTotal > 0) {
      await sendMetaPurchaseBackstop({ eventId: `shopflo-${shopfloOrderId || orderId}`, value: grandTotal, name, phone, email, city, state, zip: pincode });
    }

    try {
      const message = [
        `NEW ORDER (Shopflo Checkout): ${orderId}`,
        `---------------------------`,
        `Customer: ${name}`,
        `Phone: ${phone}`,
        `City: ${city}`,
        `Address: ${address}`,
        `Pincode: ${pincode || 'N/A'}`,
        `Email: ${email || 'N/A'}`,
        ``,
        `ITEMS:`,
        itemsSummary,
        ``,
        `GRAND TOTAL: Rs.${grandTotal}`,
        payment === 'COD' ? `PAYMENT: CASH ON DELIVERY - COLLECT Rs.${grandTotal}`
          : payment === 'PAID' ? `PAYMENT: PAID ONLINE`
          : payment === 'PENDING' ? `PAYMENT: PENDING (likely COD) - check Shopflo`
          : `PAYMENT: UNKNOWN - check Shopflo`,
        `---------------------------`,
      ].join('\n');
      const ntfyRes = await fetch(`https://ntfy.sh/${NTFY_TOPIC}`, {
        method: 'POST',
        body: message,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Title': toHeaderSafe(`${payment === 'PAID' ? 'PAID' : payment === 'UNKNOWN' ? 'CHECK' : 'COD'} Order: ${name} (Rs. ${grandTotal})`),
          'Priority': 'high',
          'Tags': 'shopping_cart,package,star',
        },
      });
      if (!ntfyRes.ok) console.error(`[shopflo-checkout/order-webhook] ntfy failed: ${ntfyRes.status}`);
    } catch (err: any) {
      console.error('[shopflo-checkout/order-webhook] ntfy error:', err.message);
    }

    const FAST2SMS_KEY = process.env.FAST2SMS_API_KEY;
    if (FAST2SMS_KEY && phone) {
      try {
        const mobile = String(phone).replace(/[\s\-\(\)]/g, '').replace(/^\+?91/, '').slice(-10);
        const smsText = `Amie's Homemade: Order ${orderId} confirmed! Amount: Rs.${grandTotal}${payment === 'COD' || payment === 'PENDING' ? ' (pay on delivery)' : ''}. Questions? WhatsApp +91 90540 38876`;
        const smsRes = await fetch('https://www.fast2sms.com/dev/bulkV2', {
          method: 'POST',
          headers: { 'authorization': FAST2SMS_KEY, 'Content-Type': 'application/json' },
          body: JSON.stringify({ route: 'q', message: smsText, language: 'english', flash: 0, numbers: mobile }),
        });
        const smsResult = await smsRes.json() as any;
        if (smsResult.return !== true) console.error('[shopflo-checkout/order-webhook] SMS failed:', JSON.stringify(smsResult));
      } catch (err: any) {
        console.error('[shopflo-checkout/order-webhook] SMS error:', err.message);
      }
    }

    if (email) {
      await sendOrderConfirmationEmail({ to: email, orderId, name, itemsSummary, address, city, grandTotal, payment });
    }

    // They bought: drop any pending abandoned-cart reminder for them.
    try {
      const phone10 = String(phone).replace(/\D/g, '').slice(-10);
      await sql`
        DELETE FROM abandoned_carts
        WHERE (${email} <> '' AND lower(email) = lower(${email}))
           OR (${phone10} <> '' AND right(regexp_replace(phone, '[^0-9]', '', 'g'), 10) = ${phone10})
      `;
    } catch (err: any) {
      console.error('[shopflo-checkout/order-webhook] abandoned-cart cleanup failed:', err.message);
    }

    return res.status(200).json({ success_url: successUrl, platform_order_id: orderId });
  } catch (err: any) {
    console.error('[shopflo-checkout/order-webhook] Failed:', err.message);
    // Still return the required 200 shape — Shopflo needs success_url +
    // platform_order_id to finalize the order regardless of our own logging.
    return res.status(200).json({ success_url: successUrl, platform_order_id: orderId });
  }
}

// --- Abandoned checkout webhook (called by Shopflo) ---
//
// Since the live checkout moved to Shopflo, shoppers type their phone/email
// inside Shopflo's own window, so the site's old save-abandoned-cart path
// (CheckoutView.tsx) never runs and the daily reminder cron had nothing to
// send. Shopflo can POST every abandoned checkout here instead
// (Shopflo dashboard: Settings > Integrations > Abandoned Webhook).
//
// We keep ONLY checkouts where the shopper ticked Shopflo's marketing
// consent (customer.marketing_consent === true): those rows go into the same
// abandoned_carts table, and the existing cron
// (api/cron/send-abandoned-cart-reminders.ts) sends the reminder.
//
// Shopflo documents no signature for this webhook, so the URL configured in
// Shopflo must carry ?key=<SHOPFLO_ABANDONED_WEBHOOK_SECRET>. Without the env
// var set, every call is rejected, so nobody can plant carts that would make
// the cron email arbitrary addresses.
async function abandonedWebhook(req: any, res: any) {
  const secret = process.env.SHOPFLO_ABANDONED_WEBHOOK_SECRET;
  const given = String(req.query.key || req.headers['x-webhook-key'] || '');
  const ok = !!secret && given.length === secret.length &&
    crypto.timingSafeEqual(Buffer.from(given), Buffer.from(secret));
  if (!ok) return res.status(401).json({ error: 'Unauthorized' });

  const body = req.body || {};
  const c = body.checkout || body.data || body;
  const customer = c.customer || {};
  const checkoutId = String(c.checkout_id || c.id || c.cart_token || '');
  const email = String(c.email || customer.email || '').trim();
  const phone = String(c.phone || customer.phone || c.shipping_address?.phone || '').trim();
  const consent = customer.marketing_consent === true || c.marketing_consent === true;

  if (!checkoutId || (!email && !phone)) return res.status(200).json({ ok: true, skipped: 'no contact' });
  if (!consent) return res.status(200).json({ ok: true, skipped: 'no marketing consent' });

  const lineItems: any[] = Array.isArray(c.line_items) ? c.line_items : [];
  const itemsSummary = lineItems.map((item: any) =>
    `${item.quantity || 1}x ${item.variant_id ? describeVariant(String(item.variant_id)) : (item.title || item.name || 'item')}`
  ).join('\n');
  if (!itemsSummary) return res.status(200).json({ ok: true, skipped: 'empty cart' });

  const name = [customer.first_name, customer.last_name].filter(Boolean).join(' ') ||
    c.shipping_address?.name || '';
  const grandTotal = Math.round(Number(c.total_price || c.subtotal_price || 0));
  const rawUrl = String(c.abandoned_checkout_url || '');
  // Only keep a link that really points at Shopflo, so a bad payload can't
  // put some other site's link into our reminder email.
  let checkoutUrl = '';
  try {
    const u = new URL(rawUrl);
    if (u.protocol === 'https:' && /(^|\.)shopflo\.(co|com)$/.test(u.hostname)) checkoutUrl = u.toString();
  } catch { /* no usable link: email falls back to the site's checkout page */ }

  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) return res.status(200).json({ ok: true, warning: 'no db configured' });

  try {
    const sql = neon(dbUrl);
    await sql`ALTER TABLE abandoned_carts ADD COLUMN IF NOT EXISTS checkout_url TEXT`;
    await sql`
      INSERT INTO abandoned_carts (session_id, email, name, phone, city, items_summary, grand_total, whatsapp_opt_in, checkout_url, updated_at)
      VALUES (${'sf_' + checkoutId}, ${email}, ${name}, ${phone}, ${c.shipping_address?.city || ''}, ${itemsSummary}, ${grandTotal}, ${consent}, ${checkoutUrl || null}, now())
      ON CONFLICT (session_id) DO UPDATE SET
        email = excluded.email,
        name = excluded.name,
        phone = excluded.phone,
        city = excluded.city,
        items_summary = excluded.items_summary,
        grand_total = excluded.grand_total,
        whatsapp_opt_in = excluded.whatsapp_opt_in,
        checkout_url = excluded.checkout_url,
        updated_at = now()
    `;
    return res.status(200).json({ ok: true });
  } catch (err: any) {
    console.error('[shopflo-checkout/abandoned-webhook] Failed:', err.message);
    return res.status(200).json({ ok: false });
  }
}

export default async function handler(req: any, res: any) {
  const endpoint = String(req.query.endpoint || '');

  if (req.method === 'POST') {
    if (endpoint === 'token') return createToken(req, res);
    if (endpoint === 'order-webhook') return orderWebhook(req, res);
    if (endpoint === 'abandoned-webhook') return abandonedWebhook(req, res);
    return res.status(404).json({ error: 'Unknown endpoint' });
  }
  return res.status(405).json({ error: 'Method not allowed' });
}
