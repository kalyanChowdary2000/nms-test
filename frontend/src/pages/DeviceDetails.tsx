import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { deviceApi, Device, PinHistoryEntry } from '../services/api';
import './DeviceDetails.css';

const HISTORY_LIMIT = 100;
const REFRESH_INTERVAL = 3000; // 3 seconds

export default function DeviceDetails() {
  const { id } = useParams<{ id: string }>();
  const [device, setDevice] = useState<Device | null>(null);
  const [pinHistory, setPinHistory] = useState<PinHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    if (id) {
      fetchDevice();
      fetchPinHistory();
    }
  }, [id]);

  useEffect(() => {
    if (autoRefresh && id) {
      const interval = setInterval(() => {
        fetchPinHistory();
      }, REFRESH_INTERVAL);

      return () => clearInterval(interval);
    }
  }, [autoRefresh, id]);

  const fetchDevice = async () => {
    if (!id) return;
    try {
      const response = await deviceApi.getById(id);
      setDevice(response.device);
    } catch (error) {
      console.error('Error fetching device:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPinHistory = async () => {
    if (!id) return;
    try {
      const response = await deviceApi.getAllPinsHistory(id, HISTORY_LIMIT);
      console.log('Pin history response:', response);
      const history = response.history || [];
      console.log('Pin history entries:', history.length);
      setPinHistory(history);
    } catch (error) {
      console.error('Error fetching pin history:', error);
    }
  };

  const formatTimestamp = (timestamp: string | Date) => {
    const date = typeof timestamp === 'string' ? new Date(timestamp) : timestamp;
    return date.toLocaleString();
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

  if (!device) {
    return <div className="error">Device not found</div>;
  }

  return (
    <div className="device-details">
      <div className="page-header">
        <Link to="/devices" className="btn btn-secondary">← Back to Devices</Link>
        <h1>{device.name}</h1>
      </div>

      <div className="device-info">
        <div className="info-card">
          <h3>Device Information</h3>
          <p><strong>Type:</strong> {device.type || 'N/A'}</p>
          <p><strong>Status:</strong> <span className={`badge ${device.status}`}>{device.status}</span></p>
          <p><strong>Description:</strong> {device.description || 'N/A'}</p>
        </div>
      </div>

      <div className="pins-section">
        <div className="section-header">
          <h2>Pin History</h2>
          <div className="section-controls">
            <label className="toggle-label">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
              />
              Auto Refresh
            </label>
            <button onClick={() => { fetchPinHistory(); }} className="btn btn-secondary btn-sm">
              Refresh Now
            </button>
          </div>
        </div>

        <div className="pins-table-container">
          {pinHistory.length === 0 ? (
            <div className="no-data">
              <p>No pin history available.</p>
              <p style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>
                History entries: {pinHistory.length}. Start the device client to generate history.
              </p>
            </div>
          ) : (
            <>
              <div style={{ marginBottom: '0.5rem', fontSize: '0.9rem', color: '#666' }}>
                Showing {pinHistory.length} history entries
              </div>
              <table className="pins-table">
                <thead>
                  <tr>
                    <th className="sticky-col">Timestamp</th>
                    {Array.from({ length: 8 }, (_, i) => (
                      <th key={i} className="gpio-header">
                        GPIO-{i}
                      </th>
                    ))}
                    {Array.from({ length: 8 }, (_, i) => (
                      <th key={i + 8} className="adc-header">
                        ADC-{i + 8}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {pinHistory.map((entry, index) => (
                    <tr key={`${entry.timestamp}-${index}`}>
                      <td className="timestamp-cell sticky-col">{formatTimestamp(entry.timestamp)}</td>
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
            </>
          )}
        </div>
      </div>
    </div>
  );
}

