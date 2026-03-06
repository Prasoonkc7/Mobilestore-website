function ContactPage() {
  return (
    <div className="page-stack info-page">
      <h1>Contact Us</h1>
      <p>Need help with an order or product recommendation? Reach us anytime.</p>
      <div className="info-grid">
        <article>
          <h2>Support</h2>
          <p>Phone: +977-9800000000</p>
          <p>Email: support@mobilestorenepal.com</p>
        </article>
        <article>
          <h2>Store Address</h2>
          <p>New Road, Kathmandu, Nepal</p>
          <p>Sun-Fri, 10:00 AM - 6:00 PM</p>
        </article>
        <article>
          <h2>Bulk Orders</h2>
          <p>For business and corporate purchases, email sales@mobilestorenepal.com</p>
        </article>
      </div>
      <form className="checkout-form">
        <input placeholder="Your Name" required />
        <input type="email" placeholder="Email Address" required />
        <textarea rows="4" placeholder="How can we help you?" required />
        <button type="button">Send Message</button>
      </form>
    </div>
  );
}

export default ContactPage;