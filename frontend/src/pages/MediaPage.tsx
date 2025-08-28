import React, { useState } from 'react'
import { Button } from '../components/ui/Button'

interface MediaPageProps {
  atemState: any
  onUploadMedia: (slot: number, file: File, name: string) => void
  onClearMediaSlot: (slot: number) => void
}

const MediaPage: React.FC<MediaPageProps> = ({
  atemState,
  onUploadMedia,
  onClearMediaSlot
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploadSlot, setUploadSlot] = useState(1)
  const [mediaName, setMediaName] = useState('')

  const activeDevice = atemState.activeDeviceId 
    ? atemState.devices[atemState.activeDeviceId] 
    : null

  const mediaSlots = Array.from({ length: 20 }, (_, i) => i + 1)

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      setMediaName(file.name.split('.')[0])
    }
  }

  const handleUpload = () => {
    if (selectedFile && mediaName) {
      onUploadMedia(uploadSlot, selectedFile, mediaName)
      setSelectedFile(null)
      setMediaName('')
    }
  }

  const getMediaInfo = (slot: number) => {
    return activeDevice?.state?.media?.stills?.[slot] || null
  }

  return (
    <div className="p-6 space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Media Pool</h2>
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
        <div className="space-y-6">
          {/* Upload Section */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Upload Media</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Select File
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Media Name
                  </label>
                  <input
                    type="text"
                    value={mediaName}
                    onChange={(e) => setMediaName(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter media name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Slot
                  </label>
                  <select
                    value={uploadSlot}
                    onChange={(e) => setUploadSlot(parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {mediaSlots.map(slot => (
                      <option key={slot} value={slot}>Slot {slot}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex justify-end">
                <Button
                  variant="default"
                  onClick={handleUpload}
                  disabled={!selectedFile || !mediaName}
                >
                  Upload to Slot {uploadSlot}
                </Button>
              </div>
            </div>
          </div>

          {/* Media Slots Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-4">
            {mediaSlots.map((slot) => {
              const mediaInfo = getMediaInfo(slot)
              const hasMedia = !!mediaInfo
              
              return (
                <div
                  key={slot}
                  className={`bg-white rounded-lg border-2 p-4 space-y-3 transition-all duration-200 ${
                    hasMedia ? 'border-blue-300 bg-blue-50' : 'border-gray-200'
                  }`}
                >
                  <div className="text-center">
                    <div className="font-medium text-gray-900">Slot {slot}</div>
                    {hasMedia && mediaInfo.name && (
                      <div className="text-xs text-gray-600 mt-1 truncate">
                        {mediaInfo.name}
                      </div>
                    )}
                  </div>

                  {hasMedia ? (
                    <div className="space-y-2">
                      {mediaInfo.thumbnail && (
                        <div className="aspect-video bg-gray-100 rounded border flex items-center justify-center">
                          <img
                            src={mediaInfo.thumbnail}
                            alt={mediaInfo.name || `Slot ${slot}`}
                            className="max-w-full max-h-full object-contain"
                          />
                        </div>
                      )}
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => onClearMediaSlot(slot)}
                        className="w-full text-xs"
                      >
                        Clear
                      </Button>
                    </div>
                  ) : (
                    <div className="aspect-video bg-gray-100 rounded border flex items-center justify-center">
                      <span className="text-gray-400 text-xs">Empty</span>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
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

export default MediaPage
