/**
 * Speed of light in m/s
 */
const SPEED_OF_LIGHT = 299792458

/**
 * Frequency units: 'Hz', 'kHz', 'MHz', 'GHz', 'THz'
 */
export const FrequencyUnits = ['Hz', 'kHz', 'MHz', 'GHz', 'THz'] as const

/**
 * Type definition for frequency units
 * - Hz: Hertz (cycles per second)
 * - kHz: Kilohertz (10³ Hz)
 * - MHz: Megahertz (10⁶ Hz)
 * - GHz: Gigahertz (10⁹ Hz)
 * - THz: Terahertz (10¹² Hz)
 */
export type FrequencyUnit = (typeof FrequencyUnits)[number]

const FREQUENCY_MULTIPLIERS = {
  hz: 1,
  khz: 1e3,
  mhz: 1e6,
  ghz: 1e9,
  thz: 1e12,
}

/**
 * Class representing frequency data in RF and microwave engineering
 *
 * @remarks
 * The Frequency class manages frequency-related data, including:
 * - Frequency unit management
 * - Storage of frequency points
 * - Unit conversion capabilities
 *
 * @example
 * ```typescript
 * const freq = new Frequency();
 * freq.unit = 'GHz';
 * freq.value = [1.0, 2.0, 3.0];
 * ```
 *
 * References:
 * - {@link https://github.com/scikit-rf/scikit-rf/blob/master/skrf/frequency.py scikit-rf: Open Source RF Engineering}
 */
export class Frequency {
  /**
   * Internal storage for frequency unit
   * Defaults to 'Hz' as the base SI unit for frequency
   */
  private _unit: FrequencyUnit = 'Hz'

  /**
   * Sets the frequency unit for the instance
   *
   * @param unit - The frequency unit to set
   * @throws {Error} If the provided unit is not one of the supported frequency units
   *
   * @example
   * ```typescript
   * const freq = new Frequency();
   * freq.unit = 'MHz'; // Sets unit to Megahertz
   * ```
   */
  set unit(unit: FrequencyUnit) {
    if (typeof unit !== 'string') {
      throw new Error(`Unknown frequency unit: ${unit}`)
    }
    switch (unit.toLowerCase()) {
      case 'hz':
        this._unit = 'Hz'
        break
      case 'khz':
        this._unit = 'kHz'
        break
      case 'mhz':
        this._unit = 'MHz'
        break
      case 'ghz':
        this._unit = 'GHz'
        break
      case 'thz':
        this._unit = 'THz'
        break
      default:
        throw new Error(`Unknown frequency unit: ${unit}`)
    }
  }

  /**
   * Gets the current frequency unit
   *
   * @returns The current frequency unit
   *
   * @example
   * ```typescript
   * const freq = new Frequency();
   * console.log(freq.unit); // Outputs: 'Hz'
   * ```
   */
  get unit(): FrequencyUnit {
    return this._unit
  }

  /**
   * Internal storage for frequency points array
   * Each element represents a frequency point in the specified unit
   * @private
   */
  private _f_scaled: number[] = []

  /**
   * Array of frequency points in the current frequency unit
   * Each element represents a discrete frequency point for measurement or analysis
   *
   * @param value - Array of frequency points
   * @throws {Error} If the input is not an array
   * @throws {Error} If any element in the array is not a number
   * @throws {Error} If the array contains negative frequencies
   *
   * @example
   * ```typescript
   * const freq = new Frequency();
   * freq.unit = 'GHz';
   * freq.value = [1.0, 1.5, 2.0]; // Three frequency points: 1 GHz, 1.5 GHz, and 2 GHz
   * ```
   */
  set f_scaled(value: number[]) {
    // Validate input is an array
    if (!Array.isArray(value)) {
      throw new Error('Frequency value must be an array')
    }
    // Validate all elements are numbers and non-negative
    for (const val of value) {
      if (typeof val !== 'number') {
        throw new Error('Frequency value must be an array of numbers')
      }
      if (val < 0) {
        throw new Error('Frequency values cannot be negative')
      }
    }

    // Store the validated frequency points
    this._f_scaled = value
  }

