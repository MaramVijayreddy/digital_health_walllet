import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './Vitals.css';

const Vitals = () => {
  const [vitals, setVitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedVitalType, setSelectedVitalType] = useState('');
  const [chartData, setChartData] = useState([]);
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    vitalType: ''
  });
  const [formData, setFormData] = useState({
    vitalType: '',
    value: '',
    unit: '',
    recordedAt: new Date().toISOString().split('T')[0],
    notes: ''
  });
  const [error, setError] = useState('');

  useEffect(() => {
    fetchVitals();
  }, [filters]);

  useEffect(() => {
    if (selectedVitalType) {
      fetchVitalTrends(selectedVitalType);
    }
  }, [selectedVitalType, filters]);

  const fetchVitals = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);
      if (filters.vitalType) params.append('vitalType', filters.vitalType);

      const response = await axios.get(`/api/vitals?${params.toString()}`);
      setVitals(response.data);
    } catch (error) {
      console.error('Error fetching vitals:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchVitalTrends = async (vitalType) => {
    try {
      const params = new URLSearchParams({ vitalType });
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);

      const response = await axios.get(`/api/vitals/trends?${params.toString()}`);
      
      const formattedData = response.data.map(item => ({
        date: new Date(item.recorded_at).toLocaleDateString(),
        value: item.value,
        unit: item.unit || ''
      }));
      
      setChartData(formattedData);
    } catch (error) {
      console.error('Error fetching vital trends:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      await axios.post('/api/vitals', {
        ...formData,
        value: parseFloat(formData.value),
        recordedAt: new Date(formData.recordedAt).toISOString()
      });

      setFormData({
        vitalType: '',
        value: '',
        unit: '',
        recordedAt: new Date().toISOString().split('T')[0],
        notes: ''
      });
      setShowAddForm(false);
      fetchVitals();
      if (selectedVitalType === formData.vitalType) {
        fetchVitalTrends(formData.vitalType);
      }
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to add vital');
    }
  };

  const handleDelete = async (vitalId) => {
    if (!window.confirm('Are you sure you want to delete this vital record?')) {
      return;
    }

    try {
      await axios.delete(`/api/vitals/${vitalId}`);
      fetchVitals();
      if (selectedVitalType) {
        fetchVitalTrends(selectedVitalType);
      }
    } catch (error) {
      console.error('Error deleting vital:', error);
      alert('Failed to delete vital');
    }
  };

  const getVitalTypes = () => {
    return [...new Set(vitals.map(v => v.vital_type))];
  };

  if (loading) {
    return <div className="vitals-page">Loading...</div>;
  }

  return (
    <div className="vitals-page">
      <div className="page-header">
        <h1>Vitals Tracking</h1>
        <button onClick={() => setShowAddForm(!showAddForm)} className="btn btn-primary">
          {showAddForm ? 'Cancel' : 'Add Vital'}
        </button>
      </div>

      {showAddForm && (
        <div className="card">
          <h2>Add Vital Reading</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Vital Type *</label>
              <input
                type="text"
                value={formData.vitalType}
                onChange={(e) => setFormData({ ...formData, vitalType: e.target.value })}
                placeholder="e.g., BP, Sugar, HeartRate"
                required
              />
            </div>
            <div className="form-group">
              <label>Value *</label>
              <input
                type="number"
                step="0.01"
                value={formData.value}
                onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Unit</label>
              <input
                type="text"
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                placeholder="e.g., mmHg, mg/dL, bpm"
              />
            </div>
            <div className="form-group">
              <label>Recorded Date *</label>
              <input
                type="datetime-local"
                value={formData.recordedAt}
                onChange={(e) => setFormData({ ...formData, recordedAt: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Notes</label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>
            {error && <div className="error">{error}</div>}
            <button type="submit" className="btn btn-primary">Add Vital</button>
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
            <label>Vital Type</label>
            <select
              value={filters.vitalType}
              onChange={(e) => setFilters({ ...filters, vitalType: e.target.value })}
            >
              <option value="">All Types</option>
              {getVitalTypes().map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
        </div>
        <button
          onClick={() => setFilters({ startDate: '', endDate: '', vitalType: '' })}
          className="btn btn-secondary"
        >
          Clear Filters
        </button>
      </div>

      {vitals.length > 0 && (
        <div className="card chart-card">
          <h3>Vital Trends</h3>
          <div className="form-group">
            <label>Select Vital Type for Chart</label>
            <select
              value={selectedVitalType}
              onChange={(e) => setSelectedVitalType(e.target.value)}
            >
              <option value="">Select vital type</option>
              {getVitalTypes().map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
          {chartData.length > 0 && selectedVitalType && (
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="value" stroke="#007bff" name={selectedVitalType} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      )}

      <div className="vitals-list">
        <h2>Vital Records</h2>
        {vitals.length > 0 ? (
          <div className="vitals-grid">
            {vitals.map((vital) => (
              <div key={vital.id} className="vital-card">
                <h4>{vital.vital_type}</h4>
                <p className="vital-value">
                  {vital.value} {vital.unit}
                </p>
                <p className="vital-date">{new Date(vital.recorded_at).toLocaleString()}</p>
                {vital.notes && <p className="vital-notes">{vital.notes}</p>}
                <button
                  onClick={() => handleDelete(vital.id)}
                  className="btn btn-danger btn-sm"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="card">
            <p>No vitals recorded yet. Add your first vital reading to get started.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Vitals;

