import { describe, it, expect, beforeEach } from 'vitest'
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
  
  describe('Frequency: Frequency Unit Converters', () => {
    let frequency: Frequency;

    beforeEach(() => {
      frequency = new Frequency();
      frequency.unit = 'GHz';
    });

    it('should convert f_GHz to other frequency units correctly', () => {
      frequency.f_scaled = [1, 2, 3];
      expect(frequency.f_hz).toEqual([1e9, 2e9, 3e9]);
      expect(frequency.f_khz).toEqual([1e6, 2e6, 3e6]);
      expect(frequency.f_mhz).toEqual([1e3, 2e3, 3e3]);
      expect(frequency.f_ghz).toEqual([1, 2, 3]);
      expect(frequency.f_thz).toEqual([1e-3, 2e-3, 3e-3]);
    });

    it('should convert other frequency units to f_GHz correctly', () => {
      frequency.f_mhz = [100, 200, 300];
      expect(frequency.f_ghz).toEqual([0.1, 0.2, 0.3]);
      frequency.f_khz = [1e6, 2e6, 3e6];
      expect(frequency.f_ghz).toEqual([1, 2, 3]);
    });

    it('should throw an error for negative frequency values', () => {
      expect(() => (frequency.f_hz = [-1, 2, 3])).toThrow('Frequency values cannot be negative');
      expect(() => (frequency.f_mhz = [100, -200, 300])).toThrow('Frequency values cannot be negative');
    });

    it('should handle zero frequency values', () => {
      frequency.f_hz = [0, 0, 0];
      expect(frequency.f_ghz).toEqual([0, 0, 0]);
      expect(frequency.f_mhz).toEqual([0, 0, 0]);
    });

    it('should throw an error for non-numeric or invalid inputs', () => {
      expect(() => (frequency.f_hz = ['1', '2', '3'] as never[])).toThrow('Frequency value must be an array of numbers');
      expect(() => (frequency.f_mhz = [NaN, 200, 300] as never[])).toThrow('Frequency values must be finite');
      expect(() => (frequency.f_ghz = [Infinity, 2, 3] as never[])).toThrow('Frequency values must be finite');
    });
  });

  describe('Frequency: Wavelength Unit Converters', () => {
    let frequency: Frequency;

    beforeEach(() => {
      frequency = new Frequency();
      frequency.unit = 'GHz';
    });

    it('should convert frequency to wavelength units correctly', () => {
      frequency.f_scaled = [1]; // 1 GHz
      expect(frequency.wavelength_m[0]).toBeCloseTo(0.299792458);
      expect(frequency.wavelength_cm[0]).toBeCloseTo(29.9792458);
      expect(frequency.wavelength_mm[0]).toBeCloseTo(299.792458);
      expect(frequency.wavelength_um[0]).toBeCloseTo(299792.458);
      expect(frequency.wavelength_nm[0]).toBeCloseTo(299792458);
    });

    it('should convert wavelength units to frequency correctly', () => {
      frequency.wavelength_m = [0.299792458];
      expect(frequency.f_ghz[0]).toBeCloseTo(1);
      frequency.wavelength_mm = [299.792458];
      expect(frequency.f_ghz[0]).toBeCloseTo(1);
    });

    it('should throw an error for negative wavelength values', () => {
      expect(() => (frequency.wavelength_m = [-1, 2, 3])).toThrow('Wavelength must be positive');
      expect(() => (frequency.wavelength_nm = [100, -200, 300])).toThrow('Wavelength must be positive');
    });

    it('should handle zero wavelength values', () => {
      expect(() => (frequency.wavelength_m = [0, 0, 0])).toThrow('Wavelength must be positive');
    });

    it('should throw an error for non-numeric or invalid wavelength inputs', () => {
      expect(() => (frequency.wavelength_m = ['1', '2', '3'] as never[])).toThrow('Wavelength must be positive');
      expect(() => (frequency.wavelength_um = [NaN, 200, 300] as never[])).toThrow('Wavelength must be finite');
      expect(() => (frequency.wavelength_nm = [Infinity, 2, 3] as never[])).toThrow('Wavelength must be finite');
    });
  });

  describe('Frequency: Edge Cases and Extremes', () => {
    let frequency: Frequency;
    const SPEED_OF_LIGHT = 299792458

    beforeEach(() => {
      frequency = new Frequency();
      frequency.unit = 'GHz';
    });

    it('should handle very large frequency values', () => {
      frequency.f_hz = [1e18, 2e18, 3e18]; // 1e9 GHz
      expect(frequency.f_thz[0]).toBeCloseTo(1e6);
      expect(frequency.f_thz[1]).toBeCloseTo(2e6);
      expect(frequency.f_thz[2]).toBeCloseTo(3e6);
    });

    it('should handle very small frequency values', () => {
      frequency.f_hz = [1e-6, 2e-6, 3e-6]; // 1e-15 GHz
      expect(frequency.f_thz[0]).toBeCloseTo(1e-18);
      expect(frequency.f_thz[1]).toBeCloseTo(2e-18);
      expect(frequency.f_thz[2]).toBeCloseTo(3e-18);
    });

    it('should handle very large wavelength values', () => {
      frequency.wavelength_m = [1e6, 2e6, 3e6];
      expect(frequency.f_hz[0]).toBeCloseTo(SPEED_OF_LIGHT/(1e6));
      expect(frequency.f_hz[1]).toBeCloseTo(SPEED_OF_LIGHT/(2e6));
      expect(frequency.f_hz[2]).toBeCloseTo(SPEED_OF_LIGHT/(3e6));
    });

    it('should handle very small wavelength values', () => {
      frequency.wavelength_nm = [1, 2, 3];
      expect(frequency.f_ghz[0]).toBeCloseTo(SPEED_OF_LIGHT);
    });
  });
})
