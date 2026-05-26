// routes/stripeRoutes.js
const express = require("express");
const Stripe = require("stripe");
const router = express.Router();

// Load environment variables
require('dotenv').config();

// Use secret key from environment variable (safer)
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

router.post("/create-checkout-session", async (req, res) => {
  const { items, buyerDetails } = req.body;

  // Map items and handle quantity and price
  const line_items = items.map(item => ({
    price_data: {
      currency: "inr",
      product_data: {
        name: item.name,
      },
      unit_amount: item.price * 100, // convert to paisa
    },
    quantity: item.quantity || 1, // Ensure quantity is passed, else defaults to 1
  }));

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items,
      mode: "payment",
      success_url: "http://localhost:3000/success",
      cancel_url: "http://localhost:3000/cancel",
      metadata: {
        buyer_name: buyerDetails?.name || '',
        buyer_address: buyerDetails?.address || '',
        buyer_phone: buyerDetails?.phone || '',
      },
    });

    res.json({ id: session.id });
  } catch (err) {
    console.error("Stripe Checkout Error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
