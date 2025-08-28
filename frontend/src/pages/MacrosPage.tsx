import React from 'react'
import { Button } from '../components/ui/Button'

interface MacrosPageProps {
  atemState: any
  onRunMacro: (macroIndex: number) => void
  onStopMacro: () => void
}

const MacrosPage: React.FC<MacrosPageProps> = ({
  atemState,
  onRunMacro,
  onStopMacro
}) => {
  const activeDevice = atemState.activeDeviceId 
    ? atemState.devices[atemState.activeDeviceId] 
    : null

  const macros = activeDevice?.state?.macros || {}
  const macroEntries = Object.entries(macros)

  return (
    <div className="p-6 space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Macros</h2>
        {activeDevice && (
          <p className="text-sm text-gray-600">
            Connected to: {activeDevice.config?.name}
            <span className={`ml-2 inline-block w-2 h-2 rounded-full ${
              activeDevice.state?.connected ? 'bg-green-500' : 'bg-red-500'
            }`}></span>
          </p>
        )}
      </div>

      {activeDevice?.state?.connected ? (
        <div className="space-y-4">
          {/* Macro Controls */}
          <div className="flex justify-center space-x-4">
            <Button
              variant="danger"
              onClick={onStopMacro}
              disabled={!activeDevice?.state?.connected}
            >
              Stop Current Macro
            </Button>
          </div>

          {/* Macro List */}
          {macroEntries.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {macroEntries.map(([index, macro]: [string, any]) => (
                <div
                  key={index}
                  className="bg-white rounded-lg border border-gray-200 p-4 space-y-3"
                >
                  <div>
                    <h3 className="font-medium text-gray-900">
                      Macro {parseInt(index) + 1}
                    </h3>
                    {macro.name && (
                      <p className="text-sm text-gray-600">{macro.name}</p>
                    )}
                    {macro.description && (
                      <p className="text-xs text-gray-500 mt-1">{macro.description}</p>
                    )}
                  </div>
                  
                  <div className="flex flex-col space-y-2">
                    <Button
                      variant="default"
                      onClick={() => onRunMacro(parseInt(index))}
                      disabled={!activeDevice?.state?.connected || macro.isRunning}
                      className="w-full"
                    >
                      {macro.isRunning ? 'Running...' : 'Run Macro'}
                    </Button>
                    
                    {macro.isRunning && (
                      <div className="text-xs text-center text-blue-600">
                        Macro is currently running
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">No macros available</p>
              <p className="text-gray-400 text-sm mt-2">
                Macros need to be created on the ATEM device first
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">No ATEM device connected</p>
          <p className="text-gray-400 text-sm mt-2">
            Add an ATEM device in Settings to get started
          </p>
        </div>
      )}
    </div>
  )
}

export default MacrosPage
