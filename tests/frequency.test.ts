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
    expect(() => (frequency.unit = 0 as never)).toThrow(
      `Unknown frequency unit: 0`
    )
    expect(() => (frequency.unit = undefined as never)).toThrow(
      `Unknown frequency unit: undefined`
    )
    expect(() => (frequency.unit = null as never)).toThrow(
      `Unknown frequency unit: null`
    )
    // Wrong input value
    expect(() => (frequency.unit = 'z' as never)).toThrow(
      `Unknown frequency unit: z`
    )
    expect(() => (frequency.unit = '' as never)).toThrow(
      `Unknown frequency unit: `
    )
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
    expect(() => (frequency.f_scaled = 0 as never)).toThrow(
      'Frequency value must be an array'
    )
    expect(() => (frequency.f_scaled = ['1', '2', '3'] as never[])).toThrow(
      'Frequency value must be an array of numbers'
    )
    expect(() => (frequency.f_scaled = [1, 2, -3])).toThrow(
      'Frequency values cannot be negative'
    )
    frequency.f_scaled = [1, 2, 3]
    expect(frequency.f_scaled).toStrictEqual([1, 2, 3])
  })
  
  describe('Frequency unit conversions', () => {
    it('should convert between frequency units correctly', () => {
      const frequency = new Frequency()
      
      // Set frequencies in GHz
      frequency.unit = 'GHz'
      frequency.f_scaled = [1, 2, 3] // 1 GHz, 2 GHz, 3 GHz
      
      // Test Hz conversion
      expect(frequency.f_Hz).toStrictEqual([1e9, 2e9, 3e9])
      
      // Test kHz conversion
      expect(frequency.f_kHz).toStrictEqual([1e6, 2e6, 3e6])
      
      // Test MHz conversion
      expect(frequency.f_MHz).toStrictEqual([1000, 2000, 3000])
      
      // Test GHz conversion (should be same as f_scaled)
      expect(frequency.f_GHz).toStrictEqual([1, 2, 3])
      
      // Test THz conversion
      expect(frequency.f_THz).toStrictEqual([0.001, 0.002, 0.003])
    })
    
    it('should set frequencies in different units correctly', () => {
      const frequency = new Frequency()
      frequency.unit = 'MHz'
      
      // Set frequency in Hz
      frequency.f_Hz = [1e9, 2e9]
      expect(frequency.f_scaled).toStrictEqual([1000, 2000]) // Should be in MHz
      
      // Set frequency in kHz
      frequency.f_kHz = [1e6, 2e6]
      expect(frequency.f_scaled).toStrictEqual([1000, 2000]) // Should be in MHz
      
      // Set frequency in GHz
      frequency.f_GHz = [1, 2]
      expect(frequency.f_scaled).toStrictEqual([1000, 2000]) // Should be in MHz
      
      // Set frequency in THz
      frequency.f_THz = [0.001, 0.002]
      expect(frequency.f_scaled).toStrictEqual([1000, 2000]) // Should be in MHz
    })
    
    it('should maintain consistency when changing units', () => {
      const frequency = new Frequency()
      
      // Set initial values
      frequency.unit = 'GHz'
      frequency.f_scaled = [1, 2, 3]
      
      const initialHz = frequency.f_Hz.slice() // Make a copy
      
      // When we change the unit, the f_scaled values stay the same
      // but they now represent different frequencies
      frequency.unit = 'MHz'
      expect(frequency.f_scaled).toStrictEqual([1, 2, 3]) // f_scaled values stay the same
      // But now these are 1, 2, 3 MHz instead of GHz
      expect(frequency.f_Hz).toStrictEqual([1e6, 2e6, 3e6]) // 1 MHz, 2 MHz, 3 MHz in Hz
      
      // If we want to keep the same actual frequencies when changing units,
      // we need to convert the values
      frequency.unit = 'GHz'
      frequency.f_Hz = initialHz // Set back to original Hz values
      expect(frequency.f_scaled).toStrictEqual([1, 2, 3]) // Back to 1, 2, 3 GHz
      
      // Now change unit but preserve actual frequency
      frequency.unit = 'MHz'
      frequency.f_Hz = initialHz // Keep the same Hz values
      expect(frequency.f_scaled).toStrictEqual([1000, 2000, 3000]) // Now in MHz
      expect(frequency.f_Hz).toStrictEqual(initialHz) // Hz values preserved
    })
  })
  
  describe('Wavelength conversions', () => {
    it('should convert frequency to wavelength correctly', () => {
      const frequency = new Frequency()
      const c = 299792458 // Speed of light in m/s
      
      // Set frequency to 1 GHz
      frequency.unit = 'GHz'
      frequency.f_scaled = [1]
      
      // Wavelength should be c/f = 299792458/1e9 ≈ 0.3 meters
      const expectedWavelength = c / 1e9
      expect(frequency.wavelength_m[0]).toBeCloseTo(expectedWavelength, 10)
      expect(frequency.wavelength_cm[0]).toBeCloseTo(expectedWavelength * 100, 10)
      expect(frequency.wavelength_mm[0]).toBeCloseTo(expectedWavelength * 1000, 10)
      expect(frequency.wavelength_um[0]).toBeCloseTo(expectedWavelength * 1e6, 10)
      expect(frequency.wavelength_nm[0]).toBeCloseTo(expectedWavelength * 1e9, 10)
    })
    
    it('should set frequency from wavelength correctly', () => {
      const frequency = new Frequency()
      const c = 299792458 // Speed of light in m/s
      
      frequency.unit = 'GHz'
      
      // Set wavelength to 0.3 meters (should give ~1 GHz)
      frequency.wavelength_m = [0.3]
      const expectedFreq = c / 0.3 / 1e9 // Convert to GHz
      expect(frequency.f_scaled[0]).toBeCloseTo(expectedFreq, 5)
      
      // Set wavelength in cm
      frequency.wavelength_cm = [30] // 30 cm = 0.3 m
      expect(frequency.f_scaled[0]).toBeCloseTo(expectedFreq, 5)
      
      // Set wavelength in mm
      frequency.wavelength_mm = [300] // 300 mm = 0.3 m
      expect(frequency.f_scaled[0]).toBeCloseTo(expectedFreq, 5)
      
      // Set wavelength in um (for optical frequencies)
      frequency.wavelength_um = [1.55] // 1.55 um typical for telecom
      const expectedFreqTelecom = c / (1.55e-6) / 1e9 // Convert to GHz
      expect(frequency.f_scaled[0]).toBeCloseTo(expectedFreqTelecom, 5)
      
      // Set wavelength in nm
      frequency.wavelength_nm = [1550] // 1550 nm = 1.55 um
      expect(frequency.f_scaled[0]).toBeCloseTo(expectedFreqTelecom, 5)
    })
    
    it('should handle multiple wavelength values', () => {
      const frequency = new Frequency()
      const c = 299792458
      
      frequency.unit = 'GHz'
      frequency.f_scaled = [1, 10, 100] // 1 GHz, 10 GHz, 100 GHz
      
      const wavelengths = frequency.wavelength_m
      expect(wavelengths[0]).toBeCloseTo(c / 1e9, 10) // ~0.3 m
      expect(wavelengths[1]).toBeCloseTo(c / 10e9, 10) // ~0.03 m
      expect(wavelengths[2]).toBeCloseTo(c / 100e9, 10) // ~0.003 m
    })
    
    it('should handle edge cases for wavelength', () => {
      const frequency = new Frequency()
      
      // Zero frequency should give zero wavelength (handled specially to avoid division by zero)
      frequency.unit = 'Hz'
      frequency.f_scaled = [0]
      expect(frequency.wavelength_m[0]).toBe(0)
      
      // Setting zero wavelength should give zero frequency
      frequency.wavelength_m = [0]
      expect(frequency.f_scaled[0]).toBe(0)
    })
  })
  
  describe('THz support', () => {
    it('should support THz as a unit', () => {
      const frequency = new Frequency()
      
      // Test setting THz unit
      frequency.unit = 'THz'
      expect(frequency.unit).toBe('THz')
      
      // Test case insensitive
      frequency.unit = 'thz' as any
      expect(frequency.unit).toBe('THz')
      
      // Test values in THz
      frequency.f_scaled = [0.1, 0.3, 1] // 0.1 THz, 0.3 THz, 1 THz
      expect(frequency.f_Hz).toStrictEqual([1e11, 3e11, 1e12])
      expect(frequency.f_GHz).toStrictEqual([100, 300, 1000])
    })
  })
})
