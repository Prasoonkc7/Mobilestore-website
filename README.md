# MobileStore Website Starter

This project implements the requested structure:

1. Homepage
- Shop banner/logo area
- Featured products carousel
- Category quick links
- Promotions section

2. Product Listing Page
- Grid view for mobiles and accessories
- Filters: brand, price range, features
- Product card: image, name, price, Add to Cart

3. Product Detail Page
- Larger image
- Specifications: RAM, storage, battery, display, processor
- Price + Add to Cart
- Related products

4. Cart Page
- Selected items list
- Quantity update option
- Total price calculation
- Checkout button

5. Checkout Page
- Customer form: name, phone, address
- Payment options: eSewa, Khalti, Cash on Delivery
- Order confirmation page route

## Tech Stack Used
- Frontend: React + Vite
- Backend: Node.js + Express
- Database: in-memory for starter (replace with MongoDB/MySQL in production)
- Payment: eSewa and Khalti initiation placeholders

## Folder Structure

```text
Mobilestore/
  frontend/
  backend/
```

## Run Locally

### 1) Backend

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

To enable customer order emails, configure SMTP in `backend/.env`:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@example.com
SMTP_PASS=your-email-app-password
MAIL_FROM="MobileStore <your-email@example.com>"
```

Backend default URL: `http://localhost:4000`

### 2) Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend default URL: `http://localhost:5173`

## API Endpoints
- `GET /api/health`
- `GET /api/products`
- `GET /api/products/:id`
- `POST /api/checkout`
- `GET /api/checkout/:orderId`

## Payment Integration Notes
- Replace `buildEsewaPayment` and `buildKhaltiPayment` logic in `backend/src/services/paymentService.js` with official API flows.
- Add verification callbacks/webhooks for payment status confirmation.
- Persist orders and transactions in MongoDB/MySQL before going live.

## Deployment Suggestion
- Frontend: Netlify or Vercel
- Backend: Render or Heroku equivalent
- Database: MongoDB Atlas or managed MySQL
