// DMILLION EMAIL FIX - Add this to your checkout page
// This patches the email sending to use Resend API directly

// Find and replace the existing email sending code in CheckoutPage
// Replace the fetch('/api/send-email-resend.php'...) with this:

await fetch('https://api.resend.com/emails', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer re_Fh8kRbL5_7vutm3X78DT3n7TteQcQvM7Z'
  },
  body: JSON.stringify({
    from: 'DMILLION <orders@dmillionluxury.ca>',
    to: [shipping.email],
    subject: `Order Confirmed - ${tracking} | DMILLION`,
    html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="UTF-8"><title>Order Confirmation</title></head>
      <body style="margin:0;padding:0;background:#f4f4f4;font-family:Georgia,serif;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4;padding:40px 0;">
          <tr><td align="center">
            <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">
              <tr><td style="background:#1a1a1a;padding:40px;text-align:center;">
                <h1 style="color:#e8d5b7;font-size:32px;margin:0;letter-spacing:4px;font-weight:400;">DMILLION</h1>
                <p style="color:#a08060;margin:8px 0 0;font-size:13px;letter-spacing:2px;">LUXURY FASHION</p>
              </td></tr>
              <tr><td style="padding:40px;">
                <h2 style="color:#1a1a1a;font-size:24px;margin:0 0 8px;">Order Confirmed</h2>
                <p style="color:#666;margin:0 0 30px;font-size:15px;">Thank you, ${shipping.full_name}. Your order has been received.</p>
                <table width="100%" cellpadding="0" cellspacing="0" style="background:#faf8f5;border-radius:8px;padding:24px;margin-bottom:24px;">
                  <tr><td style="padding:8px 0;border-bottom:1px solid #ede8e0;">
                    <span style="color:#888;font-size:13px;">Tracking Number</span><br>
                    <strong style="color:#1a1a1a;font-size:16px;">${tracking}</strong>
                  </td></tr>
                  <tr><td style="padding:8px 0;border-bottom:1px solid #ede8e0;">
                    <span style="color:#888;font-size:13px;">Order Total</span><br>
                    <strong style="color:#1a1a1a;font-size:16px;">$${total.toFixed(2)}</strong>
                  </td></tr>
                  <tr><td style="padding:8px 0;border-bottom:1px solid #ede8e0;">
                    <span style="color:#888;font-size:13px;">Items</span><br>
                    <strong style="color:#1a1a1a;font-size:14px;">${cartItems.map(item => `${item.name} x${item.quantity}`).join(', ')}</strong>
                  </td></tr>
                  <tr><td style="padding:8px 0;">
                    <span style="color:#888;font-size:13px;">Shipping To</span><br>
                    <strong style="color:#1a1a1a;font-size:14px;">${shipping.address_line1}, ${shipping.city}, ${shipping.country}</strong>
                  </td></tr>
                </table>
                <p style="color:#666;font-size:14px;line-height:1.6;">
                  Your order is now being processed. Track it in your 
                  <a href="https://dmillionluxury.ca/dashboard/orders" style="color:#8b6914;">dashboard</a>.
                </p>
              </td></tr>
              <tr><td style="background:#1a1a1a;padding:24px;text-align:center;">
                <p style="color:#888;font-size:12px;margin:0;">
                  DMILLION &bull; 1580 Kingston Rd, Pickering, Ontario &bull;
                  <a href="mailto:dmillion2027@gmail.com" style="color:#a08060;text-decoration:none;">dmillion2027@gmail.com</a>
                </p>
              </td></tr>
            </table>
          </td></tr>
        </table>
      </body>
      </html>
    `
  })
});
