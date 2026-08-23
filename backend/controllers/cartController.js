const { query, getOne, run } = require('../config/db');

// Helper to calculate exact item price dynamically from backend
const calculateItemPrice = (pricePerKg, weightGrams, quantity, discountPercent = 0) => {
  const pricePerGram = pricePerKg / 1000;
  const basePrice = pricePerGram * weightGrams;
  const discountedPrice = basePrice * (1 - (discountPercent / 100));
  return Math.round(discountedPrice * quantity * 100) / 100;
};

exports.getCart = async (req, res) => {
  try {
    const userId = req.user.id;

    const items = await query(`
      SELECT c.id, c.user_id, c.product_id, c.weight_grams, c.quantity, c.calculated_price,
             p.name as product_name, p.category, p.image_url, p.price_per_kg, p.unit, p.discount_percent, p.stock_quantity
      FROM cart c
      JOIN products p ON c.product_id = p.id
      WHERE c.user_id = ?
      ORDER BY c.id DESC
    `, [userId]);

    // Recalculate totals
    let subtotal = 0;
    const formattedItems = items.map(item => {
      // Ensure backend price accuracy
      const unitPriceForWeight = calculateItemPrice(item.price_per_kg, item.weight_grams, 1, item.discount_percent);
      const totalItemPrice = calculateItemPrice(item.price_per_kg, item.weight_grams, item.quantity, item.discount_percent);
      subtotal += totalItemPrice;

      return {
        id: item.id,
        product_id: item.product_id,
        product_name: item.product_name,
        category: item.category,
        image_url: item.image_url,
        price_per_kg: item.price_per_kg,
        unit: item.unit,
        discount_percent: item.discount_percent,
        weight_grams: item.weight_grams,
        quantity: item.quantity,
        unit_price_for_weight: unitPriceForWeight,
        calculated_price: totalItemPrice,
        stock_quantity: item.stock_quantity
      };
    });

    const freeDeliverySetting = await getOne(`SELECT value FROM settings WHERE key = 'free_delivery_threshold'`);
    const deliveryFeeSetting = await getOne(`SELECT value FROM settings WHERE key = 'delivery_fee'`);

    const threshold = freeDeliverySetting ? parseFloat(freeDeliverySetting.value) : 500;
    const standardFee = deliveryFeeSetting ? parseFloat(deliveryFeeSetting.value) : 40;

    const deliveryFee = subtotal >= threshold || formattedItems.length === 0 ? 0 : standardFee;
    const grandTotal = Math.round((subtotal + deliveryFee) * 100) / 100;

    return res.json({
      success: true,
      cart: {
        items: formattedItems,
        subtotal: Math.round(subtotal * 100) / 100,
        deliveryFee,
        freeDeliveryThreshold: threshold,
        grandTotal
      }
    });
  } catch (error) {
    console.error('getCart error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve shopping cart.' });
  }
};

exports.addToCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { product_id, weight_grams = 1000, quantity = 1 } = req.body;

    if (!product_id) {
      return res.status(400).json({ success: false, message: 'Product ID is required.' });
    }

    const product = await getOne(`SELECT * FROM products WHERE id = ?`, [product_id]);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    if (!product.is_available || product.stock_quantity <= 0) {
      return res.status(400).json({ success: false, message: 'Sorry, this product is currently out of stock.' });
    }

    const weightGrams = parseInt(weight_grams);
    const qty = parseInt(quantity);

    // Check if item with same product and same weight selection already in user cart
    const existingItem = await getOne(`
      SELECT * FROM cart WHERE user_id = ? AND product_id = ? AND weight_grams = ?
    `, [userId, product_id, weightGrams]);

    if (existingItem) {
      const newQty = existingItem.quantity + qty;
      const newPrice = calculateItemPrice(product.price_per_kg, weightGrams, newQty, product.discount_percent);

      await run(`
        UPDATE cart SET quantity = ?, calculated_price = ? WHERE id = ?
      `, [newQty, newPrice, existingItem.id]);
    } else {
      const calculatedPrice = calculateItemPrice(product.price_per_kg, weightGrams, qty, product.discount_percent);
      await run(`
        INSERT INTO cart (user_id, product_id, weight_grams, quantity, calculated_price)
        VALUES (?, ?, ?, ?, ?)
      `, [userId, product_id, weightGrams, qty, calculatedPrice]);
    }

    return res.json({ success: true, message: `${product.name} added to cart!` });
  } catch (error) {
    console.error('addToCart error:', error);
    return res.status(500).json({ success: false, message: 'Failed to add item to cart.' });
  }
};

exports.updateCartItem = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { quantity, weight_grams } = req.body;

    const cartItem = await getOne(`
      SELECT c.*, p.price_per_kg, p.discount_percent
      FROM cart c
      JOIN products p ON c.product_id = p.id
      WHERE c.id = ? AND c.user_id = ?
    `, [id, userId]);

    if (!cartItem) {
      return res.status(404).json({ success: false, message: 'Cart item not found.' });
    }

    const newWeight = weight_grams !== undefined ? parseInt(weight_grams) : cartItem.weight_grams;
    const newQty = quantity !== undefined ? parseInt(quantity) : cartItem.quantity;

    if (newQty <= 0) {
      await run(`DELETE FROM cart WHERE id = ?`, [id]);
      return res.json({ success: true, message: 'Item removed from cart.' });
    }

    const newPrice = calculateItemPrice(cartItem.price_per_kg, newWeight, newQty, cartItem.discount_percent);

    await run(`
      UPDATE cart SET weight_grams = ?, quantity = ?, calculated_price = ? WHERE id = ?
    `, [newWeight, newQty, newPrice, id]);

    return res.json({ success: true, message: 'Cart item updated.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to update cart item.' });
  }
};

exports.removeFromCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    await run(`DELETE FROM cart WHERE id = ? AND user_id = ?`, [id, userId]);
    return res.json({ success: true, message: 'Item removed from cart.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to remove cart item.' });
  }
};

exports.clearCart = async (req, res) => {
  try {
    const userId = req.user.id;
    await run(`DELETE FROM cart WHERE user_id = ?`, [userId]);
    return res.json({ success: true, message: 'Cart cleared.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to clear cart.' });
  }
};
