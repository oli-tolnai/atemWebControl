import React, { useState } from 'react'
import { useSocket } from './hooks/useSocket'
import { Button } from './components/ui/Button'

// Import pages
import SwitcherPage from './pages/SwitcherPage'
import AudioPage from './pages/AudioPage'
import MediaPage from './pages/MediaPage'
import MacrosPage from './pages/MacrosPage'
import SettingsPage from './pages/SettingsPage'

type TabType = 'switcher' | 'audio' | 'media' | 'macros' | 'settings'

const App: React.FC = () => {
  const { connected, atemState, emit } = useSocket()
  const [activeTab, setActiveTab] = useState<TabType>('switcher')

  // WebSocket command handlers
  const handleProgramChange = (input: number) => {
    emit('switcher:program', input)
  }

  const handlePreviewChange = (input: number) => {
    emit('switcher:preview', input)
  }

  const handleCut = () => {
    emit('switcher:cut')
  }

  const handleAuto = () => {
    emit('switcher:auto')
  }

  const handleFadeToBlack = () => {
    emit('switcher:fadeToBlack')
  }

  const handleAudioGainChange = (input: number, gain: number) => {
    emit('audio:gain', { input, gain })
  }

  const handleAudioMixOptionChange = (input: number, mixOption: string) => {
    emit('audio:mixOption', { input, mixOption })
  }

  const handleRunMacro = (macroIndex: number) => {
    emit('macro:run', macroIndex)
  }

  const handleStopMacro = () => {
    emit('macro:stop')
  }

  const handleUploadMedia = async (slot: number, file: File, name: string) => {
    const formData = new FormData()
    formData.append('image', file)
    formData.append('name', name)

    try {
      const response = await fetch(`/api/media/upload/${slot}`, {
        method: 'POST',
        body: formData
      })
      
      if (!response.ok) {
        throw new Error('Upload failed')
      }
      
      console.log('Media uploaded successfully')
    } catch (error) {
      console.error('Media upload error:', error)
    }
  }

  const handleClearMediaSlot = async (slot: number) => {
    try {
      const response = await fetch(`/api/media/slot/${slot}`, {
        method: 'DELETE'
      })
      
      if (!response.ok) {
        throw new Error('Clear failed')
      }
      
      console.log('Media slot cleared successfully')
    } catch (error) {
      console.error('Media clear error:', error)
    }
  }

  const handleAddDevice = async (device: { id: string; name: string; ip: string; port?: number }) => {
    try {
      const response = await fetch('/api/devices', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(device)
      })
      
      if (!response.ok) {
        throw new Error('Failed to add device')
      }
      
      console.log('Device added successfully')
    } catch (error) {
      console.error('Add device error:', error)
    }
  }

  const handleRemoveDevice = async (deviceId: string) => {
    try {
      const response = await fetch(`/api/devices/${deviceId}`, {
        method: 'DELETE'
      })
      
      if (!response.ok) {
        throw new Error('Failed to remove device')
      }
      
      console.log('Device removed successfully')
    } catch (error) {
      console.error('Remove device error:', error)
    }
  }

  const handleSetActiveDevice = (deviceId: string) => {
    emit('device:setActive', deviceId)
  }

  const tabs = [
    { id: 'switcher', label: 'Switcher', icon: '🎬' },
    { id: 'audio', label: 'Audio', icon: '🎵' },
    { id: 'media', label: 'Media', icon: '🖼️' },
    { id: 'macros', label: 'Macros', icon: '⚡' },
    { id: 'settings', label: 'Settings', icon: '⚙️' }
  ]

  const renderContent = () => {
    switch (activeTab) {
      case 'switcher':
        return (
          <SwitcherPage
            atemState={atemState}
            onProgramChange={handleProgramChange}
            onPreviewChange={handlePreviewChange}
            onCut={handleCut}
            onAuto={handleAuto}
            onFadeToBlack={handleFadeToBlack}
          />
        )
      case 'audio':
        return (
          <AudioPage
            atemState={atemState}
            onAudioGainChange={handleAudioGainChange}
            onAudioMixOptionChange={handleAudioMixOptionChange}
          />
        )
      case 'media':
        return (
          <MediaPage
            atemState={atemState}
            onUploadMedia={handleUploadMedia}
            onClearMediaSlot={handleClearMediaSlot}
          />
        )
      case 'macros':
        return (
          <MacrosPage
            atemState={atemState}
            onRunMacro={handleRunMacro}
            onStopMacro={handleStopMacro}
          />
        )
      case 'settings':
        return (
          <SettingsPage
            atemState={atemState}
            onAddDevice={handleAddDevice}
            onRemoveDevice={handleRemoveDevice}
            onSetActiveDevice={handleSetActiveDevice}
          />
        )
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <h1 className="text-xl font-bold text-gray-900">ATEM Web Control</h1>
              <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm ${
                connected ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                <div className={`w-2 h-2 rounded-full ${
                  connected ? 'bg-green-500' : 'bg-red-500'
                }`}></div>
                <span>{connected ? 'Connected' : 'Disconnected'}</span>
              </div>
            </div>
            
            {/* Active Device Display */}
            {atemState.activeDeviceId && atemState.devices[atemState.activeDeviceId] && (
              <div className="text-sm text-gray-600">
                Active: {atemState.devices[atemState.activeDeviceId].config?.name}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto">
        {renderContent()}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="text-center text-sm text-gray-500">
            ATEM Web Control - Professional Video Switcher Control Interface
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App
