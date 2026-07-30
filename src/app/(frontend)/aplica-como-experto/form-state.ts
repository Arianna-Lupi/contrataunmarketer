export type AplicacionFormState = {
  status: 'idle' | 'success' | 'error'
  errors?: Record<string, string>
  message?: string
}

export const initialAplicacionFormState: AplicacionFormState = { status: 'idle' }
