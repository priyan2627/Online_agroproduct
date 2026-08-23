const { query, getOne } = require('../config/db');

exports.getAllProducts = async (req, res) => {
  try {
    const { category, search, minPrice, maxPrice, sort, availability } = req.query;

    let sql = `SELECT * FROM products WHERE 1=1`;
    const params = [];

    if (category && category.toLowerCase() !== 'all') {
      sql += ` AND LOWER(category) = ?`;
      params.push(category.toLowerCase());
    }

    if (search && search.trim() !== '') {
      const searchTerm = `%${search.trim().toLowerCase()}%`;
      sql += ` AND (LOWER(name) LIKE ? OR LOWER(category) LIKE ? OR LOWER(description) LIKE ?)`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    if (minPrice) {
      sql += ` AND price_per_kg >= ?`;
      params.push(parseFloat(minPrice));
    }

    if (maxPrice) {
      sql += ` AND price_per_kg <= ?`;
      params.push(parseFloat(maxPrice));
    }

    if (availability === 'in_stock') {
      sql += ` AND stock_quantity > 0 AND is_available = 1`;
    }

    // Sorting
    switch (sort) {
      case 'low_high':
        sql += ` ORDER BY price_per_kg ASC`;
        break;
      case 'high_low':
        sql += ` ORDER BY price_per_kg DESC`;
        break;
      case 'a_z':
        sql += ` ORDER BY name ASC`;
        break;
      case 'popular':
        sql += ` ORDER BY discount_percent DESC, stock_quantity DESC`;
        break;
      case 'newest':
      default:
        sql += ` ORDER BY id DESC`;
        break;
    }

    const products = await query(sql, params);
    return res.json({
      success: true,
      count: products.length,
      products
    });
  } catch (error) {
    console.error('getAllProducts error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch products.' });
  }
};

exports.getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await getOne(`SELECT * FROM products WHERE id = ?`, [id]);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    // Related products in same category
    const related = await query(`SELECT * FROM products WHERE category = ? AND id != ? LIMIT 4`, [product.category, id]);

    return res.json({
      success: true,
      product,
      related
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch product details.' });
  }
};

exports.getCategories = async (req, res) => {
  try {
    const categories = await query(`
      SELECT category, COUNT(*) as product_count
      FROM products
      WHERE is_available = 1
      GROUP BY category
    `);
    return res.json({ success: true, categories });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch categories.' });
  }
};

exports.getOffers = async (req, res) => {
  try {
    const offers = await query(`
      SELECT * FROM products
      WHERE discount_percent > 0 AND is_available = 1
      ORDER BY discount_percent DESC
    `);
    return res.json({ success: true, offers });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch promotional offers.' });
  }
};
