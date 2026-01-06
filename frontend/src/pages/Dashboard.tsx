import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { userApi, deviceApi, User, Device } from '../services/api';
import './Dashboard.css';

export default function Dashboard() {
  const [users, setUsers] = useState<User[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [usersRes, devicesRes] = await Promise.all([
        userApi.getAll(),
        deviceApi.getAll(),
      ]);
      setUsers(usersRes.users || []);
      setDevices(devicesRes.devices || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <div className="stats">
          <div className="stat-card">
            <h3>Total Users</h3>
            <p className="stat-number">{users.length}</p>
          </div>
          <div className="stat-card">
            <h3>Total Devices</h3>
            <p className="stat-number">{devices.length}</p>
          </div>
          <div className="stat-card">
            <h3>Active Devices</h3>
            <p className="stat-number">
              {devices.filter((d) => d.status === 'active').length}
            </p>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <section className="dashboard-section">
          <div className="section-header">
            <h2>Recent Users</h2>
            <Link to="/users" className="view-all">View All</Link>
          </div>
          <div className="card-grid">
            {users.slice(0, 4).map((user) => (
              <div key={user._id || user.id} className="card">
                <h3>{user.name}</h3>
                <p>{user.email}</p>
                <span className={`badge ${user.isActive ? 'active' : 'inactive'}`}>
                  {user.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="dashboard-section">
          <div className="section-header">
            <h2>Recent Devices</h2>
            <Link to="/devices" className="view-all">View All</Link>
          </div>
          <div className="card-grid">
            {devices.slice(0, 4).map((device) => (
              <Link
                key={device._id || device.id}
                to={`/devices/${device._id || device.id}`}
                className="card"
              >
                <h3>{device.name}</h3>
                <p>Type: {device.type || 'N/A'}</p>
                <span className={`badge ${device.status}`}>{device.status}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

