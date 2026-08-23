const { query, getOne, run } = require('../config/db');

exports.getDashboardStats = async (req, res) => {
  try {
    const totalProductsRow = await getOne(`SELECT COUNT(*) as count FROM products`);
    const totalUsersRow = await getOne(`SELECT COUNT(*) as count FROM users WHERE role = 'customer'`);
    const totalOrdersRow = await getOne(`SELECT COUNT(*) as count FROM orders`);
    const totalSalesRow = await getOne(`SELECT COALESCE(SUM(total_amount), 0) as total FROM orders WHERE payment_status = 'paid' OR order_status = 'delivered'`);
    const pendingOrdersRow = await getOne(`SELECT COUNT(*) as count FROM orders WHERE order_status != 'delivered' AND order_status != 'cancelled'`);
    const deliveredOrdersRow = await getOne(`SELECT COUNT(*) as count FROM orders WHERE order_status = 'delivered'`);

    const recentOrders = await query(`
      SELECT o.id, o.order_number, o.total_amount, o.payment_status, o.order_status, o.created_at, u.name as customer_name
      FROM orders o
      JOIN users u ON o.user_id = u.id
      ORDER BY o.id DESC
      LIMIT 6
    `);

    // Category breakdown
    const categoryStats = await query(`
      SELECT category, COUNT(*) as count
      FROM products
      GROUP BY category
    `);

    return res.json({
      success: true,
      stats: {
        totalProducts: totalProductsRow ? totalProductsRow.count : 0,
        totalUsers: totalUsersRow ? totalUsersRow.count : 0,
        totalOrders: totalOrdersRow ? totalOrdersRow.count : 0,
        totalSales: totalSalesRow ? Math.round(totalSalesRow.total * 100) / 100 : 0,
        pendingOrders: pendingOrdersRow ? pendingOrdersRow.count : 0,
        deliveredOrders: deliveredOrdersRow ? deliveredOrdersRow.count : 0
      },
      recentOrders,
      categoryStats
    });
  } catch (error) {
    console.error('getDashboardStats error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch admin dashboard stats.' });
  }
};

exports.createProduct = async (req, res) => {
  try {
    const { name, category, description, price_per_kg, unit = 'kg', stock_quantity = 50, freshness = '98% Farm Fresh', is_available = 1, discount_percent = 0, image_url } = req.body;

    if (!name || !category || !price_per_kg) {
      return res.status(400).json({ success: false, message: 'Product name, category, and price per kg are required.' });
    }

    let finalImageUrl = image_url;
    if (req.file) {
      finalImageUrl = `/uploads/${req.file.filename}`;
    }

    if (!finalImageUrl) {
      finalImageUrl = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80';
    }

    const result = await run(`
      INSERT INTO products (name, category, description, image_url, price_per_kg, unit, stock_quantity, freshness, is_available, discount_percent)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [name.trim(), category.toLowerCase().trim(), description || '', finalImageUrl, parseFloat(price_per_kg), unit, parseInt(stock_quantity), freshness, is_available ? 1 : 0, parseFloat(discount_percent || 0)]);

    const newProduct = await getOne(`SELECT * FROM products WHERE id = ?`, [result.id]);

    return res.status(201).json({
      success: true,
      message: 'Product created successfully!',
      product: newProduct
    });
  } catch (error) {
    console.error('createProduct error:', error);
    return res.status(500).json({ success: false, message: 'Failed to create product.' });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await getOne(`SELECT * FROM products WHERE id = ?`, [id]);

    if (!existing) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    const { name, category, description, price_per_kg, unit, stock_quantity, freshness, is_available, discount_percent, image_url } = req.body;

    let finalImageUrl = existing.image_url;
    if (req.file) {
      finalImageUrl = `/uploads/${req.file.filename}`;
    } else if (image_url) {
      finalImageUrl = image_url;
    }

    await run(`
      UPDATE products SET
        name = ?,
        category = ?,
        description = ?,
        image_url = ?,
        price_per_kg = ?,
        unit = ?,
        stock_quantity = ?,
        freshness = ?,
        is_available = ?,
        discount_percent = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [
      name || existing.name,
      category ? category.toLowerCase() : existing.category,
      description !== undefined ? description : existing.description,
      finalImageUrl,
      price_per_kg !== undefined ? parseFloat(price_per_kg) : existing.price_per_kg,
      unit || existing.unit,
      stock_quantity !== undefined ? parseInt(stock_quantity) : existing.stock_quantity,
      freshness || existing.freshness,
      is_available !== undefined ? (is_available ? 1 : 0) : existing.is_available,
      discount_percent !== undefined ? parseFloat(discount_percent) : existing.discount_percent,
      id
    ]);

    const updated = await getOne(`SELECT * FROM products WHERE id = ?`, [id]);

    return res.json({
      success: true,
      message: 'Product updated successfully.',
      product: updated
    });
  } catch (error) {
    console.error('updateProduct error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update product.' });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    await run(`DELETE FROM products WHERE id = ?`, [id]);
    return res.json({ success: true, message: 'Product deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to delete product.' });
  }
};

exports.getAllOrders = async (req, res) => {
  try {
    const { status, payment_status } = req.query;
    let sql = `
      SELECT o.*, u.name as customer_name, u.email as customer_email, u.phone as customer_phone
      FROM orders o
      JOIN users u ON o.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (status && status !== 'all') {
      sql += ` AND o.order_status = ?`;
      params.push(status);
    }

    if (payment_status && payment_status !== 'all') {
      sql += ` AND o.payment_status = ?`;
      params.push(payment_status);
    }

    sql += ` ORDER BY o.id DESC`;

    const orders = await query(sql, params);
    const formattedOrders = orders.map(o => ({
      ...o,
      address: o.address_json ? JSON.parse(o.address_json) : null
    }));

    return res.json({ success: true, count: orders.length, orders: formattedOrders });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch order records.' });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { order_status } = req.body;

    const validStatuses = ['placed', 'confirmed', 'packed', 'out_for_delivery', 'delivered', 'cancelled'];
    if (!validStatuses.includes(order_status)) {
      return res.status(400).json({ success: false, message: 'Invalid order status value.' });
    }

    await run(`UPDATE orders SET order_status = ? WHERE id = ?`, [order_status, id]);

    return res.json({ success: true, message: `Order status updated to "${order_status}".` });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to update order status.' });
  }
};

exports.updatePaymentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { payment_status } = req.body;

    const validStatuses = ['pending', 'paid', 'failed', 'refunded'];
    if (!validStatuses.includes(payment_status)) {
      return res.status(400).json({ success: false, message: 'Invalid payment status value.' });
    }

    await run(`UPDATE orders SET payment_status = ? WHERE id = ?`, [payment_status, id]);

    return res.json({ success: true, message: `Payment status updated to "${payment_status}".` });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to update payment status.' });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await query(`
      SELECT id, name, email, phone, role, profile_image, created_at
      FROM users
      ORDER BY id DESC
    `);
    return res.json({ success: true, users });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch registered users.' });
  }
};
