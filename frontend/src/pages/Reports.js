import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './Reports.css';

const Reports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    reportType: '',
    vitalType: ''
  });
  const [uploadForm, setUploadForm] = useState({
    file: null,
    reportType: '',
    reportDate: '',
    vitalsData: '',
    notes: ''
  });
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  useEffect(() => {
    fetchReports();
  }, [filters]);

  const fetchReports = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);
      if (filters.reportType) params.append('reportType', filters.reportType);
      if (filters.vitalType) params.append('vitalType', filters.vitalType);

      const response = await axios.get(`/api/reports?${params.toString()}`);
      setReports(response.data);
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    setUploadForm({ ...uploadForm, file: e.target.files[0] });
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    setUploadError('');
    
    if (!uploadForm.file || !uploadForm.reportType || !uploadForm.reportDate) {
      setUploadError('Please fill in all required fields');
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', uploadForm.file);
      formData.append('reportType', uploadForm.reportType);
      formData.append('reportDate', uploadForm.reportDate);
      if (uploadForm.vitalsData) formData.append('vitalsData', uploadForm.vitalsData);
      if (uploadForm.notes) formData.append('notes', uploadForm.notes);

      await axios.post('/api/reports/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setUploadForm({
        file: null,
        reportType: '',
        reportDate: '',
        vitalsData: '',
        notes: ''
      });
      setShowUpload(false);
      fetchReports();
    } catch (error) {
      setUploadError(error.response?.data?.error || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (reportId, filename) => {
    try {
      const response = await axios.get(`/api/reports/${reportId}/download`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Error downloading report:', error);
      alert('Failed to download report');
    }
  };

  const handleDelete = async (reportId) => {
    if (!window.confirm('Are you sure you want to delete this report?')) {
      return;
    }

    try {
      await axios.delete(`/api/reports/${reportId}`);
      fetchReports();
    } catch (error) {
      console.error('Error deleting report:', error);
      alert('Failed to delete report');
    }
  };

  if (loading) {
    return <div className="reports-page">Loading...</div>;
  }

  return (
    <div className="reports-page">
      <div className="page-header">
        <h1>Medical Reports</h1>
        <button onClick={() => setShowUpload(!showUpload)} className="btn btn-primary">
          {showUpload ? 'Cancel' : 'Upload Report'}
        </button>
      </div>

      {showUpload && (
        <div className="card upload-form-card">
          <h2>Upload Report</h2>
          <form onSubmit={handleUpload}>
            <div className="form-group">
              <label>File (PDF/Image)</label>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.gif"
                onChange={handleFileChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Report Type *</label>
              <select
                value={uploadForm.reportType}
                onChange={(e) => setUploadForm({ ...uploadForm, reportType: e.target.value })}
                required
              >
                <option value="">Select type</option>
                <option value="Blood Test">Blood Test</option>
                <option value="X-Ray">X-Ray</option>
                <option value="MRI">MRI</option>
                <option value="CT Scan">CT Scan</option>
                <option value="Ultrasound">Ultrasound</option>
                <option value="ECG">ECG</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label>Report Date *</label>
              <input
                type="date"
                value={uploadForm.reportDate}
                onChange={(e) => setUploadForm({ ...uploadForm, reportDate: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Vitals Data (JSON format, optional)</label>
              <textarea
                value={uploadForm.vitalsData}
                onChange={(e) => setUploadForm({ ...uploadForm, vitalsData: e.target.value })}
                placeholder='{"BP": "120/80", "Sugar": "90", "HeartRate": "72"}'
              />
            </div>
            <div className="form-group">
              <label>Notes (optional)</label>
              <textarea
                value={uploadForm.notes}
                onChange={(e) => setUploadForm({ ...uploadForm, notes: e.target.value })}
              />
            </div>
            {uploadError && <div className="error">{uploadError}</div>}
            <button type="submit" className="btn btn-primary" disabled={uploading}>
              {uploading ? 'Uploading...' : 'Upload'}
            </button>
          </form>
        </div>
      )}

      <div className="card filters-card">
        <h3>Filters</h3>
        <div className="filters-grid">
          <div className="form-group">
            <label>Start Date</label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>End Date</label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Report Type</label>
            <select
              value={filters.reportType}
              onChange={(e) => setFilters({ ...filters, reportType: e.target.value })}
            >
              <option value="">All Types</option>
              <option value="Blood Test">Blood Test</option>
              <option value="X-Ray">X-Ray</option>
              <option value="MRI">MRI</option>
              <option value="CT Scan">CT Scan</option>
              <option value="Ultrasound">Ultrasound</option>
              <option value="ECG">ECG</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div className="form-group">
            <label>Vital Type</label>
            <input
              type="text"
              value={filters.vitalType}
              onChange={(e) => setFilters({ ...filters, vitalType: e.target.value })}
              placeholder="e.g., BP, Sugar"
            />
          </div>
        </div>
        <button
          onClick={() => setFilters({ startDate: '', endDate: '', reportType: '', vitalType: '' })}
          className="btn btn-secondary"
        >
          Clear Filters
        </button>
      </div>

      <div className="reports-list">
        {reports.length > 0 ? (
          reports.map((report) => (
            <div key={report.id} className="report-card">
              <div className="report-info">
                <h3>{report.original_filename}</h3>
                <p><strong>Type:</strong> {report.report_type}</p>
                <p><strong>Date:</strong> {report.report_date}</p>
                {report.notes && <p><strong>Notes:</strong> {report.notes}</p>}
                {report.vitals_data && (
                  <p><strong>Vitals:</strong> {report.vitals_data}</p>
                )}
              </div>
              <div className="report-actions">
                <button
                  onClick={() => handleDownload(report.id, report.original_filename)}
                  className="btn btn-primary"
                >
                  Download
                </button>
                <Link to={`/share/${report.id}`} className="btn btn-success">
                  Share
                </Link>
                <button
                  onClick={() => handleDelete(report.id)}
                  className="btn btn-danger"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="card">
            <p>No reports found. Upload your first report to get started.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;

