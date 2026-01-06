import { useState } from 'react';
import { scriptApi, deviceApi, Device } from '../services/api';
import './ScriptPage.css';

export default function ScriptPage() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<string>('');
  const [pinUpdates, setPinUpdates] = useState<Array<{ pinNumber: number; adcValue?: number; gpioValue?: number }>>([]);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const fetchDevices = async () => {
    try {
      const response = await deviceApi.getAll();
      setDevices(response.devices || []);
    } catch (error) {
      console.error('Error fetching devices:', error);
    }
  };

  const handleBulkPinUpdate = async () => {
    if (!selectedDevice) {
      alert('Please select a device');
      return;
    }

    setLoading(true);
    try {
      const updates = Array.from({ length: 16 }, (_, i) => ({
        pinNumber: i,
        adcValue: Math.floor(Math.random() * 4096),
        gpioValue: Math.floor(Math.random() * 2),
      }));

      const response = await scriptApi.updateDevicePins(selectedDevice, updates);
      setResult(response);
      alert(`Updated ${response.totalPins} pins successfully!`);
    } catch (error) {
      console.error('Error updating pins:', error);
      alert('Error updating pins');
    } finally {
      setLoading(false);
    }
  };

  const handleCustomPinUpdate = async () => {
    if (!selectedDevice || pinUpdates.length === 0) {
      alert('Please select a device and add pin updates');
      return;
    }

    setLoading(true);
    try {
      const response = await scriptApi.updateDevicePins(selectedDevice, pinUpdates);
      setResult(response);
      setPinUpdates([]);
      alert('Pins updated successfully!');
    } catch (error) {
      console.error('Error updating pins:', error);
      alert('Error updating pins');
    } finally {
      setLoading(false);
    }
  };

  const addPinUpdate = () => {
    setPinUpdates([...pinUpdates, { pinNumber: 0, adcValue: 0, gpioValue: 0 }]);
  };

  const updatePinUpdate = (index: number, field: string, value: number) => {
    const updated = [...pinUpdates];
    updated[index] = { ...updated[index], [field]: value };
    setPinUpdates(updated);
  };

  return (
    <div className="script-page">
      <h1>Script Tools</h1>

      <div className="script-section">
        <h2>Update Device Pins</h2>
        <div className="form-group">
          <label>Select Device</label>
          <select
            value={selectedDevice}
            onChange={(e) => {
              setSelectedDevice(e.target.value);
              fetchDevices();
            }}
            onFocus={fetchDevices}
          >
            <option value="">Select a device</option>
            {devices.map((device) => (
              <option key={device._id || device.id} value={device._id || device.id}>
                {device.name}
              </option>
            ))}
          </select>
        </div>

        <div className="script-actions">
          <button
            onClick={handleBulkPinUpdate}
            disabled={!selectedDevice || loading}
            className="btn btn-primary"
          >
            Bulk Update All 16 Pins (Random)
          </button>
        </div>

        <div className="custom-updates">
          <h3>Custom Pin Updates</h3>
          <button onClick={addPinUpdate} className="btn btn-secondary">
            Add Pin Update
          </button>

          {pinUpdates.map((update, index) => (
            <div key={index} className="pin-update-row">
              <input
                type="number"
                placeholder="Pin Number (0-15)"
                min="0"
                max="15"
                value={update.pinNumber}
                onChange={(e) => updatePinUpdate(index, 'pinNumber', parseInt(e.target.value) || 0)}
              />
              <input
                type="number"
                placeholder="ADC Value (0-4095)"
                min="0"
                max="4095"
                value={update.adcValue || ''}
                onChange={(e) => updatePinUpdate(index, 'adcValue', parseInt(e.target.value) || 0)}
              />
              <input
                type="number"
                placeholder="GPIO Value (0-1)"
                min="0"
                max="1"
                value={update.gpioValue || ''}
                onChange={(e) => updatePinUpdate(index, 'gpioValue', parseInt(e.target.value) || 0)}
              />
              <button
                onClick={() => setPinUpdates(pinUpdates.filter((_, i) => i !== index))}
                className="btn btn-danger btn-sm"
              >
                Remove
              </button>
            </div>
          ))}

          {pinUpdates.length > 0 && (
            <button
              onClick={handleCustomPinUpdate}
              disabled={loading}
              className="btn btn-primary"
            >
              Update Selected Pins
            </button>
          )}
        </div>

        {result && (
          <div className="result">
            <h3>Result</h3>
            <pre>{JSON.stringify(result, null, 2)}</pre>
          </div>
        )}
      </div>
    </div>
  );
}

