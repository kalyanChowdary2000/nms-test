import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { deviceApi, Device } from '../services/api';
import './Devices.css';

export default function Devices() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', type: '', description: '' });

  useEffect(() => {
    fetchDevices();
  }, []);

  const fetchDevices = async () => {
    try {
      const response = await deviceApi.getAll();
      setDevices(response.devices || []);
    } catch (error) {
      console.error('Error fetching devices:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await deviceApi.create(formData);
      setFormData({ name: '', type: '', description: '' });
      setShowForm(false);
      fetchDevices();
    } catch (error) {
      console.error('Error creating device:', error);
      alert('Error creating device');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this device?')) return;
    try {
      await deviceApi.delete(id);
      fetchDevices();
    } catch (error) {
      console.error('Error deleting device:', error);
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="devices-page">
      <div className="page-header">
        <h1>Devices</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn btn-primary">
          {showForm ? 'Cancel' : 'Add Device'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="form-card">
          <h2>Create New Device</h2>
          <div className="form-group">
            <label>Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Type</label>
            <input
              type="text"
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>
          <button type="submit" className="btn btn-primary">Create Device</button>
        </form>
      )}

      <div className="card-grid">
        {devices.map((device) => (
          <div key={device._id || device.id} className="card">
            <div className="card-header">
              <h3>{device.name}</h3>
              <span className={`badge ${device.status}`}>{device.status}</span>
            </div>
            <div className="card-body">
              <p><strong>Type:</strong> {device.type || 'N/A'}</p>
              <p><strong>Pins:</strong> {device.pins?.length || 16}</p>
              {device.description && <p>{device.description}</p>}
            </div>
            <div className="card-actions">
              <Link to={`/devices/${device._id || device.id}`} className="btn btn-primary btn-sm">
                View Details
              </Link>
              <button
                onClick={() => handleDelete(device._id || device.id || '')}
                className="btn btn-danger btn-sm"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

