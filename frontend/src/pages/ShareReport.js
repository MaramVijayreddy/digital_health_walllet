import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './ShareReport.css';

const ShareReport = () => {
  const { reportId } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sharedList, setSharedList] = useState([]);
  const [shareForm, setShareForm] = useState({
    sharedWithEmail: '',
    sharedWithName: '',
    permission: 'read',
    expiresAt: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchReport();
    fetchSharedList();
  }, [reportId]);

  const fetchReport = async () => {
    try {
      const response = await axios.get(`/api/reports/${reportId}`);
      setReport(response.data);
    } catch (error) {
      console.error('Error fetching report:', error);
      alert('Report not found');
      navigate('/reports');
    } finally {
      setLoading(false);
    }
  };

  const fetchSharedList = async () => {
    try {
      const response = await axios.get('/api/access/shared-list');
      setSharedList(response.data.filter(item => item.report_id === parseInt(reportId)));
    } catch (error) {
      console.error('Error fetching shared list:', error);
    }
  };

  const handleShare = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await axios.post('/api/access/share', {
        reportId: parseInt(reportId),
        ...shareForm
      });
      setSuccess('Report shared successfully');
      setShareForm({
        sharedWithEmail: '',
        sharedWithName: '',
        permission: 'read',
        expiresAt: ''
      });
      fetchSharedList();
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to share report');
    }
  };

  const handleRevoke = async (shareId) => {
    if (!window.confirm('Are you sure you want to revoke access?')) {
      return;
    }

    try {
      await axios.delete(`/api/access/${shareId}`);
      setSuccess('Access revoked successfully');
      fetchSharedList();
    } catch (error) {
      console.error('Error revoking access:', error);
      alert('Failed to revoke access');
    }
  };

  if (loading) {
    return <div className="share-report-page">Loading...</div>;
  }

  if (!report) {
    return null;
  }

  return (
    <div className="share-report-page">
      <h1>Share Report</h1>
      
      <div className="card report-info-card">
        <h3>{report.original_filename}</h3>
        <p><strong>Type:</strong> {report.report_type}</p>
        <p><strong>Date:</strong> {report.report_date}</p>
      </div>

      <div className="card share-form-card">
        <h2>Share with Others</h2>
        <form onSubmit={handleShare}>
          <div className="form-group">
            <label>Email Address *</label>
            <input
              type="email"
              value={shareForm.sharedWithEmail}
              onChange={(e) => setShareForm({ ...shareForm, sharedWithEmail: e.target.value })}
              placeholder="user@example.com"
              required
            />
          </div>
          <div className="form-group">
            <label>Name (Optional)</label>
            <input
              type="text"
              value={shareForm.sharedWithName}
              onChange={(e) => setShareForm({ ...shareForm, sharedWithName: e.target.value })}
              placeholder="John Doe"
            />
          </div>
          <div className="form-group">
            <label>Permission</label>
            <select
              value={shareForm.permission}
              onChange={(e) => setShareForm({ ...shareForm, permission: e.target.value })}
            >
              <option value="read">Read Only</option>
            </select>
          </div>
          <div className="form-group">
            <label>Expires At (Optional)</label>
            <input
              type="datetime-local"
              value={shareForm.expiresAt}
              onChange={(e) => setShareForm({ ...shareForm, expiresAt: e.target.value })}
            />
          </div>
          {error && <div className="error">{error}</div>}
          {success && <div className="success">{success}</div>}
          <button type="submit" className="btn btn-primary">Share Report</button>
        </form>
      </div>

      <div className="card shared-list-card">
        <h2>Shared Access List</h2>
        {sharedList.length > 0 ? (
          <div className="shared-list">
            {sharedList.map((share) => (
              <div key={share.id} className="shared-item">
                <div>
                  <h4>{share.shared_with_name || share.shared_with_user_email || share.shared_with_email}</h4>
                  <p>{share.shared_with_email}</p>
                  <p>Permission: {share.permission} | Shared on: {new Date(share.shared_at).toLocaleString()}</p>
                  {share.expires_at && (
                    <p>Expires: {new Date(share.expires_at).toLocaleString()}</p>
                  )}
                </div>
                <button
                  onClick={() => handleRevoke(share.id)}
                  className="btn btn-danger"
                >
                  Revoke Access
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p>No shared access yet. Share this report using the form above.</p>
        )}
      </div>
    </div>
  );
};

export default ShareReport;

