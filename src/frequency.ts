/**
 * Frequency units: 'Hz', 'kHz', 'MHz', 'GHz'
 */
export const FrequencyUnits = ['Hz', 'kHz', 'MHz', 'GHz'] as const

/**
 * Type definition for frequency units
 * - Hz: Hertz (cycles per second)
 * - kHz: Kilohertz (10³ Hz)
 * - MHz: Megahertz (10⁶ Hz)
 * - GHz: Gigahertz (10⁹ Hz)
 */
export type FrequencyUnit = (typeof FrequencyUnits)[number]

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
   * Speed of light in vacuum (m/s) used for wavelength calculations
   */
  private static readonly SPEED_OF_LIGHT = 299_792_458

  /**
   * Frequency scale factors relative to Hz
   */
  private static readonly FREQUENCY_SCALE_FACTORS = {
    Hz: 1,
    kHz: 1e3,
    MHz: 1e6,
    GHz: 1e9,
    THz: 1e12,
  } as const

  /**
   * Retrieves the scaling factor for the current unit relative to Hz
   */
  private get unitScaleFactor(): number {
    return Frequency.FREQUENCY_SCALE_FACTORS[this.unit]
  }

  /**
   * Ensures the provided value is an array of finite numbers
   *
   * @param value - Array to validate
   * @param name - Name of the property being validated for error messages
   * @param allowZero - Whether zero is a permitted value in the array
   */
  private validateNumericArray(
    value: number[],
    name: string,
    allowZero = true,
    messageOverrides?: {
      notArray?: string
      notNumber?: string
      sign?: string
    }
  ): void {
    if (!Array.isArray(value)) {
      throw new Error(messageOverrides?.notArray ?? `${name} must be an array`)
    }
    for (const val of value) {
      if (
        typeof val !== 'number' ||
        Number.isNaN(val) ||
        !Number.isFinite(val)
      ) {
        throw new Error(
          messageOverrides?.notNumber ?? `${name} must be an array of numbers`
        )
      }
      if (val < 0 || (!allowZero && val === 0)) {
        throw new Error(
          messageOverrides?.sign ??
            `${name} values must be ${allowZero ? 'non-negative' : 'positive'}`
        )
      }
    }
  }

  /**
   * Converts frequency values in the current unit to Hz
   */
  private toHz(values: number[]): number[] {
    return values.map((value) => value * this.unitScaleFactor)
  }

  /**
   * Converts frequency values in Hz to the current unit
   */
  private fromHz(values: number[]): number[] {
    return values.map((value) => value / this.unitScaleFactor)
  }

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
    if (!Array.isArray(value)) {
      throw new Error('Frequency value must be an array')
    }
    for (const val of value) {
      if (typeof val !== 'number' || Number.isNaN(val) || !Number.isFinite(val)) {
        throw new Error('Frequency value must be an array of numbers')
      }
      if (val < 0) {
        throw new Error('Frequency values cannot be negative')
      }
    }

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
   * Frequency values expressed in Hz
   */
  set f_Hz(value: number[]) {
    this.validateNumericArray(value, 'Frequency value (Hz)', true, {
      notArray: 'Frequency value must be an array',
      notNumber: 'Frequency value must be an array of numbers',
      sign: 'Frequency values cannot be negative',
    })
    this.f_scaled = this.fromHz(value)
  }

  get f_Hz(): number[] {
    return this.toHz(this.f_scaled)
  }

  /**
   * Frequency values expressed in kHz
   */
  set f_kHz(value: number[]) {
    this.validateNumericArray(value, 'Frequency value (kHz)', true, {
      notArray: 'Frequency value must be an array',
      notNumber: 'Frequency value must be an array of numbers',
      sign: 'Frequency values cannot be negative',
    })
    const hzValues = value.map((v) => v * Frequency.FREQUENCY_SCALE_FACTORS.kHz)
    this.f_scaled = this.fromHz(hzValues)
  }

  get f_kHz(): number[] {
    return this.f_Hz.map((v) => v / Frequency.FREQUENCY_SCALE_FACTORS.kHz)
  }

  /**
   * Frequency values expressed in MHz
   */
  set f_MHz(value: number[]) {
    this.validateNumericArray(value, 'Frequency value (MHz)', true, {
      notArray: 'Frequency value must be an array',
      notNumber: 'Frequency value must be an array of numbers',
      sign: 'Frequency values cannot be negative',
    })
    const hzValues = value.map((v) => v * Frequency.FREQUENCY_SCALE_FACTORS.MHz)
    this.f_scaled = this.fromHz(hzValues)
  }

  get f_MHz(): number[] {
    return this.f_Hz.map((v) => v / Frequency.FREQUENCY_SCALE_FACTORS.MHz)
  }

  /**
   * Frequency values expressed in GHz
   */
  set f_GHz(value: number[]) {
    this.validateNumericArray(value, 'Frequency value (GHz)', true, {
      notArray: 'Frequency value must be an array',
      notNumber: 'Frequency value must be an array of numbers',
      sign: 'Frequency values cannot be negative',
    })
    const hzValues = value.map((v) => v * Frequency.FREQUENCY_SCALE_FACTORS.GHz)
    this.f_scaled = this.fromHz(hzValues)
  }

  get f_GHz(): number[] {
    return this.f_Hz.map((v) => v / Frequency.FREQUENCY_SCALE_FACTORS.GHz)
  }

  /**
   * Frequency values expressed in THz
   */
  set f_THz(value: number[]) {
    this.validateNumericArray(value, 'Frequency value (THz)', true, {
      notArray: 'Frequency value must be an array',
      notNumber: 'Frequency value must be an array of numbers',
      sign: 'Frequency values cannot be negative',
    })
    const hzValues = value.map((v) => v * Frequency.FREQUENCY_SCALE_FACTORS.THz)
    this.f_scaled = this.fromHz(hzValues)
  }

  get f_THz(): number[] {
    return this.f_Hz.map((v) => v / Frequency.FREQUENCY_SCALE_FACTORS.THz)
  }

  /**
   * Wavelengths expressed in meters
   */
  set wavelength_m(value: number[]) {
    this.validateNumericArray(value, 'Wavelength (m)', false, {
      notArray: 'Wavelength must be an array',
      notNumber: 'Wavelength must be an array of numbers',
      sign: 'Wavelength values must be positive',
    })
    const hzValues = value.map((val) => Frequency.SPEED_OF_LIGHT / val)
    this.f_scaled = this.fromHz(hzValues)
  }

  get wavelength_m(): number[] {
    return this.f_Hz.map((val) => Frequency.SPEED_OF_LIGHT / val)
  }

  /**
   * Wavelengths expressed in centimeters
   */
  set wavelength_cm(value: number[]) {
    this.validateNumericArray(value, 'Wavelength (cm)', false, {
      notArray: 'Wavelength must be an array',
      notNumber: 'Wavelength must be an array of numbers',
      sign: 'Wavelength values must be positive',
    })
    const meters = value.map((val) => val / 100)
    this.wavelength_m = meters
  }

  get wavelength_cm(): number[] {
    return this.wavelength_m.map((val) => val * 100)
  }

  /**
   * Wavelengths expressed in millimeters
   */
  set wavelength_mm(value: number[]) {
    this.validateNumericArray(value, 'Wavelength (mm)', false, {
      notArray: 'Wavelength must be an array',
      notNumber: 'Wavelength must be an array of numbers',
      sign: 'Wavelength values must be positive',
    })
    const meters = value.map((val) => val / 1000)
    this.wavelength_m = meters
  }

  get wavelength_mm(): number[] {
    return this.wavelength_m.map((val) => val * 1000)
  }

  /**
   * Wavelengths expressed in micrometers
   */
  set wavelength_um(value: number[]) {
    this.validateNumericArray(value, 'Wavelength (µm)', false, {
      notArray: 'Wavelength must be an array',
      notNumber: 'Wavelength must be an array of numbers',
      sign: 'Wavelength values must be positive',
    })
    const meters = value.map((val) => val / 1e6)
    this.wavelength_m = meters
  }

  get wavelength_um(): number[] {
    return this.wavelength_m.map((val) => val * 1e6)
  }

  /**
   * Wavelengths expressed in nanometers
   */
  set wavelength_nm(value: number[]) {
    this.validateNumericArray(value, 'Wavelength (nm)', false, {
      notArray: 'Wavelength must be an array',
      notNumber: 'Wavelength must be an array of numbers',
      sign: 'Wavelength values must be positive',
    })
    const meters = value.map((val) => val / 1e9)
    this.wavelength_m = meters
  }

  get wavelength_nm(): number[] {
    return this.wavelength_m.map((val) => val * 1e9)
  }
}
