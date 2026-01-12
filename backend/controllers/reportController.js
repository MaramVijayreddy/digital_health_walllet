const { getDatabase } = require('../database/initDb');
const path = require('path');
const fs = require('fs');

const uploadReport = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { reportType, reportDate, vitalsData, notes } = req.body;
    const userId = req.user.userId;

    if (!reportType || !reportDate) {
      return res.status(400).json({ error: 'Report type and date are required' });
    }

    const db = await getDatabase();
    const filename = req.file.filename; // Multer already generates unique filename
    const filePath = path.join('uploads', filename); // Relative path for storage

    db.run(
      `INSERT INTO reports (user_id, filename, original_filename, file_path, file_type, report_type, report_date, vitals_data, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        filename,
        req.file.originalname,
        filePath,
        req.file.mimetype,
        reportType,
        reportDate,
        vitalsData || null,
        notes || null
      ],
      function (err) {
        if (err) {
          console.error('Error inserting report:', err);
          return res.status(500).json({ error: 'Failed to save report' });
        }

        res.status(201).json({
          message: 'Report uploaded successfully',
          reportId: this.lastID
        });
      }
    );
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getReports = async (req, res) => {
  try {
    const db = await getDatabase();
    const userId = req.user.userId;
    const { startDate, endDate, reportType, vitalType } = req.query;

    let query = `
      SELECT r.*, u.email as owner_email, u.name as owner_name
      FROM reports r
      JOIN users u ON r.user_id = u.id
      WHERE r.user_id = ?
    `;
    let params = [userId];

    // Add filters
    if (startDate) {
      query += ` AND r.report_date >= ?`;
      params.push(startDate);
    }
    if (endDate) {
      query += ` AND r.report_date <= ?`;
      params.push(endDate);
    }
    if (reportType) {
      query += ` AND r.report_type = ?`;
      params.push(reportType);
    }

    query += ` ORDER BY r.report_date DESC, r.created_at DESC`;

    db.all(query, params, (err, reports) => {
      if (err) {
        console.error('Error fetching reports:', err);
        return res.status(500).json({ error: 'Failed to fetch reports' });
      }

      // Filter by vital type if provided (requires parsing vitals_data JSON)
      let filteredReports = reports;
      if (vitalType) {
        filteredReports = reports.filter(report => {
          if (!report.vitals_data) return false;
          try {
            const vitals = JSON.parse(report.vitals_data);
            return vitals.hasOwnProperty(vitalType);
          } catch (e) {
            return false;
          }
        });
      }

      res.json(filteredReports);
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

const getSharedReports = async (req, res) => {
  try {
    const db = await getDatabase();
    const userEmail = req.user.email;

    const query = `
      SELECT r.*, u.email as owner_email, u.name as owner_name, sa.permission, sa.shared_at
      FROM reports r
      JOIN shared_access sa ON r.id = sa.report_id
      JOIN users u ON r.user_id = u.id
      WHERE sa.shared_with_email = ?
        AND (sa.expires_at IS NULL OR sa.expires_at > datetime('now'))
      ORDER BY r.report_date DESC
    `;

    db.all(query, [userEmail], (err, reports) => {
      if (err) {
        console.error('Error fetching shared reports:', err);
        return res.status(500).json({ error: 'Failed to fetch shared reports' });
      }

      res.json(reports);
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

const getReportById = async (req, res) => {
  try {
    const db = await getDatabase();
    const reportId = req.params.id;
    const userId = req.user.userId;
    const userEmail = req.user.email;

    // Check if user owns the report or has shared access
    db.get(
      `SELECT r.*, u.email as owner_email, u.name as owner_name,
       CASE WHEN r.user_id = ? THEN 'owner'
            WHEN EXISTS (SELECT 1 FROM shared_access WHERE report_id = r.id AND shared_with_email = ?) THEN 'shared'
            ELSE 'none' END as access_type
       FROM reports r
       JOIN users u ON r.user_id = u.id
       WHERE r.id = ?`,
      [userId, userEmail, reportId],
      (err, report) => {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }

        if (!report || report.access_type === 'none') {
          return res.status(404).json({ error: 'Report not found or access denied' });
        }

        res.json(report);
      }
    );
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

const downloadReport = async (req, res) => {
  try {
    const db = await getDatabase();
    const reportId = req.params.id;
    const userId = req.user.userId;
    const userEmail = req.user.email;

    db.get(
      `SELECT r.*, 
       CASE WHEN r.user_id = ? THEN 'owner'
            WHEN EXISTS (SELECT 1 FROM shared_access WHERE report_id = r.id AND shared_with_email = ?) THEN 'shared'
            ELSE 'none' END as access_type
       FROM reports r
       WHERE r.id = ?`,
      [userId, userEmail, reportId],
      (err, report) => {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }

        if (!report || report.access_type === 'none') {
          return res.status(404).json({ error: 'Report not found or access denied' });
        }

        const filePath = path.join(__dirname, '..', report.file_path);
        
        if (!fs.existsSync(filePath)) {
          return res.status(404).json({ error: 'File not found' });
        }

        res.download(filePath, report.original_filename, (err) => {
          if (err) {
            console.error('Download error:', err);
            res.status(500).json({ error: 'Failed to download file' });
          }
        });
      }
    );
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

const deleteReport = async (req, res) => {
  try {
    const db = await getDatabase();
    const reportId = req.params.id;
    const userId = req.user.userId;

    // First get the report to check ownership and file path
    db.get('SELECT * FROM reports WHERE id = ? AND user_id = ?', [reportId, userId], (err, report) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (!report) {
        return res.status(404).json({ error: 'Report not found or access denied' });
      }

      // Delete the file
      const filePath = path.join(__dirname, '..', report.file_path);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }

      // Delete from database
      db.run('DELETE FROM reports WHERE id = ?', [reportId], (err) => {
        if (err) {
          return res.status(500).json({ error: 'Failed to delete report' });
        }

        res.json({ message: 'Report deleted successfully' });
      });
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = {
  uploadReport,
  getReports,
  getSharedReports,
  getReportById,
  downloadReport,
  deleteReport
};

