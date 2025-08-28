import { useEffect, useRef, useState } from 'react'
import { io, Socket } from 'socket.io-client'

export interface ATEMState {
  devices: Record<string, any>
  activeDeviceId: string | null
  connected: boolean
}

export interface UseSocketReturn {
  socket: Socket | null
  connected: boolean
  atemState: ATEMState
  emit: (event: string, data?: any) => void
}

export const useSocket = (url: string = 'http://localhost:3001'): UseSocketReturn => {
  const [connected, setConnected] = useState(false)
  const [atemState, setAtemState] = useState<ATEMState>({
    devices: {},
    activeDeviceId: null,
    connected: false
  })
  
  const socketRef = useRef<Socket | null>(null)

  useEffect(() => {
    // Create socket connection
    socketRef.current = io(url, {
      transports: ['websocket', 'polling']
    })

    const socket = socketRef.current

    // Connection events
    socket.on('connect', () => {
      console.log('Connected to ATEM server')
      setConnected(true)
    })

    socket.on('disconnect', () => {
      console.log('Disconnected from ATEM server')
      setConnected(false)
    })

    socket.on('connect_error', (error) => {
      console.error('Connection error:', error)
      setConnected(false)
    })

    // Initial state
    socket.on('initialState', (data) => {
      setAtemState(prev => ({
        ...prev,
        devices: data.devices,
        activeDeviceId: data.activeDeviceId,
        connected: true
      }))
    })

    // Device events
    socket.on('deviceConnected', (deviceId) => {
      setAtemState(prev => ({
        ...prev,
        devices: {
          ...prev.devices,
          [deviceId]: {
            ...prev.devices[deviceId],
            state: {
              ...prev.devices[deviceId]?.state,
              connected: true
            }
          }
        }
      }))
    })

    socket.on('deviceDisconnected', (deviceId) => {
      setAtemState(prev => ({
        ...prev,
        devices: {
          ...prev.devices,
          [deviceId]: {
            ...prev.devices[deviceId],
            state: {
              ...prev.devices[deviceId]?.state,
              connected: false
            }
          }
        }
      }))
    })

    socket.on('deviceRemoved', (deviceId) => {
      setAtemState(prev => {
        const newDevices = { ...prev.devices }
        delete newDevices[deviceId]
        return {
          ...prev,
          devices: newDevices,
          activeDeviceId: prev.activeDeviceId === deviceId ? null : prev.activeDeviceId
        }
      })
    })

    socket.on('activeDeviceChanged', (deviceId) => {
      setAtemState(prev => ({
        ...prev,
        activeDeviceId: deviceId
      }))
    })

    socket.on('stateChanged', ({ deviceId, state }) => {
      setAtemState(prev => ({
        ...prev,
        devices: {
          ...prev.devices,
          [deviceId]: {
            ...prev.devices[deviceId],
            state: {
              ...prev.devices[deviceId]?.state,
              ...state
            }
          }
        }
      }))
    })

    // Command responses
    socket.on('command:success', (data) => {
      console.log('Command successful:', data)
    })

    socket.on('command:error', (data) => {
      console.error('Command error:', data)
    })

    return () => {
      socket.disconnect()
    }
  }, [url])

  const emit = (event: string, data?: any) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit(event, data)
    }
  }

  return {
    socket: socketRef.current,
    connected,
    atemState,
    emit
  }
}
