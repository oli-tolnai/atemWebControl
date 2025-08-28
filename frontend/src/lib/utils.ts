import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

export function dbToLinear(db: number): number {
  return Math.pow(10, db / 20)
}

export function linearToDb(linear: number): number {
  return 20 * Math.log10(Math.max(linear, 0.0001))
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null
  
  return (...args: Parameters<T>) => {
    if (timeout) {
      clearTimeout(timeout)
    }
    
    timeout = setTimeout(() => {
      func(...args)
    }, wait)
  }
}

export function getInputName(inputId: number): string {
  // Common ATEM input naming
  const inputNames: Record<number, string> = {
    1: 'Cam 1',
    2: 'Cam 2',
    3: 'Cam 3',
    4: 'Cam 4',
    5: 'Cam 5',
    6: 'Cam 6',
    7: 'Cam 7',
    8: 'Cam 8',
    1000: 'Color Bars',
    2001: 'Color 1',
    2002: 'Color 2',
    3010: 'Media Player 1',
    3020: 'Media Player 2',
    10010: 'Program',
    10011: 'Preview'
  }
  
  return inputNames[inputId] || `Input ${inputId}`
}

export function getTransitionStyleName(style: number): string {
  const styleNames: Record<number, string> = {
    0: 'Mix',
    1: 'Dip',
    2: 'Wipe',
    3: 'DVE',
    4: 'Sting'
  }
  
  return styleNames[style] || 'Unknown'
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}
