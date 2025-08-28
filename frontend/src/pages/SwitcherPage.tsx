import React from 'react'
import { Button } from '../components/ui/Button'

interface SwitcherPageProps {
  atemState: any
  onProgramChange: (input: number) => void
  onPreviewChange: (input: number) => void
  onCut: () => void
  onAuto: () => void
  onFadeToBlack: () => void
}

const SwitcherPage: React.FC<SwitcherPageProps> = ({
  atemState,
  onProgramChange,
  onPreviewChange,
  onCut,
  onAuto,
  onFadeToBlack
}) => {
  const activeDevice = atemState.activeDeviceId 
    ? atemState.devices[atemState.activeDeviceId] 
    : null

  const inputs = [1, 2, 3, 4, 5, 6, 7, 8] // Default inputs
  const currentProgram = activeDevice?.state?.video?.programInput || 1
  const currentPreview = activeDevice?.state?.video?.previewInput || 2

  return (
    <div className="p-6 space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Switcher Control</h2>
        {activeDevice && (
          <p className="text-sm text-gray-600">
            Connected to: {activeDevice.config?.name}
            <span className={`ml-2 inline-block w-2 h-2 rounded-full ${
              activeDevice.state?.connected ? 'bg-green-500' : 'bg-red-500'
            }`}></span>
          </p>
        )}
      </div>

      {/* Program Row */}
      <div className="space-y-2">
        <h3 className="text-lg font-semibold text-red-600">Program (Live)</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2">
          {inputs.map((input) => (
            <Button
              key={`program-${input}`}
              variant={currentProgram === input ? 'program' : 'inactive'}
              className="h-16 text-sm font-medium"
              onClick={() => onProgramChange(input)}
              disabled={!activeDevice?.state?.connected}
            >
              Input {input}
            </Button>
          ))}
        </div>
      </div>

      {/* Preview Row */}
      <div className="space-y-2">
        <h3 className="text-lg font-semibold text-green-600">Preview</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2">
          {inputs.map((input) => (
            <Button
              key={`preview-${input}`}
              variant={currentPreview === input ? 'preview' : 'inactive'}
              className="h-16 text-sm font-medium"
              onClick={() => onPreviewChange(input)}
              disabled={!activeDevice?.state?.connected}
            >
              Input {input}
            </Button>
          ))}
        </div>
      </div>

      {/* Transition Controls */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800">Transitions</h3>
        <div className="flex flex-wrap gap-4 justify-center">
          <Button
            variant="transition"
            size="lg"
            onClick={onCut}
            disabled={!activeDevice?.state?.connected}
            className="min-w-24"
          >
            CUT
          </Button>
          <Button
            variant="transition"
            size="lg"
            onClick={onAuto}
            disabled={!activeDevice?.state?.connected}
            className="min-w-24"
          >
            AUTO
          </Button>
          <Button
            variant="danger"
            size="lg"
            onClick={onFadeToBlack}
            disabled={!activeDevice?.state?.connected}
            className="min-w-24"
          >
            FADE TO BLACK
          </Button>
        </div>
      </div>

      {/* Transition Style Selection */}
      <div className="space-y-2">
        <h4 className="text-md font-medium text-gray-700">Transition Style</h4>
        <div className="flex flex-wrap gap-2">
          {['Mix', 'Dip', 'Wipe', 'DVE'].map((style) => (
            <Button
              key={style}
              variant="inactive"
              size="sm"
              disabled={!activeDevice?.state?.connected}
            >
              {style}
            </Button>
          ))}
        </div>
      </div>

      {!activeDevice && (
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

export default SwitcherPage
