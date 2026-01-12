import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalReports: 0,
    totalVitals: 0,
    sharedReports: 0
  });
  const [recentReports, setRecentReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [reportsRes, vitalsRes, sharedRes] = await Promise.all([
        axios.get('/api/reports'),
        axios.get('/api/vitals'),
        axios.get('/api/reports/shared')
      ]);

      setStats({
        totalReports: reportsRes.data.length,
        totalVitals: vitalsRes.data.length,
        sharedReports: sharedRes.data.length
      });

      setRecentReports(reportsRes.data.slice(0, 5));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="dashboard">Loading...</div>;
  }

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Reports</h3>
          <p className="stat-number">{stats.totalReports}</p>
          <Link to="/reports" className="stat-link">View Reports →</Link>
        </div>
        <div className="stat-card">
          <h3>Vitals Recorded</h3>
          <p className="stat-number">{stats.totalVitals}</p>
          <Link to="/vitals" className="stat-link">View Vitals →</Link>
        </div>
        <div className="stat-card">
          <h3>Shared Reports</h3>
          <p className="stat-number">{stats.sharedReports}</p>
          <Link to="/shared-reports" className="stat-link">View Shared →</Link>
        </div>
      </div>

      <div className="recent-section">
        <h2>Recent Reports</h2>
        {recentReports.length > 0 ? (
          <div className="reports-list">
            {recentReports.map((report) => (
              <div key={report.id} className="report-item">
                <div>
                  <h4>{report.original_filename}</h4>
                  <p>Type: {report.report_type} | Date: {report.report_date}</p>
                </div>
                <Link to={`/share/${report.id}`} className="btn btn-primary btn-sm">
                  Share
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <p>No reports yet. <Link to="/reports">Upload your first report</Link></p>
        )}
      </div>
    </div>
  );
};

export default Dashboard;

