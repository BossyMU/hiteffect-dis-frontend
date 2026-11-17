import type { AppNotification, User } from '@/types'
import { request, requestFile, tokenStore } from './client'

export interface RegisterInput {
  email: string
  password: string
  shopName: string
  contactName: string
  phone: string
  address: string
}

export type ProfileInput = Partial<
  Pick<
    User,
    'shopName' | 'contactName' | 'phone' | 'address' | 'legalName' | 'taxId' | 'branchCode' | 'taxAddress'
  >
>

export const authApi = {
  login: (email: string, password: string) =>
    request<{ token: string; user: User }>('/auth/login', { method: 'POST', body: { email, password } }),
  register: (input: RegisterInput) =>
    request<{ ok: true }>('/auth/register', { method: 'POST', body: input }),
  /** E-mails a one-time link to set a new password. The same answer whether or not the e-mail has an account. */
  forgotPassword: (email: string) =>
    request<{ ok: true; minutes: number }>('/auth/forgot-password', { method: 'POST', body: { email } }),
  /** Is the e-mailed link still good, and for which account. */
  checkPasswordReset: (token: string) =>
    request<{ email: string }>('/auth/reset-password/check', { method: 'POST', body: { token } }),
  resetPassword: (token: string, password: string) =>
    request<{ email: string }>('/auth/reset-password', { method: 'POST', body: { token, password } }),
  me: () => request<User>('/me'),
  /** A receipt's PDF: the shop's own, or any for staff. */
  receiptPdf: (id: string) => requestFile(`/me/receipts/${id}/pdf`),
  updateProfile: (input: ProfileInput) => request<User>('/me', { method: 'PATCH', body: input }),
  changePassword: (currentPassword: string, newPassword: string) =>
    // Other logins of the account stop working; the new token keeps this one logged in.
    request<{ token: string }>('/me/password', {
      method: 'POST',
      body: { currentPassword, newPassword },
    }).then(({ token }) => tokenStore.set(token)),
  notifications: () => request<AppNotification[]>('/me/notifications'),
  markNotificationsRead: () => request<void>('/me/notifications/read', { method: 'POST' }),
}
