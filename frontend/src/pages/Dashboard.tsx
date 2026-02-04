import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { userApi, deviceApi, User, Device, DevicePin, PinHistoryEntry } from '../services/api';
import './Dashboard.css';

const REFRESH_INTERVAL = 3000; // 3 seconds
const HISTORY_LIMIT = 100; // Limit history entries per device

export default function Dashboard() {
  const [users, setUsers] = useState<User[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [devicePins, setDevicePins] = useState<Record<string, DevicePin[]>>({});
  const [pinHistory, setPinHistory] = useState<Record<string, PinHistoryEntry[]>>({});
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [selectedDevice, setSelectedDevice] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(() => {
        fetchData();
      }, REFRESH_INTERVAL);

      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  const fetchData = async () => {
    try {
      const [usersRes, devicesRes] = await Promise.all([
        userApi.getAll(),
        deviceApi.getAll(),
      ]);
      setUsers(usersRes.users || []);
      const devicesList = devicesRes.devices || [];
      setDevices(devicesList);

      // Fetch pins for all devices
      const pinsPromises = devicesList.map(async (device: Device) => {
        const deviceId = device._id || device.id;
        if (deviceId) {
          try {
            const pinsRes = await deviceApi.getAllPins(deviceId);
            return { deviceId, pins: pinsRes.pins || [] };
          } catch (error) {
            console.error(`Error fetching pins for device ${deviceId}:`, error);
            return { deviceId, pins: [] };
          }
        }
        return { deviceId: '', pins: [] };
      });

      const pinsResults = await Promise.all(pinsPromises);
      const pinsMap: Record<string, DevicePin[]> = {};
      pinsResults.forEach(({ deviceId, pins }) => {
        if (deviceId) {
          pinsMap[deviceId] = pins;
        }
      });
      setDevicePins(pinsMap);

      // Fetch pin history for all devices
      const historyPromises = devicesList.map(async (device: Device) => {
        const deviceId = device._id || device.id;
        if (deviceId) {
          try {
            const historyRes = await deviceApi.getAllPinsHistory(deviceId, HISTORY_LIMIT);
            return { deviceId, history: historyRes.history || [] };
          } catch (error) {
            console.error(`Error fetching history for device ${deviceId}:`, error);
            return { deviceId, history: [] };
          }
        }
        return { deviceId: '', history: [] };
      });

      const historyResults = await Promise.all(historyPromises);
      const historyMap: Record<string, PinHistoryEntry[]> = {};
      historyResults.forEach(({ deviceId, history }) => {
        if (deviceId) {
          historyMap[deviceId] = history;
        }
      });
      setPinHistory(historyMap);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getGpioPins = (pins: DevicePin[]) => {
    return pins.filter((p) => p.pinNumber < 8);
  };

  const getAdcPins = (pins: DevicePin[]) => {
    return pins.filter((p) => p.pinNumber >= 8);
  };

  const formatTimestamp = (timestamp: string | Date) => {
    const date = typeof timestamp === 'string' ? new Date(timestamp) : timestamp;
    return date.toLocaleString();
  };

  const getFilteredHistory = () => {
    if (!selectedDevice) {
      // Show all history from all devices
      const allHistory: Array<PinHistoryEntry & { deviceId: string; deviceName: string }> = [];
      devices.forEach((device) => {
        const deviceId = device._id || device.id || '';
        const history = pinHistory[deviceId] || [];
        history.forEach((entry) => {
          allHistory.push({ ...entry, deviceId, deviceName: device.name });
        });
      });
      return allHistory.sort((a, b) => {
        const timeA = new Date(a.timestamp).getTime();
        const timeB = new Date(b.timestamp).getTime();
        return timeB - timeA; // Newest first
      });
    } else {
      // Show history for selected device only
      const history = pinHistory[selectedDevice] || [];
      return history.map((entry) => ({
        ...entry,
        deviceId: selectedDevice,
        deviceName: devices.find((d) => (d._id || d.id) === selectedDevice)?.name || 'Unknown',
      }));
    }
  };

  const getPinValue = (entry: PinHistoryEntry, pinNumber: number) => {
    const pin = entry.pins?.find((p) => p.pinNumber === pinNumber);
    if (!pin) return '-';
    // For GPIO pins (0-7), show GPIO value; for ADC pins (8-15), show ADC value
    if (pinNumber < 8) {
      return pin.gpioValue !== undefined ? pin.gpioValue : '-';
    } else {
      return pin.adcValue !== undefined ? pin.adcValue : '-';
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

        <section className="dashboard-section">
          <div className="section-header">
            <h2>Device Pin Monitoring</h2>
            <div className="section-controls">
              <label className="toggle-label">
                <input
                  type="checkbox"
                  checked={autoRefresh}
                  onChange={(e) => setAutoRefresh(e.target.checked)}
                />
                Auto Refresh
              </label>
              <button onClick={fetchData} className="btn btn-secondary btn-sm">
                Refresh Now
              </button>
            </div>
          </div>
          {devices.length === 0 ? (
            <p className="no-data">No devices found. Start the device client to create devices.</p>
          ) : (
            <div className="devices-pins-grid">
              {devices.map((device) => {
                const deviceId = device._id || device.id || '';
                const pins = devicePins[deviceId] || [];
                const gpioPins = getGpioPins(pins);
                const adcPins = getAdcPins(pins);

                return (
                  <div key={deviceId} className="device-pins-card">
                    <div className="device-pins-header">
                      <h3>{device.name}</h3>
                      <span className={`badge ${device.status}`}>{device.status}</span>
                    </div>
                    <div className="pins-container">
                      <div className="pins-group">
                        <h4>GPIO Pins (0-7)</h4>
                        <div className="pins-grid">
                          {gpioPins.length > 0 ? (
                            gpioPins.map((pin) => (
                              <div key={pin.pinNumber} className="pin-item">
                                <span className="pin-number">Pin {pin.pinNumber}</span>
                                <span className="pin-value gpio">
                                  {pin.gpioValue ?? '-'}
                                </span>
                              </div>
                            ))
                          ) : (
                            <p className="no-pins">No GPIO pins data</p>
                          )}
                        </div>
                      </div>
                      <div className="pins-group">
                        <h4>ADC Pins (8-15)</h4>
                        <div className="pins-grid">
                          {adcPins.length > 0 ? (
                            adcPins.map((pin) => (
                              <div key={pin.pinNumber} className="pin-item">
                                <span className="pin-number">Pin {pin.pinNumber}</span>
                                <span className="pin-value adc">
                                  {pin.adcValue ?? '-'}
                                </span>
                              </div>
                            ))
                          ) : (
                            <p className="no-pins">No ADC pins data</p>
                          )}
                        </div>
                      </div>
                    </div>
                    <Link to={`/devices/${deviceId}`} className="view-details-link">
                      View Full Details →
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="dashboard-section">
          <div className="section-header">
            <h2>Pin Update History</h2>
            <div className="section-controls">
              <select
                value={selectedDevice || ''}
                onChange={(e) => setSelectedDevice(e.target.value || null)}
                className="device-select"
              >
                <option value="">All Devices</option>
                {devices.map((device) => (
                  <option key={device._id || device.id} value={device._id || device.id}>
                    {device.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="history-table-container">
            {getFilteredHistory().length === 0 ? (
              <p className="no-data">No pin history available. Start the device client to generate history.</p>
            ) : (
              <table className="history-table">
                <thead>
                  <tr>
                    <th className="sticky-col">Timestamp</th>
                    {!selectedDevice && <th className="sticky-col">Device</th>}
                    {Array.from({ length: 16 }, (_, i) => (
                      <th key={i} className={i < 8 ? 'gpio-header' : 'adc-header'}>
                        Pin {i}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {getFilteredHistory().map((entry, index) => (
                    <tr key={`${entry.deviceId}-${entry.timestamp}-${index}`}>
                      <td className="timestamp-cell sticky-col">{formatTimestamp(entry.timestamp)}</td>
                      {!selectedDevice && <td className="sticky-col">{entry.deviceName}</td>}
                      {Array.from({ length: 16 }, (_, i) => {
                        const value = getPinValue(entry, i);
                        return (
                          <td
                            key={i}
                            className={i < 8 ? 'gpio-cell' : 'adc-cell'}
                          >
                            {value}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

