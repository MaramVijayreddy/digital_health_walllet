const { getDatabase } = require('../database/initDb');

const addVital = async (req, res) => {
  try {
    const { vitalType, value, unit, recordedAt, notes } = req.body;
    const userId = req.user.userId;

    if (!vitalType || value === undefined || !recordedAt) {
      return res.status(400).json({ error: 'Vital type, value, and recorded date are required' });
    }

    const db = await getDatabase();

    db.run(
      `INSERT INTO vitals (user_id, vital_type, value, unit, recorded_at, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, vitalType, value, unit || null, recordedAt, notes || null],
      function (err) {
        if (err) {
          console.error('Error inserting vital:', err);
          return res.status(500).json({ error: 'Failed to save vital' });
        }

        res.status(201).json({
          message: 'Vital recorded successfully',
          vitalId: this.lastID
        });
      }
    );
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

const getVitals = async (req, res) => {
  try {
    const db = await getDatabase();
    const userId = req.user.userId;
    const { startDate, endDate, vitalType } = req.query;

    let query = 'SELECT * FROM vitals WHERE user_id = ?';
    let params = [userId];

    if (startDate) {
      query += ` AND recorded_at >= ?`;
      params.push(startDate);
    }
    if (endDate) {
      query += ` AND recorded_at <= ?`;
      params.push(endDate);
    }
    if (vitalType) {
      query += ` AND vital_type = ?`;
      params.push(vitalType);
    }

    query += ' ORDER BY recorded_at DESC';

    db.all(query, params, (err, vitals) => {
      if (err) {
        console.error('Error fetching vitals:', err);
        return res.status(500).json({ error: 'Failed to fetch vitals' });
      }

      res.json(vitals);
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

const getVitalTrends = async (req, res) => {
  try {
    const db = await getDatabase();
    const userId = req.user.userId;
    const { startDate, endDate, vitalType } = req.query;

    if (!vitalType) {
      return res.status(400).json({ error: 'Vital type is required' });
    }

    let query = `
      SELECT vital_type, value, unit, recorded_at, notes
      FROM vitals
      WHERE user_id = ? AND vital_type = ?
    `;
    let params = [userId, vitalType];

    if (startDate) {
      query += ` AND recorded_at >= ?`;
      params.push(startDate);
    }
    if (endDate) {
      query += ` AND recorded_at <= ?`;
      params.push(endDate);
    }

    query += ' ORDER BY recorded_at ASC';

    db.all(query, params, (err, vitals) => {
      if (err) {
        console.error('Error fetching vital trends:', err);
        return res.status(500).json({ error: 'Failed to fetch vital trends' });
      }

      res.json(vitals);
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

const deleteVital = async (req, res) => {
  try {
    const db = await getDatabase();
    const vitalId = req.params.id;
    const userId = req.user.userId;

    db.run('DELETE FROM vitals WHERE id = ? AND user_id = ?', [vitalId, userId], function (err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to delete vital' });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: 'Vital not found or access denied' });
      }

      res.json({ message: 'Vital deleted successfully' });
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = {
  addVital,
  getVitals,
  getVitalTrends,
  deleteVital
};

