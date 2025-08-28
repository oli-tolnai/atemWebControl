import React, { useState } from 'react'
import { Button } from '../components/ui/Button'

interface SettingsPageProps {
  atemState: any
  onAddDevice: (device: { id: string; name: string; ip: string; port?: number }) => void
  onRemoveDevice: (deviceId: string) => void
  onSetActiveDevice: (deviceId: string) => void
}

const SettingsPage: React.FC<SettingsPageProps> = ({
  atemState,
  onAddDevice,
  onRemoveDevice,
  onSetActiveDevice
}) => {
  const [showAddForm, setShowAddForm] = useState(false)
  const [newDevice, setNewDevice] = useState({
    id: '',
    name: '',
    ip: '',
    port: 9910
  })

  const handleAddDevice = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newDevice.id || !newDevice.name || !newDevice.ip) {
      alert('Please fill in all required fields')
      return
    }

    onAddDevice(newDevice)
    setNewDevice({ id: '', name: '', ip: '', port: 9910 })
    setShowAddForm(false)
  }

  const devices = Object.entries(atemState.devices || {})

  return (
    <div className="p-6 space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Settings</h2>
        <p className="text-sm text-gray-600">Manage your ATEM devices</p>
      </div>

      {/* Add Device Section */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900">ATEM Devices</h3>
          <Button
            variant="default"
            onClick={() => setShowAddForm(!showAddForm)}
          >
            {showAddForm ? 'Cancel' : 'Add Device'}
          </Button>
        </div>

        {showAddForm && (
          <form onSubmit={handleAddDevice} className="space-y-4 mb-6 p-4 bg-gray-50 rounded-lg">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Device ID
                </label>
                <input
                  type="text"
                  value={newDevice.id}
                  onChange={(e) => setNewDevice({ ...newDevice, id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., atem-studio-1"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Display Name
                </label>
                <input
                  type="text"
                  value={newDevice.name}
                  onChange={(e) => setNewDevice({ ...newDevice, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., ATEM Studio 4K"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  IP Address
                </label>
                <input
                  type="text"
                  value={newDevice.ip}
                  onChange={(e) => setNewDevice({ ...newDevice, ip: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., 192.168.1.100"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Port
                </label>
                <input
                  type="number"
                  value={newDevice.port}
                  onChange={(e) => setNewDevice({ ...newDevice, port: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="1"
                  max="65535"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-2">
              <Button type="submit" variant="default">
                Add Device
              </Button>
            </div>
          </form>
        )}

        {/* Device List */}
        <div className="space-y-3">
          {devices.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No devices configured. Add your first ATEM device to get started.
            </p>
          ) : (
            devices.map(([deviceId, device]: [string, any]) => (
              <div
                key={deviceId}
                className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                  atemState.activeDeviceId === deviceId
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div
                      className={`w-3 h-3 rounded-full ${
                        device.state?.connected ? 'bg-green-500' : 'bg-red-500'
                      }`}
                    ></div>
                    <div>
                      <h4 className="font-medium text-gray-900">{device.config?.name}</h4>
                      <p className="text-sm text-gray-600">
                        {device.config?.ip}:{device.config?.port}
                        {atemState.activeDeviceId === deviceId && (
                          <span className="ml-2 text-blue-600 font-medium">(Active)</span>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    {atemState.activeDeviceId !== deviceId && (
                      <Button
                        variant="default"
                        size="sm"
                        onClick={() => onSetActiveDevice(deviceId)}
                      >
                        Set Active
                      </Button>
                    )}
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => {
                        if (confirm(`Are you sure you want to remove ${device.config?.name}?`)) {
                          onRemoveDevice(deviceId)
                        }
                      }}
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Connection Status */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Connection Status</h3>
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-600">WebSocket Connection:</span>
            <span className={`font-medium ${
              atemState.connected ? 'text-green-600' : 'text-red-600'
            }`}>
              {atemState.connected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Total Devices:</span>
            <span className="font-medium">{devices.length}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Connected Devices:</span>
            <span className="font-medium">
              {devices.filter(([, device]: [string, any]) => device.state?.connected).length}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SettingsPage
