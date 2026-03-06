export function buildEsewaPayment(order) {
  const merchantId = process.env.ESEWA_MERCHANT_ID || "DEMO_MERCHANT";

  return {
    provider: "esewa",
    redirectUrl: `https://uat.esewa.com.np/epay/main?amt=${order.total}&pid=${order.id}&scd=${merchantId}`
  };
}

export function buildKhaltiPayment(order) {
  const returnUrl = process.env.KHALTI_RETURN_URL || "http://localhost:5173/order-confirmation";

  return {
    provider: "khalti",
    redirectUrl: `${returnUrl}/${order.id}`
  };
}
