import { Link, useParams } from "react-router-dom";

function OrderConfirmationPage() {
  const { orderId } = useParams();

  return (
    <section className="page-stack">
      <h1>Order Confirmed</h1>
      <p>Your order has been placed successfully.</p>
      <p>
        Order ID: <strong>{orderId}</strong>
      </p>
      <Link to="/products">Continue Shopping</Link>
    </section>
  );
}

export default OrderConfirmationPage;