export type LeadFormState = {
  status: 'idle' | 'success' | 'error'
  errors?: Record<string, string>
  message?: string
}

export const initialLeadFormState: LeadFormState = { status: 'idle' }
