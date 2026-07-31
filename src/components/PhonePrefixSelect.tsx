'use client'

import { useState } from 'react'
import PhoneInput from 'react-phone-number-input'

export function PhonePrefixSelect() {
  const [value, setValue] = useState<string | undefined>()

  return (
    <>
      <PhoneInput
        defaultCountry="MX"
        international
        countryCallingCodeEditable={false}
        value={value}
        onChange={setValue}
      />
      <input type="hidden" name="contactPhone" value={value ?? ''} />
    </>
  )
}
