const { getDatabase } = require('../database/initDb');

const shareReport = async (req, res) => {
  try {
    const { reportId, sharedWithEmail, sharedWithName, permission, expiresAt } = req.body;
    const userId = req.user.userId;

    if (!reportId || !sharedWithEmail) {
      return res.status(400).json({ error: 'Report ID and shared with email are required' });
    }

    const db = await getDatabase();

    // Verify that the user owns the report
    db.get('SELECT * FROM reports WHERE id = ? AND user_id = ?', [reportId, userId], (err, report) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (!report) {
        return res.status(404).json({ error: 'Report not found or access denied' });
      }

      // Check if sharing already exists
      db.get(
        'SELECT * FROM shared_access WHERE report_id = ? AND shared_with_email = ?',
        [reportId, sharedWithEmail],
        (err, existing) => {
          if (err) {
            return res.status(500).json({ error: 'Database error' });
          }

          if (existing) {
            return res.status(400).json({ error: 'Report already shared with this user' });
          }

          // Insert sharing record
          db.run(
            `INSERT INTO shared_access (report_id, owner_id, shared_with_email, shared_with_name, permission, expires_at)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
              reportId,
              userId,
              sharedWithEmail,
              sharedWithName || null,
              permission || 'read',
              expiresAt || null
            ],
            function (err) {
              if (err) {
                console.error('Error sharing report:', err);
                return res.status(500).json({ error: 'Failed to share report' });
              }

              res.status(201).json({
                message: 'Report shared successfully',
                shareId: this.lastID
              });
            }
          );
        }
      );
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

const getSharedReportsList = async (req, res) => {
  try {
    const db = await getDatabase();
    const userId = req.user.userId;

    const query = `
      SELECT sa.*, r.original_filename, r.report_type, r.report_date,
             u.email as shared_with_user_email
      FROM shared_access sa
      JOIN reports r ON sa.report_id = r.id
      JOIN users u ON sa.shared_with_email = u.email
      WHERE sa.owner_id = ?
      ORDER BY sa.shared_at DESC
    `;

    db.all(query, [userId], (err, sharedList) => {
      if (err) {
        console.error('Error fetching shared reports list:', err);
        return res.status(500).json({ error: 'Failed to fetch shared reports list' });
      }

      res.json(sharedList);
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

const revokeAccess = async (req, res) => {
  try {
    const db = await getDatabase();
    const shareId = req.params.id;
    const userId = req.user.userId;

    // Verify ownership
    db.get('SELECT * FROM shared_access WHERE id = ? AND owner_id = ?', [shareId, userId], (err, share) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (!share) {
        return res.status(404).json({ error: 'Share not found or access denied' });
      }

      db.run('DELETE FROM shared_access WHERE id = ?', [shareId], function (err) {
        if (err) {
          return res.status(500).json({ error: 'Failed to revoke access' });
        }

        res.json({ message: 'Access revoked successfully' });
      });
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = {
  shareReport,
  getSharedReportsList,
  revokeAccess
};

