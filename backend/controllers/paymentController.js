const crypto = require('crypto');
const Razorpay = require('razorpay');
const { getOne, run } = require('../config/db');

const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID;
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;

let razorpayInstance = null;

if (RAZORPAY_KEY_ID && RAZORPAY_KEY_SECRET && RAZORPAY_KEY_ID !== 'YOUR_RAZORPAY_KEY_ID') {
  try {
    razorpayInstance = new Razorpay({
      key_id: RAZORPAY_KEY_ID,
      key_secret: RAZORPAY_KEY_SECRET
    });
    console.log('Razorpay gateway initialized with configured API keys.');
  } catch (err) {
    console.warn('Razorpay initialization error:', err.message);
  }
} else {
  console.log('Razorpay API keys not configured. Operating in test sandbox mode.');
}

exports.createRazorpayOrder = async (req, res) => {
  try {
    const { order_id } = req.body;
    const userId = req.user.id;

    if (!order_id) {
      return res.status(400).json({ success: false, message: 'Order ID is required.' });
    }

    const order = await getOne(`SELECT * FROM orders WHERE id = ? AND user_id = ?`, [order_id, userId]);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    // Amount in paise (1 INR = 100 paise)
    const amountInPaise = Math.round(order.total_amount * 100);

    if (razorpayInstance) {
      const options = {
        amount: amountInPaise,
        currency: 'INR',
        receipt: `receipt_${order.order_number}`,
        notes: {
          order_id: order.id,
          user_id: userId
        }
      };

      const razorpayOrder = await razorpayInstance.orders.create(options);
      await run(`UPDATE orders SET razorpay_order_id = ? WHERE id = ?`, [razorpayOrder.id, order.id]);

      return res.json({
        success: true,
        isSandbox: false,
        key_id: RAZORPAY_KEY_ID,
        razorpay_order: razorpayOrder,
        order
      });
    } else {
      // Test sandbox simulation mode
      const mockRazorpayOrderId = `order_sim_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
      await run(`UPDATE orders SET razorpay_order_id = ? WHERE id = ?`, [mockRazorpayOrderId, order.id]);

      return res.json({
        success: true,
        isSandbox: true,
        key_id: 'rzp_test_agroweb_sandbox',
        razorpay_order: {
          id: mockRazorpayOrderId,
          entity: 'order',
          amount: amountInPaise,
          currency: 'INR',
          status: 'created'
        },
        order,
        message: 'Razorpay Sandbox mode active. You can complete test payment directly.'
      });
    }
  } catch (error) {
    console.error('createRazorpayOrder error:', error);
    return res.status(500).json({ success: false, message: 'Failed to create payment gateway order.' });
  }
};

exports.verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, order_id } = req.body;

    if (!order_id) {
      return res.status(400).json({ success: false, message: 'Order ID required.' });
    }

    const order = await getOne(`SELECT * FROM orders WHERE id = ?`, [order_id]);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    if (razorpayInstance && RAZORPAY_KEY_SECRET) {
      // Secure HMAC SHA256 Signature Verification
      const generated_signature = crypto
        .createHmac('sha256', RAZORPAY_KEY_SECRET)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

      if (generated_signature !== razorpay_signature) {
        await run(`UPDATE orders SET payment_status = 'failed' WHERE id = ?`, [order_id]);
        return res.status(400).json({ success: false, message: 'Payment verification failed: Signature mismatch.' });
      }
    }

    const payId = razorpay_payment_id || `pay_sim_${Date.now()}`;
    await run(`
      UPDATE orders SET payment_status = 'paid', payment_id = ?, order_status = 'confirmed' WHERE id = ?
    `, [payId, order_id]);

    const updatedOrder = await getOne(`SELECT * FROM orders WHERE id = ?`, [order_id]);

    return res.json({
      success: true,
      message: 'Payment verified and order confirmed successfully!',
      order: updatedOrder
    });
  } catch (error) {
    console.error('verifyPayment error:', error);
    return res.status(500).json({ success: false, message: 'Payment verification error.' });
  }
};
