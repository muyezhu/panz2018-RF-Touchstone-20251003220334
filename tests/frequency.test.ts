import { describe, it, expect } from 'vitest'
import { Frequency, FrequencyUnits } from '@/frequency'

describe('frequency.ts', () => {
  it('Valid class', () => {
    expect(Frequency).toBeTruthy()
  })
  it('Frequency:unit', () => {
    const frequency = new Frequency()
    expect(frequency.unit).toBeTruthy()
    // Wrong input type
    expect(() => (frequency.unit = 0 as never)).toThrow(`Unknown frequency unit: 0`)
    expect(() => (frequency.unit = undefined as never)).toThrow(`Unknown frequency unit: undefined`)
    expect(() => (frequency.unit = null as never)).toThrow(`Unknown frequency unit: null`)
    // Wrong input value
    expect(() => (frequency.unit = 'z' as never)).toThrow(`Unknown frequency unit: z`)
    expect(() => (frequency.unit = '' as never)).toThrow(`Unknown frequency unit: `)
    // Correct input values
    for (const unit of FrequencyUnits) {
      frequency.unit = unit.toLowerCase() as never
      expect(frequency.unit).toBe(unit)
    }
  })
  it('Frequency:value', () => {
    const frequency = new Frequency()
    expect(frequency.f_scaled).toBeTruthy()
    // Wrong input type
    expect(() => (frequency.f_scaled = 0 as never)).toThrow('Frequency value must be an array')
    expect(() => (frequency.f_scaled = ['1', '2', '3'] as never[])).toThrow(
      'Frequency value must be an array of numbers'
    )
    expect(() => (frequency.f_scaled = [1, 2, -3])).toThrow('Frequency values cannot be negative')
    frequency.f_scaled = [1, 2, 3]
    expect(frequency.f_scaled).toStrictEqual([1, 2, 3])
  })
  it('Frequency:converters', () => {
    const frequency = new Frequency()
    frequency.unit = 'GHz'
    frequency.f_scaled = [1, 2, 3]

    // Test frequency converters
    expect(frequency.f_hz).toEqual([1e9, 2e9, 3e9])
    expect(frequency.f_khz).toEqual([1e6, 2e6, 3e6])
    expect(frequency.f_mhz).toEqual([1e3, 2e3, 3e3])
    expect(frequency.f_ghz).toEqual([1, 2, 3])
    expect(frequency.f_thz).toEqual([1e-3, 2e-3, 3e-3])

    frequency.f_mhz = [100, 200, 300]
    expect(frequency.f_ghz).toEqual([0.1, 0.2, 0.3])

    // Test wavelength converters
    frequency.unit = 'GHz'
    frequency.f_scaled = [1]
    expect(frequency.wavelength_m[0]).toBeCloseTo(0.299792458)
    expect(frequency.wavelength_cm[0]).toBeCloseTo(29.9792458)
    expect(frequency.wavelength_mm[0]).toBeCloseTo(299.792458)
    expect(frequency.wavelength_um[0]).toBeCloseTo(299792.458)
    expect(frequency.wavelength_nm[0]).toBeCloseTo(299792458)

    frequency.wavelength_m = [1]
    expect(frequency.f_mhz[0]).toBeCloseTo(299.792458)
  })
})
