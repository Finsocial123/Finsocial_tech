export interface ContactFormData {
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
}

export interface ContactField {
  id: keyof ContactFormData;
  label: string;
  required: boolean;
}