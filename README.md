# 🌾 AGRO WEB – FARM FRESH FRUITS, VEGETABLES & PULSES DELIVERY PLATFORM

> **Tagline:** “Fresh from Farm to Your Doorstep”

Agro Web is a complete, modern, responsive full-stack e-commerce web platform for ordering fresh fruits, organic vegetables, and unpolished pulses directly from local farms.

---

## 🌟 Key Features

- **Farm Fresh Produce Categories**: Fruits (Apple, Mango, Banana, Orange, Grapes, Pomegranate, etc.), Vegetables (Tomato, Potato, Onion, Carrot, Brinjal, Cabbage, etc.), and Pulses (Toor Dal, Moong, Urad, Chana, Masoor, Chickpeas, etc.).
- **Dynamic Weight & Unit Price Calculation**: Select weights (`250 g`, `500 g`, `1 kg`, `2 kg`, `5 kg`) with automatic price calculation based on base rate per kg.
- **Search, Filter & Sort**: Debounced product search, category filters, price sorting (Low to High, High to Low, Popular, New Arrivals), and "No products found" empty state.
- **User Authentication**: Email & Password sign-up with bcrypt hashing + **Google Authentication (OAuth 2.0)** support and unconfigured credential modal fallback.
- **Persistent Shopping Cart**: Dynamically calculated item weight subtotals and Free Delivery rule (Free for orders ≥ ₹500, ₹40 fee for orders < ₹500).
- **Multi-Step Checkout & Address Book**: Save delivery addresses with Indian 6-digit Pincode format validation (`^[1-9][0-9]{5}$`).
- **Razorpay & Multi-Payment Integration**: Online UPI (GPay, PhonePe, Paytm), Credit/Debit Cards, Net Banking, and Cash on Delivery with backend HMAC SHA256 payment verification and sandbox simulation mode.
- **Real-Time Order Tracking**: Order status timeline tracking (`Order Placed` → `Confirmed` → `Packed` → `Out for Delivery` → `Delivered`).
- **Admin Dashboard**:
  - Overview statistics (Total Sales, Total Orders, Pending Orders, Delivered Orders, Users, Products).
  - Product CRUD (Create, Edit price/stock/freshness, Delete).
  - Order Management (Update delivery status & payment status).
  - Customer Accounts list view.

---

## 🔑 Quick Demo Login Credentials

For testing and evaluation convenience:

| Account Type | Email | Password |
| :--- | :--- | :--- |
| **Demo Customer** | `user@agroweb.com` | `user123` |
| **Demo Admin** | `admin@agroweb.com` | `admin123` |

---

## 🚀 Installation & Setup Guide

### 1. Install Dependencies

In the root directory, run:

```bash
npm run setup
```

This will automatically install node packages for both `backend` and `frontend`.

### 2. Environment Configuration

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Set your preferred configuration in `.env`.

---

## 🔐 Google Authentication Setup Instructions

1. Go to the [Google Cloud Console](https://console.cloud.google.com/).
2. Create a new project named **Agro Web**.
3. Go to **APIs & Services** > **OAuth consent screen** and select **External**. Fill in the application name ("Agro Web") and support email.
4. Go to **APIs & Services** > **Credentials** and click **Create Credentials** > **OAuth client ID**.
5. Select Application type: **Web application**.
6. Add Authorized JavaScript origins:
   - `http://localhost:3000`
   - `http://localhost:5000`
7. Add Authorized redirect URIs:
   - `http://localhost:3000`
   - `http://localhost:5000/api/auth/google/callback`
8. Copy the **Client ID** and **Client Secret**.
9. Add them to `.env`:
   ```env
   GOOGLE_CLIENT_ID=your_client_id_here
   GOOGLE_CLIENT_SECRET=your_client_secret_here
   VITE_GOOGLE_CLIENT_ID=your_client_id_here
   ```
10. Restart the server.

*Note: If Google credentials are not configured, clicking "Continue with Google" will show a clear setup alert rather than crashing the application.*

---

## 💳 Razorpay Payment Gateway Setup Instructions

1. Create an account on [Razorpay Dashboard](https://dashboard.razorpay.com/).
2. Navigate to **Account & Settings** > **API Keys**.
3. Click **Generate Test Key**.
4. Copy the **Key ID** and **Key Secret**.
5. Add them to `.env`:
   ```env
   RAZORPAY_KEY_ID=rzp_test_xxxxxxxxx
   RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxx
   ```
6. Restart the backend server.

*Note: If Razorpay keys are not configured, Agro Web automatically operates in Test Sandbox mode, allowing full checkout and payment verification testing without errors.*

---

## 🏃 Running the Application

To run the backend server:

```bash
npm run dev:backend
```

To run the frontend React development server:

```bash
npm run dev:frontend
```

Frontend will open at `http://localhost:3000` and proxy backend requests to `http://localhost:5000`.

---

## 🧪 Testing Complete User Journey

1. Open `http://localhost:3000`.
2. Click **Login / Sign Up** and log in as `user@agroweb.com` / `user123` or register a new user.
3. Filter products by **Fruits**, **Vegetables**, or **Pulses** or search for *"apple"* / *"dal"*.
4. Click on **Fresh Red Apple** (Base ₹120/kg).
5. Click **250 g** (Verify total = ₹30). Click **500 g** (Verify total = ₹60). Click **1 kg** (Verify total = ₹120).
6. Click **Add to Cart**, open Cart Drawer, adjust quantity to 2 (Subtotal = ₹240).
7. Click **Proceed to Checkout**, select saved delivery address or enter address with Pincode `560038`.
8. Click **Pay Online (UPI / Cards)** or **Cash on Delivery**.
9. Verify Order Confirmation screen displaying Order Number, item breakdown, and estimated delivery date.
10. Click **Track Order Status** to view live timeline: `Placed` → `Confirmed` → `Packed` → `Out for Delivery` → `Delivered`.
11. Click **Admin Dashboard** (logged in as `admin@agroweb.com`) to update order status or manage products.
