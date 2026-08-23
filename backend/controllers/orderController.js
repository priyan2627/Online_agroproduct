const { query, getOne, run } = require('../config/db');

exports.createOrder = async (req, res) => {
  try {
    const userId = req.user.id;
    const { address_id, payment_method = 'cod' } = req.body;

    if (!address_id) {
      return res.status(400).json({ success: false, message: 'Please select a delivery address.' });
    }

    // Get delivery address
    const address = await getOne(`SELECT * FROM addresses WHERE id = ? AND user_id = ?`, [address_id, userId]);
    if (!address) {
      return res.status(404).json({ success: false, message: 'Selected delivery address not found.' });
    }

    // Get cart items
    const cartItems = await query(`
      SELECT c.id, c.product_id, c.weight_grams, c.quantity,
             p.name as product_name, p.image_url as product_image, p.price_per_kg, p.discount_percent, p.stock_quantity, p.is_available
      FROM cart c
      JOIN products p ON c.product_id = p.id
      WHERE c.user_id = ?
    `, [userId]);

    if (!cartItems || cartItems.length === 0) {
      return res.status(400).json({ success: false, message: 'Your cart is empty. Add products before checkout.' });
    }

    // Validate stock and calculate total strictly on backend
    let subtotal = 0;
    const orderItemsToInsert = [];

    for (const item of cartItems) {
      if (!item.is_available || item.stock_quantity < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Product "${item.product_name}" is currently out of stock or insufficient quantity available.`
        });
      }

      const pricePerGram = item.price_per_kg / 1000;
      const baseItemPrice = pricePerGram * item.weight_grams;
      const discountedUnitPrice = baseItemPrice * (1 - (item.discount_percent / 100));
      const totalItemPrice = Math.round(discountedUnitPrice * item.quantity * 100) / 100;

      subtotal += totalItemPrice;

      orderItemsToInsert.push({
        product_id: item.product_id,
        product_name: item.product_name,
        product_image: item.product_image,
        weight_grams: item.weight_grams,
        quantity: item.quantity,
        unit_price: Math.round(discountedUnitPrice * 100) / 100,
        total_price: totalItemPrice
      });
    }

    const freeDeliverySetting = await getOne(`SELECT value FROM settings WHERE key = 'free_delivery_threshold'`);
    const deliveryFeeSetting = await getOne(`SELECT value FROM settings WHERE key = 'delivery_fee'`);

    const threshold = freeDeliverySetting ? parseFloat(freeDeliverySetting.value) : 500;
    const standardFee = deliveryFeeSetting ? parseFloat(deliveryFeeSetting.value) : 40;

    const deliveryFee = subtotal >= threshold ? 0 : standardFee;
    const grandTotal = Math.round((subtotal + deliveryFee) * 100) / 100;

    // Generate unique Order Number
    const randomCode = Math.floor(100000 + Math.random() * 900000);
    const orderNumber = `AGRO-${Date.now().toString().slice(-4)}-${randomCode}`;

    const addressJson = JSON.stringify(address);

    const paymentStatus = (payment_method === 'cod') ? 'pending' : 'pending';
    const orderStatus = 'placed';

    const orderRes = await run(`
      INSERT INTO orders (order_number, user_id, address_id, address_json, subtotal, delivery_fee, discount, total_amount, payment_method, payment_status, order_status)
      VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?)
    `, [orderNumber, userId, address_id, addressJson, Math.round(subtotal * 100) / 100, deliveryFee, grandTotal, payment_method, paymentStatus, orderStatus]);

    const orderId = orderRes.id;

    // Insert Order Items & decrement product stock
    for (const item of orderItemsToInsert) {
      await run(`
        INSERT INTO order_items (order_id, product_id, product_name, product_image, weight_grams, quantity, unit_price, total_price)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [orderId, item.product_id, item.product_name, item.product_image, item.weight_grams, item.quantity, item.unit_price, item.total_price]);

      await run(`
        UPDATE products SET stock_quantity = MAX(0, stock_quantity - ?) WHERE id = ?
      `, [item.quantity, item.product_id]);
    }

    // Clear cart
    await run(`DELETE FROM cart WHERE user_id = ?`, [userId]);

    const createdOrder = await getOne(`SELECT * FROM orders WHERE id = ?`, [orderId]);

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      order: {
        ...createdOrder,
        address: JSON.parse(createdOrder.address_json),
        items: orderItemsToInsert
      }
    });
  } catch (error) {
    console.error('createOrder error:', error);
    return res.status(500).json({ success: false, message: 'Failed to place order. Please try again.' });
  }
};

exports.getUserOrders = async (req, res) => {
  try {
    const userId = req.user.id;
    const orders = await query(`
      SELECT o.*, COUNT(oi.id) as item_count
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      WHERE o.user_id = ?
      GROUP BY o.id
      ORDER BY o.id DESC
    `, [userId]);

    const formattedOrders = orders.map(ord => ({
      ...ord,
      address: ord.address_json ? JSON.parse(ord.address_json) : null
    }));

    return res.json({ success: true, orders: formattedOrders });
  } catch (error) {
    console.error('getUserOrders error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch user orders.' });
  }
};

exports.getOrderById = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const order = await getOne(`
      SELECT * FROM orders WHERE id = ? AND (user_id = ? OR ? = 'admin')
    `, [id, userId, req.user.role]);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    const items = await query(`SELECT * FROM order_items WHERE order_id = ?`, [id]);

    return res.json({
      success: true,
      order: {
        ...order,
        address: order.address_json ? JSON.parse(order.address_json) : null,
        items
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch order details.' });
  }
};

exports.trackOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await getOne(`SELECT id, order_number, order_status, payment_status, created_at FROM orders WHERE id = ? OR order_number = ?`, [id, id]);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found for tracking.' });
    }

    const statusSteps = [
      { key: 'placed', label: 'Order Placed', desc: 'Your order has been received by farm dispatch.' },
      { key: 'confirmed', label: 'Order Confirmed', desc: 'Farmer partner confirmed fresh item harvest.' },
      { key: 'packed', label: 'Packed', desc: 'Your items are packed in eco-friendly protective crates.' },
      { key: 'out_for_delivery', label: 'Out for Delivery', desc: 'Delivery executive is on the way to your address.' },
      { key: 'delivered', label: 'Delivered', desc: 'Fresh produce delivered to your doorstep!' }
    ];

    const currentStepIndex = statusSteps.findIndex(s => s.key === order.order_status);

    return res.json({
      success: true,
      orderNumber: order.order_number,
      currentStatus: order.order_status,
      currentStepIndex: currentStepIndex >= 0 ? currentStepIndex : 0,
      steps: statusSteps,
      createdAt: order.created_at
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Error tracking order.' });
  }
};
