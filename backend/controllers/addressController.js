const { query, getOne, run } = require('../config/db');

exports.getAddresses = async (req, res) => {
  try {
    const userId = req.user.id;
    const addresses = await query(`SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC`, [userId]);
    return res.json({ success: true, addresses });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch saved addresses.' });
  }
};

exports.addAddress = async (req, res) => {
  try {
    const userId = req.user.id;
    const { full_name, phone, house_no, street, area, city, state, pincode, landmark, is_default } = req.body;

    if (!full_name || !phone || !house_no || !street || !area || !city || !state || !pincode) {
      return res.status(400).json({ success: false, message: 'Please fill in all required address fields.' });
    }

    // Indian Pincode validation (6 digits starting 1-9)
    const pincodeRegex = /^[1-9][0-9]{5}$/;
    if (!pincodeRegex.test(pincode.trim())) {
      return res.status(400).json({ success: false, message: 'Please enter a valid 6-digit Indian Pincode (e.g. 560038).' });
    }

    // Phone validation (10 digits)
    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(phone.trim().replace(/\D/g, ''))) {
      return res.status(400).json({ success: false, message: 'Please enter a valid 10-digit mobile number.' });
    }

    const setAsDefault = is_default ? 1 : 0;

    // Check if user has no address yet; if so, make first address default automatically
    const existingCount = await getOne(`SELECT COUNT(*) as count FROM addresses WHERE user_id = ?`, [userId]);
    const finalDefault = (existingCount && existingCount.count === 0) ? 1 : setAsDefault;

    if (finalDefault === 1) {
      await run(`UPDATE addresses SET is_default = 0 WHERE user_id = ?`, [userId]);
    }

    const result = await run(`
      INSERT INTO addresses (user_id, full_name, phone, house_no, street, area, city, state, pincode, landmark, is_default)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [userId, full_name.trim(), phone.trim(), house_no.trim(), street.trim(), area.trim(), city.trim(), state.trim(), pincode.trim(), landmark ? landmark.trim() : '', finalDefault]);

    const newAddress = await getOne(`SELECT * FROM addresses WHERE id = ?`, [result.id]);

    return res.status(201).json({
      success: true,
      message: 'Address saved successfully!',
      address: newAddress
    });
  } catch (error) {
    console.error('addAddress error:', error);
    return res.status(500).json({ success: false, message: 'Failed to add address.' });
  }
};

exports.updateAddress = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { full_name, phone, house_no, street, area, city, state, pincode, landmark, is_default } = req.body;

    const existing = await getOne(`SELECT * FROM addresses WHERE id = ? AND user_id = ?`, [id, userId]);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Address not found.' });
    }

    const pincodeRegex = /^[1-9][0-9]{5}$/;
    if (pincode && !pincodeRegex.test(pincode.trim())) {
      return res.status(400).json({ success: false, message: 'Please enter a valid 6-digit Indian Pincode.' });
    }

    if (is_default) {
      await run(`UPDATE addresses SET is_default = 0 WHERE user_id = ?`, [userId]);
    }

    await run(`
      UPDATE addresses SET full_name = ?, phone = ?, house_no = ?, street = ?, area = ?, city = ?, state = ?, pincode = ?, landmark = ?, is_default = ?
      WHERE id = ? AND user_id = ?
    `, [
      full_name || existing.full_name,
      phone || existing.phone,
      house_no || existing.house_no,
      street || existing.street,
      area || existing.area,
      city || existing.city,
      state || existing.state,
      pincode || existing.pincode,
      landmark !== undefined ? landmark : existing.landmark,
      is_default !== undefined ? (is_default ? 1 : 0) : existing.is_default,
      id,
      userId
    ]);

    const updated = await getOne(`SELECT * FROM addresses WHERE id = ?`, [id]);
    return res.json({ success: true, message: 'Address updated successfully.', address: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to update address.' });
  }
};

exports.deleteAddress = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const address = await getOne(`SELECT * FROM addresses WHERE id = ? AND user_id = ?`, [id, userId]);
    if (!address) {
      return res.status(404).json({ success: false, message: 'Address not found.' });
    }

    await run(`DELETE FROM addresses WHERE id = ? AND user_id = ?`, [id, userId]);

    // If deleted address was default, make the next available address default
    if (address.is_default) {
      const nextAddr = await getOne(`SELECT id FROM addresses WHERE user_id = ? ORDER BY id DESC LIMIT 1`, [userId]);
      if (nextAddr) {
        await run(`UPDATE addresses SET is_default = 1 WHERE id = ?`, [nextAddr.id]);
      }
    }

    return res.json({ success: true, message: 'Address deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to delete address.' });
  }
};

exports.setDefaultAddress = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    await run(`UPDATE addresses SET is_default = 0 WHERE user_id = ?`, [userId]);
    await run(`UPDATE addresses SET is_default = 1 WHERE id = ? AND user_id = ?`, [id, userId]);

    return res.json({ success: true, message: 'Default address updated.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to set default address.' });
  }
};
