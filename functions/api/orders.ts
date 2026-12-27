// Cloudflare Pages Function: Encrypted-at-rest order storage using Cloudflare KV (free tier)
// Zero third-party services, zero plaintext emails, €0/month.
// Setup in Cloudflare Pages -> Settings -> Bindings:
//   Add KV Namespace binding named: ORDERS_KV
// View orders securely inside your 2FA-protected Cloudflare Dashboard -> Workers & Pages -> KV -> ORDERS_KV.
// Optional secret (Environment Variables -> Encrypt): ORDER_ALERT_WEBHOOK (receives Order ID + total only, no PII).

interface KVNamespaceLike {
  put: (key: string, value: string, options?: { expirationTtl?: number }) => Promise<void>;
}

interface OrderInput {
  productId?: string;
  productTitle?: string;
  quantity?: number;
  unitPrice?: number;
  subtotal?: number;
  shippingCost?: number;
  shippingLabel?: string;
  total?: number;
  provider?: string;
  subject?: string;
  message?: string;
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  country?: string;
}

export const onRequestPost = async (context: {
  request: Request;
  env: { ORDERS_KV?: KVNamespaceLike; ORDER_ALERT_WEBHOOK?: string };
}): Promise<Response> => {
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    });

  let order: OrderInput;
  try {
    order = await context.request.json();
  } catch {
    return json({ error: 'Invalid JSON' }, 400);
  }

  if (!order.productTitle || !order.name || !order.email || !order.address || !order.city || !order.postalCode) {
    return json({ error: 'Missing required delivery fields' }, 400);
  }

  const orderId = `ORD-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const record = {
    orderId,
    createdAt: new Date().toISOString(),
    productId: order.productId || '',
    productTitle: order.productTitle,
    quantity: Math.max(1, Math.min(20, Number(order.quantity) || 1)),
    unitPrice: Number(order.unitPrice || 0),
    subtotal: Number(order.subtotal || 0),
    shippingCost: Number(order.shippingCost || 0),
    shippingLabel: order.shippingLabel || '',
    total: Number(order.total || 0),
    provider: (order.provider || '').toUpperCase(),
    subject: (order.subject || '').slice(0, 200),
    message: (order.message || '').slice(0, 2000),
    customer: {
      name: order.name.trim(),
      email: order.email.trim(),
      phone: (order.phone || '').trim(),
      address: order.address.trim(),
      city: order.city.trim(),
      postalCode: order.postalCode.trim(),
      country: (order.country || 'PT').toUpperCase(),
    },
  };

  if (!context.env.ORDERS_KV) {
    return json(
      {
        saved: false,
        orderId,
        error: 'Bind a free KV namespace named ORDERS_KV in Cloudflare Pages → Settings → Bindings to store orders securely in Cloudflare.',
      },
      503
    );
  }

  await context.env.ORDERS_KV.put(`order:${orderId}`, JSON.stringify(record));

  // Optional non-PII ping so you know to open Cloudflare Dashboard
  if (context.env.ORDER_ALERT_WEBHOOK) {
    const ping = `New order ${orderId}: ${record.productTitle} x${record.quantity} (€${record.total.toFixed(2)}, ${record.provider}) — view delivery details in Cloudflare KV (ORDERS_KV).`;
    await fetch(context.env.ORDER_ALERT_WEBHOOK, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: ping, text: ping }),
    }).catch(() => {});
  }

  return json({ saved: true, orderId });
};
