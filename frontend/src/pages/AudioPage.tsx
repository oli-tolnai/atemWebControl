import React from 'react'
import { Button } from '../components/ui/Button'
import { Slider } from '../components/ui/Slider'

interface AudioPageProps {
  atemState: any
  onAudioGainChange: (input: number, gain: number) => void
  onAudioMixOptionChange: (input: number, option: string) => void
}

const AudioPage: React.FC<AudioPageProps> = ({
  atemState,
  onAudioGainChange,
  onAudioMixOptionChange
}) => {
  const activeDevice = atemState.activeDeviceId 
    ? atemState.devices[atemState.activeDeviceId] 
    : null

  const audioInputs = [1, 2, 3, 4, 5, 6, 7, 8]

  const getAudioLevel = (input: number) => {
    return activeDevice?.state?.audio?.inputs?.[input]?.gain || 0
  }

  const getAudioMixOption = (input: number) => {
    return activeDevice?.state?.audio?.inputs?.[input]?.mixOption || 'OFF'
  }

  return (
    <div className="p-6 space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Audio Mixer</h2>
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
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4">
          {audioInputs.map((input) => (
            <div key={input} className="bg-white rounded-lg border border-gray-200 p-4 space-y-4">
              <div className="text-center">
                <h3 className="font-medium text-gray-900">Input {input}</h3>
              </div>

              {/* Volume Fader */}
              <div className="flex flex-col items-center space-y-2">
                <div className="transform rotate-180 h-32">
                  <Slider
                    value={getAudioLevel(input)}
                    min={-60}
                    max={6}
                    step={0.1}
                    orientation="vertical"
                    onChange={(value) => onAudioGainChange(input, value)}
                    className="slider-vertical"
                  />
                </div>
                <div className="text-xs text-gray-600 text-center">
                  {getAudioLevel(input).toFixed(1)} dB
                </div>
              </div>

              {/* Mix Options */}
              <div className="space-y-2">
                <div className="grid grid-cols-3 gap-1">
                  {['ON', 'AFV', 'OFF'].map((option) => (
                    <Button
                      key={option}
                      variant={getAudioMixOption(input) === option ? 'program' : 'inactive'}
                      size="sm"
                      onClick={() => onAudioMixOptionChange(input, option)}
                      className="text-xs py-1"
                    >
                      {option}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          ))}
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

export default AudioPage
