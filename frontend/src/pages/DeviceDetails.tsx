import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { deviceApi, scriptApi, Device, DevicePin } from '../services/api';
import './DeviceDetails.css';

export default function DeviceDetails() {
  const { id } = useParams<{ id: string }>();
  const [device, setDevice] = useState<Device | null>(null);
  const [pins, setPins] = useState<DevicePin[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingPin, setEditingPin] = useState<number | null>(null);
  const [pinForm, setPinForm] = useState({ adcValue: 0, gpioValue: 0, mode: 'input' });

  useEffect(() => {
    if (id) {
      fetchDevice();
      fetchPins();
    }
  }, [id]);

  const fetchDevice = async () => {
    if (!id) return;
    try {
      const response = await deviceApi.getById(id);
      setDevice(response.device);
    } catch (error) {
      console.error('Error fetching device:', error);
    }
  };

  const fetchPins = async () => {
    if (!id) return;
    try {
      const response = await deviceApi.getAllPins(id);
      setPins(response.pins || []);
    } catch (error) {
      console.error('Error fetching pins:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePinUpdate = async (pinNumber: number) => {
    if (!id) return;
    try {
      await deviceApi.updatePin(id, { pinNumber, ...pinForm });
      setEditingPin(null);
      fetchPins();
    } catch (error) {
      console.error('Error updating pin:', error);
      alert('Error updating pin');
    }
  };

  const handleBulkUpdate = async () => {
    if (!id) return;
    const updates = pins.map((pin) => ({
      pinNumber: pin.pinNumber,
      adcValue: Math.floor(Math.random() * 4096),
      gpioValue: Math.floor(Math.random() * 2),
    }));

    try {
      await scriptApi.updateDevicePins(id, updates);
      fetchPins();
      alert('Pins updated successfully!');
    } catch (error) {
      console.error('Error bulk updating pins:', error);
      alert('Error updating pins');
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
          <h2>Pin Configuration (16 Pins)</h2>
          <button onClick={handleBulkUpdate} className="btn btn-primary">
            Bulk Update (Random Values)
          </button>
        </div>

        <div className="pins-grid">
          {pins.map((pin) => (
            <div key={pin.pinNumber} className="pin-card">
              <h4>Pin {pin.pinNumber}</h4>
              {editingPin === pin.pinNumber ? (
                <div className="pin-form">
                  <div className="form-group">
                    <label>ADC Value (0-4095)</label>
                    <input
                      type="number"
                      min="0"
                      max="4095"
                      value={pinForm.adcValue}
                      onChange={(e) => setPinForm({ ...pinForm, adcValue: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="form-group">
                    <label>GPIO Value (0-1)</label>
                    <input
                      type="number"
                      min="0"
                      max="1"
                      value={pinForm.gpioValue}
                      onChange={(e) => setPinForm({ ...pinForm, gpioValue: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Mode</label>
                    <select
                      value={pinForm.mode}
                      onChange={(e) => setPinForm({ ...pinForm, mode: e.target.value })}
                    >
                      <option value="input">Input</option>
                      <option value="output">Output</option>
                    </select>
                  </div>
                  <div className="pin-actions">
                    <button
                      onClick={() => handlePinUpdate(pin.pinNumber)}
                      className="btn btn-primary btn-sm"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditingPin(null)}
                      className="btn btn-secondary btn-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="pin-values">
                    <p><strong>ADC:</strong> {pin.adcValue ?? 0}</p>
                    <p><strong>GPIO:</strong> {pin.gpioValue ?? 0}</p>
                    <p><strong>Mode:</strong> {pin.mode}</p>
                  </div>
                  <button
                    onClick={() => {
                      setEditingPin(pin.pinNumber);
                      setPinForm({
                        adcValue: pin.adcValue ?? 0,
                        gpioValue: pin.gpioValue ?? 0,
                        mode: pin.mode,
                      });
                    }}
                    className="btn btn-primary btn-sm"
                  >
                    Edit
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

