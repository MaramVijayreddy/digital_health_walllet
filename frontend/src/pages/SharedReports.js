import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './SharedReports.css';

const SharedReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSharedReports();
  }, []);

  const fetchSharedReports = async () => {
    try {
      const response = await axios.get('/api/reports/shared');
      setReports(response.data);
    } catch (error) {
      console.error('Error fetching shared reports:', error);
    } finally {
      setLoading(false);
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

  if (loading) {
    return <div className="shared-reports-page">Loading...</div>;
  }

  return (
    <div className="shared-reports-page">
      <h1>Shared Reports</h1>
      <p className="page-description">Reports shared with you by others</p>

      {reports.length > 0 ? (
        <div className="reports-list">
          {reports.map((report) => (
            <div key={report.id} className="report-card">
              <div className="report-info">
                <h3>{report.original_filename}</h3>
                <p><strong>Owner:</strong> {report.owner_name} ({report.owner_email})</p>
                <p><strong>Type:</strong> {report.report_type}</p>
                <p><strong>Date:</strong> {report.report_date}</p>
                <p><strong>Shared on:</strong> {new Date(report.shared_at).toLocaleString()}</p>
                {report.notes && <p><strong>Notes:</strong> {report.notes}</p>}
              </div>
              <div className="report-actions">
                <button
                  onClick={() => handleDownload(report.id, report.original_filename)}
                  className="btn btn-primary"
                >
                  Download
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card">
          <p>No reports have been shared with you yet.</p>
        </div>
      )}
    </div>
  );
};

export default SharedReports;

