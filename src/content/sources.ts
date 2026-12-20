/**
 * Where every hardware number on the site comes from. Copy may only quote a
 * figure that is listed here. `verified: false` means the value was taken from
 * the official page but not yet re-checked word for word (the Raspberry Pi site
 * blocks automated fetches); see CHANGELOG.md.
 */
export interface Source {
  claim: string
  url: string
  verified: boolean
}

export const sources: Record<string, Source> = {
  piZeroSoc: {
    claim: 'Raspberry Pi Zero: Broadcom BCM2835, 1 GHz single-core CPU, 512 MB RAM',
    url: 'https://www.raspberrypi.com/products/raspberry-pi-zero/',
    verified: false,
  },
  piZeroIo: {
    claim:
      'Raspberry Pi Zero: mini HDMI, micro USB OTG, micro USB power, microSD, unpopulated 40-pin GPIO header',
    url: 'https://www.raspberrypi.com/products/raspberry-pi-zero/',
    verified: false,
  },
  piZeroSize: {
    claim: 'Raspberry Pi Zero: 65 mm × 30 mm',
    url: 'https://www.raspberrypi.com/products/raspberry-pi-zero/',
    verified: false,
  },
}