  /**
   * Gets the array of frequency points
   * @returns Array of frequency points in the current unit
   */
  get f_scaled(): number[] {
    return this._f_scaled
  }

  private from_hz(value: number[]): number[] {
    // Validate input is an array of numbers
    if (!Array.isArray(value)) {
      throw new Error('Frequency value must be an array')
    }
    for (const val of value) {
      if (typeof val !== 'number') {
        throw new Error('Frequency value must be an array of numbers')
      }
    }

    const multiplier = 
      FREQUENCY_MULTIPLIERS[this.unit.toLowerCase() as keyof typeof FREQUENCY_MULTIPLIERS]
    return value.map((v) => {
      if (v < 0) throw new Error('Frequency values cannot be negative')
      if (!isFinite(v)) throw new Error('Frequency values must be finite')
      return v / multiplier
    })
  }

  private to_hz(value: number[]): number[] {
    // Validate input is an array of numbers
    if (!Array.isArray(value)) {
      throw new Error('Frequency value must be an array')
    }
    for (const val of value) {
      if (typeof val !== 'number') {
        throw new Error('Frequency value must be an array of numbers')
      }
    }
    
    const multiplier =
      FREQUENCY_MULTIPLIERS[this.unit.toLowerCase() as keyof typeof FREQUENCY_MULTIPLIERS]
    return value.map((v) => {
      if (v < 0) throw new Error('Frequency values cannot be negative')
      if (!isFinite(v)) throw new Error('Frequency values must be finite')
      return v * multiplier
    })
  }

  // Frequency getters/setters
  get f_hz(): number[] {
    return this.to_hz(this.f_scaled)
  }
  set f_hz(value: number[]) {
    this.f_scaled = this.from_hz(value)
  }

  get f_khz(): number[] {
    return this.to_hz(this.f_scaled).map((v) => v / 1e3)
  }
  set f_khz(value: number[]) {
    this.f_scaled = this.from_hz(value.map((v) => v * 1e3))
  }

  get f_mhz(): number[] {
    return this.to_hz(this.f_scaled).map((v) => v / 1e6)
  }
  set f_mhz(value: number[]) {
    this.f_scaled = this.from_hz(value.map((v) => v * 1e6))
  }

  get f_ghz(): number[] {
    return this.to_hz(this.f_scaled).map((v) => v / 1e9)
  }
  set f_ghz(value: number[]) {
    this.f_scaled = this.from_hz(value.map((v) => v * 1e9))
  }

  get f_thz(): number[] {
    return this.to_hz(this.f_scaled).map((v) => v / 1e12)
  }
  set f_thz(value: number[]) {
    this.f_scaled = this.from_hz(value.map((v) => v * 1e12))
  }

  // Wavelength getters/setters
  get wavelength_m(): number[] {
    const f_hz =  this.to_hz(this.f_scaled)
    return f_hz.map((v) => {
      if (v === 0) throw new Error('Cannot calculate wavelength for zero frequency')
      return SPEED_OF_LIGHT / v
    })
  }
  set wavelength_m(value: number[]) {
    const f_hz = value.map((v) => {
      if (typeof v !== 'number' || v <= 0 ) throw new Error('Wavelength must be positive')
      if (!isFinite(v)) throw new Error('Wavelength must be finite')
      return SPEED_OF_LIGHT / v
    })
    this.f_scaled = this.from_hz(f_hz)
  }

  get wavelength_cm(): number[] {
    return this.wavelength_m.map((v) => v * 100)
  }
  set wavelength_cm(value: number[]) {
    this.wavelength_m = value.map((v) => v / 100)
  }

  get wavelength_mm(): number[] {
    return this.wavelength_m.map((v) => v * 1000)
  }
  set wavelength_mm(value: number[]) {
    this.wavelength_m = value.map((v) => v / 1000)
  }

  get wavelength_um(): number[] {
    return this.wavelength_m.map((v) => v * 1e6)
  }
  set wavelength_um(value: number[]) {
    this.wavelength_m = value.map((v) => v / 1e6)
  }

  get wavelength_nm(): number[] {
    return this.wavelength_m.map((v) => v * 1e9)
  }
  set wavelength_nm(value: number[]) {
    this.wavelength_m = value.map((v) => v / 1e9)
  }
}
