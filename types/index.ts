export type Urgency  = 'Low' | 'Medium' | 'High'
export type Category = 'Plumbing' | 'Electrical' | 'AC/HVAC' | 'Furniture' | 'Cleaning' | 'Other'
export type Status   = 'Open' | 'In Progress' | 'Resolved'
export type Property =
  | 'Palm Villa A'
  | 'Marina Heights 3B'
  | 'Downtown Suite 7'
  | 'JBR Studio 12'
  | 'Business Bay Loft'

export interface IssueFormData {
  property:    Property | ''
  category:    Category | ''
  urgency:     Urgency  | ''
  description: string
}

export interface IssueRecord extends IssueFormData {
  id:          string
  ticket_id:   string
  status:      Status
  photo_url:   string | null
  created_at:  string
}

export type FormErrors = Partial<Record<keyof IssueFormData, string>>
