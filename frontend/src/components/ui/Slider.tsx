import React from 'react'

interface SliderProps {
  value: number
  min?: number
  max?: number
  step?: number
  onChange: (value: number) => void
  orientation?: 'horizontal' | 'vertical'
  className?: string
  disabled?: boolean
}

const Slider: React.FC<SliderProps> = ({
  value,
  min = 0,
  max = 100,
  step = 1,
  onChange,
  orientation = 'horizontal',
  className = '',
  disabled = false
}) => {
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = parseFloat(event.target.value)
    onChange(newValue)
  }

  const baseClasses = 'appearance-none bg-gray-200 rounded-lg cursor-pointer'
  const orientationClasses = orientation === 'vertical' 
    ? 'w-6 h-32 writing-mode-vertical-lr' 
    : 'w-full h-6'
  
  const classes = `${baseClasses} ${orientationClasses} ${className}`

  return (
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={handleChange}
      className={classes}
      disabled={disabled}
    />
  )
}

export { Slider }
