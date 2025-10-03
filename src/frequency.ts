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

/**
 * Conversion factors from each frequency unit to Hz
 */
const FrequencyToHz: Record<FrequencyUnit, number> = {
  Hz: 1,
  kHz: 1e3,
  MHz: 1e6,
  GHz: 1e9,
  THz: 1e12,
}

/**
 * Speed of light in vacuum (m/s)
 */
const SPEED_OF_LIGHT = 299792458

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

  /**
   * Converts frequency values from the current unit to Hz
   * @private
   */
  private toHz(): number[] {
    const factor = FrequencyToHz[this._unit]
    return this._f_scaled.map((f) => f * factor)
  }

  /**
   * Converts frequency values from Hz to the specified unit
   * @private
   */
  private fromHz(frequencies: number[], targetUnit: FrequencyUnit): number[] {
    const factor = FrequencyToHz[targetUnit]
    return frequencies.map((f) => f / factor)
  }

  // ============= Frequency Getters/Setters =============

  /**
   * Gets frequency values in Hz
   * @returns Array of frequency values in Hz
   */
  get f_Hz(): number[] {
    return this.toHz()
  }

  /**
   * Sets frequency values in Hz
   * @param value - Array of frequency values in Hz
   */
  set f_Hz(value: number[]) {
    this.f_scaled = this.fromHz(value, this._unit)
  }

  /**
   * Gets frequency values in kHz
   * @returns Array of frequency values in kHz
   */
  get f_kHz(): number[] {
    return this.toHz().map((f) => f / 1e3)
  }

  /**
   * Sets frequency values in kHz
   * @param value - Array of frequency values in kHz
   */
  set f_kHz(value: number[]) {
    const hz = value.map((f) => f * 1e3)
    this.f_scaled = this.fromHz(hz, this._unit)
  }

  /**
   * Gets frequency values in MHz
   * @returns Array of frequency values in MHz
   */
  get f_MHz(): number[] {
    return this.toHz().map((f) => f / 1e6)
  }

  /**
   * Sets frequency values in MHz
   * @param value - Array of frequency values in MHz
   */
  set f_MHz(value: number[]) {
    const hz = value.map((f) => f * 1e6)
    this.f_scaled = this.fromHz(hz, this._unit)
  }

  /**
   * Gets frequency values in GHz
   * @returns Array of frequency values in GHz
   */
  get f_GHz(): number[] {
    return this.toHz().map((f) => f / 1e9)
  }

  /**
   * Sets frequency values in GHz
   * @param value - Array of frequency values in GHz
   */
  set f_GHz(value: number[]) {
    const hz = value.map((f) => f * 1e9)
    this.f_scaled = this.fromHz(hz, this._unit)
  }

  /**
   * Gets frequency values in THz
   * @returns Array of frequency values in THz
   */
  get f_THz(): number[] {
    return this.toHz().map((f) => f / 1e12)
  }

  /**
   * Sets frequency values in THz
   * @param value - Array of frequency values in THz
   */
  set f_THz(value: number[]) {
    const hz = value.map((f) => f * 1e12)
    this.f_scaled = this.fromHz(hz, this._unit)
  }

  // ============= Wavelength Getters/Setters =============

  /**
   * Gets wavelength values in meters
   * @returns Array of wavelength values in meters
   * @remarks Wavelength λ = c / f where c is speed of light
   */
  get wavelength_m(): number[] {
    return this.toHz().map((f) => (f > 0 ? SPEED_OF_LIGHT / f : 0))
  }

  /**
   * Sets frequency values from wavelength in meters
   * @param value - Array of wavelength values in meters
   * @remarks Frequency f = c / λ where c is speed of light
   */
  set wavelength_m(value: number[]) {
    const hz = value.map((lambda) => (lambda > 0 ? SPEED_OF_LIGHT / lambda : 0))
    this.f_scaled = this.fromHz(hz, this._unit)
  }

  /**
   * Gets wavelength values in centimeters
   * @returns Array of wavelength values in centimeters
   */
  get wavelength_cm(): number[] {
    return this.wavelength_m.map((lambda) => lambda * 100)
  }

  /**
   * Sets frequency values from wavelength in centimeters
   * @param value - Array of wavelength values in centimeters
   */
  set wavelength_cm(value: number[]) {
    this.wavelength_m = value.map((lambda) => lambda / 100)
  }

  /**
   * Gets wavelength values in millimeters
   * @returns Array of wavelength values in millimeters
   */
  get wavelength_mm(): number[] {
    return this.wavelength_m.map((lambda) => lambda * 1000)
  }

  /**
   * Sets frequency values from wavelength in millimeters
   * @param value - Array of wavelength values in millimeters
   */
  set wavelength_mm(value: number[]) {
    this.wavelength_m = value.map((lambda) => lambda / 1000)
  }

  /**
   * Gets wavelength values in micrometers (μm)
   * @returns Array of wavelength values in micrometers
   */
  get wavelength_um(): number[] {
    return this.wavelength_m.map((lambda) => lambda * 1e6)
  }

  /**
   * Sets frequency values from wavelength in micrometers (μm)
   * @param value - Array of wavelength values in micrometers
   */
  set wavelength_um(value: number[]) {
    this.wavelength_m = value.map((lambda) => lambda / 1e6)
  }

  /**
   * Gets wavelength values in nanometers
   * @returns Array of wavelength values in nanometers
   */
  get wavelength_nm(): number[] {
    return this.wavelength_m.map((lambda) => lambda * 1e9)
  }

  /**
   * Sets frequency values from wavelength in nanometers
   * @param value - Array of wavelength values in nanometers
   */
  set wavelength_nm(value: number[]) {
    this.wavelength_m = value.map((lambda) => lambda / 1e9)
  }
}
