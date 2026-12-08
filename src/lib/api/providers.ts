import { api } from './client'

export const providersApi = {
  getMyProfile: () => api.get('/providers/me').then(r => r.data),
  updateProfile: (data: any) => api.put('/providers/me', data).then(r => r.data),
  updateSettings: (data: any) => api.put('/providers/me/settings', data).then(r => r.data),
  changePassword: (data: any) => api.post('/providers/me/security/password', data).then(r => r.data),
  deactivateAccount: () => api.post('/providers/me/security/deactivate').then(r => r.data),
  clearData: () => api.post('/providers/me/clear-data').then(r => r.data),
  deleteProfileAndFacility: () => api.delete('/providers/me/delete-account').then(r => r.data),
  getActivityLogs: (params?: { page?: number; limit?: number }) => api.get('/providers/me/activity', { params }).then(r => r.data),
  getStats: () => api.get('/providers/stats').then(r => r.data),
  getStaff: () => api.get('/staff').then(r => r.data),
  createStaff: (data: any) => api.post('/staff', data).then(r => r.data),
  updateStaff: (id: string, data: any) => api.put(`/staff/${id}`, data).then(r => r.data),
  deleteStaff: (id: string) => api.delete(`/staff/${id}`).then(r => r.data),
  uploadPhoto: (file: File) => {
    const form = new FormData()
    form.append('file', file)
    return api.post('/providers/me/photo', form).then(r => r.data)
  },
  uploadBanner: (file: File) => {
    const form = new FormData()
    form.append('file', file)
    return api.post('/providers/me/banner', form).then(r => r.data)
  },
  uploadLogo: (file: File) => {
    const form = new FormData()
    form.append('file', file)
    return api.post('/providers/me/logo', form).then(r => r.data)
  },
  deleteLogo: () => api.delete('/providers/me/logo').then(r => r.data),
  submitReview: (data: { rating: number, reviewText: string }) => api.post('/platform/reviews', data).then(r => r.data),
  getReviews: () => api.get('/providers/reviews').then(r => r.data),
  // Inventory aliases
  getProducts: (params?: any) => inventoryApi.list(params),
  updateProduct: (id: string, data: any) => inventoryApi.update(id, data),
  deleteProduct: (id: string) => inventoryApi.delete(id),
  getRestockHistory: (params?: any) => api.get('/inventory/restock/history', { params }).then(r => r.data),
  // Expense aliases
  getExpenses: (params?: any) => expensesApi.list(params),
  createExpense: (data: any) => expensesApi.create(data),
  deleteExpense: (id: string) => expensesApi.delete(id),
  getSales: (params?: any) => salesApi.list(params),
  getCustomers: (params?: any) => customersApi.list(params),
  getServices: () => servicesApi.list(),
  getRequests: (params?: any) => requestsApi.list(params),
}

export const salesApi = {
  list: (params?: { customerId?: string; page?: number; search?: string; date?: string; status?: string; source?: string; limit?: number; sortBy?: string; sortOrder?: string; includeStats?: boolean }) => api.get('/sales', { params }).then(r => r.data),
  create: (data: any) => api.post('/sales', data).then(r => r.data),
  getDetails: (id: string) => api.get(`/sales/${id}`).then(r => r.data),
  shareReceiptEmail: (id: string, email: string) => api.post(`/sales/${id}/share-email`, { email }).then(r => r.data),
  void: (id: string, reason?: string) => api.patch(`/sales/${id}/void`, { reason }).then(r => r.data),
  vendorMpesaPush: (data: { phone: string; amount: number; reference: string; saleId?: string; customerName?: string }) => api.post('/sales/mpesa-push', data).then(r => r.data),
  vendorKcbPush: (data: { phone: string; amount: number; reference: string; saleId?: string; customerName?: string }) => api.post('/sales/kcb-push', data).then(r => r.data),
}

export const subscriptionsApi = {
  getMe: () => api.get('/subscriptions/me').then(r => r.data),
  getBillingHistory: (params?: { page?: number; limit?: number; status?: string; plan?: string; sortBy?: string; sortOrder?: string }) => api.get('/subscriptions/history', { params }).then(r => r.data),
  renew: (phone: string, months?: number, plan?: string) => api.post('/subscriptions/renew', { phone, months, plan }).then(r => r.data),
  changePlan: (plan: string, phone: string, months?: number) => api.post('/subscriptions/change-plan', { plan, phone, months }).then(r => r.data),
  verify: (paymentId: string) => api.get(`/subscriptions/verify/${paymentId}`).then(r => r.data),
  submitManualPayment: (data: { planName: string, mpesaCode: string, amount?: number, phone?: string, months?: number }) => api.post('/subscriptions/manual', data).then(r => r.data),
  getPayouts: () => api.get('/subscriptions/payouts').then(r => r.data),
  getReferrals: () => api.get('/subscriptions/referrals').then(r => r.data),
  applyPromoCode: (code: string) => api.post('/subscriptions/promo/apply', { code }).then(r => r.data),
}

export const inventoryApi = {
  list: (params?: { page?: number; search?: string; category?: string; limit?: number; sortBy?: string; sortOrder?: string; includeStats?: boolean }) => api.get('/inventory', { params }).then(r => r.data),
  create: (data: any) => api.post('/inventory', data).then(r => r.data),
  update: (id: string, data: any) => api.put(`/inventory/${id}`, data).then(r => r.data),
  adjustStock: (id: string, quantity: number, reason: string) => api.post(`/inventory/${id}/adjust`, { quantity, reason }).then(r => r.data),
  uploadImage: (id: string, file: File) => {
    const form = new FormData()
    form.append('file', file)
    return api.post(`/inventory/${id}/image`, form).then(r => r.data)
  },
  delete: (id: string) => api.delete(`/inventory/${id}`).then(r => r.data),
}

export const expensesApi = {
  list: (params?: { page?: number; search?: string; category?: string; limit?: number; sortBy?: string; sortOrder?: string }) => api.get('/expenses', { params }).then(r => r.data),
  create: (data: any) => api.post('/expenses', data).then(r => r.data),
  getById: (id: string) => api.get(`/expenses/${id}`).then(r => r.data.data),
  delete: (id: string) => api.delete(`/expenses/${id}`).then(r => r.data),
}

export const customersApi = {
  list: (params?: { page?: number; search?: string; limit?: number; sortBy?: string; sortOrder?: string }) => api.get('/customers', { params }).then(r => r.data),
  create: (data: any) => api.post('/customers', data).then(r => r.data),
  update: (id: string, data: any) => api.put(`/customers/${id}`, data).then(r => r.data),
  delete: (id: string) => api.delete(`/customers/${id}`).then(r => r.data),
  getSales: (id: string) => api.get('/sales', { params: { customerId: id } }).then(r => r.data),
}

export const servicesApi = {
  list: () => api.get('/services').then(r => r.data),
  create: (data: any) => api.post('/services', data).then(r => r.data),
  update: (id: string, data: any) => api.put(`/services/${id}`, data).then(r => r.data),
  delete: (id: string) => api.delete(`/services/${id}`).then(r => r.data),
}

export const requestsApi = {
  list: (params?: { status?: string; page?: number }) =>
    api.get('/requests', { params }).then(r => r.data),
  updateStatus: (id: string, status: string, voidSale?: boolean) =>
    api.put(`/requests/${id}/status`, { status, ...(voidSale !== undefined ? { voidSale } : {}) }).then(r => r.data),
  delete: (id: string) =>
    api.delete(`/requests/${id}`).then(r => r.data),
  clear: (status: 'COMPLETED' | 'ALL' = 'ALL') =>
    api.post('/requests/clear', { status }).then(r => r.data),
}

export const paymentsApi = {
  stkPush: (data: { phone: string; amount: number; reference: string }) => 
    api.post('/payments/mpesa/stk-push', data).then(r => r.data),
  getMpesaLogs: (params?: { page?: number; limit?: number; sortOrder?: string }) =>
    api.get('/payments/mpesa/logs', { params }).then(r => r.data),
  kcbStkPush: (data: { phone: string; amount: number; reference: string }) => 
    api.post('/payments/kcb/stk-push', data).then(r => r.data),
}

export const adminApi = {
  // Existing methods (kept unchanged below)
  // Admin stats and health endpoints
  getStats: (timeframe?: string) => api.get('/admin/stats', { params: { timeframe } }).then(r => r.data),
  getHealth: () => api.get('/admin/health').then(r => r.data),
  getSystemHealth: () => api.get('/admin/health').then(r => r.data),
  getTenants: (params?: { page?: number; search?: string; status?: string; planName?: string; limit?: number; all?: boolean }) =>
    api.get('/admin/tenants', { params }).then(r => r.data),
  // New: update only regional settings (currency & timezone)
  updateRegionalSettings: (data: { DEFAULT_CURRENCY?: string; TIMEZONE?: string }) =>
    api.put('/admin/settings', data).then(r => r.data),
    // New method to upgrade a tenant's plan
    upgradePlan: (tenantId: string, payload: string | {
      plan?: string
      planName?: string
      days?: number
      extraDays?: number
      exactEndDate?: string
      mode?: 'EXTEND' | 'SET_FROM_TODAY' | 'TRIAL' | 'KEEP_OR_30'
      customMonthlyPrice?: number | null
      billingNote?: string | null
      referredById?: string | null
      referrerCode?: string | null
      reason?: string
      recordPayment?: { amount: number; method?: string; receipt?: string; phone?: string }
    }) =>
      api.put(`/admin/tenants/${tenantId}/plan`, typeof payload === 'string' ? { plan: payload } : payload).then(r => r.data),
  // Fallback photo upload if /admin/me/photo route is unavailable
  uploadAdminPhoto: (file: File) => {
    const formData = new FormData();
    formData.append('photo', file);
    return api.post('/admin/profile/photo', formData).then(r => r.data);
  },
  // Existing methods

  // ... (other existing methods omitted for brevity)
  // New method for admin profile update (different endpoint if needed)
  updateAdminProfile: (data: any) => api.put('/admin/profile', data).then(r => r.data),
  // Keep existing updateProfile for backward compatibility
  updateProfile: (data: any) => api.put('/admin/me', data).then(r => r.data),
  uploadPhoto: (file: File) => {
    const formData = new FormData();
    formData.append('photo', file);
    return api.post('/admin/me/photo', formData).then(r => r.data);
  },
  // ... rest of the object remains unchanged


  suspendTenant: (id: string) => api.put(`/admin/tenants/${id}/suspend`).then(r => r.data),
  activateTenant: (id: string) => api.put(`/admin/tenants/${id}/activate`).then(r => r.data),
  extendSubscription: (id: string, plan: string, extraDays: number) =>
    api.put(`/admin/tenants/${id}/extend`, { plan, extraDays }).then(r => r.data),
  extendPlan: (id: string, extraDays: number, plan?: string) =>
    api.put(`/admin/tenants/${id}/extend`, { extraDays, plan }).then(r => r.data),
  createTenant: (data: any) => api.post('/admin/tenants', data).then(r => r.data),
  getUsers: (params?: { page?: number; search?: string; role?: string; limit?: number }) => api.get('/admin/users', { params }).then(r => r.data),
  deleteUser: (id: string) => api.delete(`/admin/users/${id}`).then(r => r.data),
  getSubscriptions: (params?: { page?: number; search?: string; status?: string; planName?: string; limit?: number }) => api.get('/admin/subscriptions', { params }).then(r => r.data),
  getReferralRegistry: () => api.get('/admin/subscriptions/referrers').then(r => r.data),
  getPendingSubscriptionPayments: () => api.get('/admin/subscriptions/pending-payments').then(r => r.data),
  approveSubscriptionPayment: (paymentId: string, payload?: { plan?: string; days?: number; amount?: number; customMonthlyPrice?: number | null; billingNote?: string | null }) =>
    api.post(`/admin/subscriptions/payments/${paymentId}/approve`, payload || {}).then(r => r.data),
  rejectSubscriptionPayment: (paymentId: string, reason?: string) =>
    api.post(`/admin/subscriptions/payments/${paymentId}/reject`, { reason }).then(r => r.data),
  sendSubscriptionStkPrompt: (tenantId: string, payload: {
    phone?: string
    amount: number
    plan?: 'PLUS' | 'MAX'
    days?: number
    saveAgreedRate?: boolean
    billingNote?: string
  }) => api.post(`/admin/tenants/${tenantId}/stk-prompt`, payload).then(r => r.data),
  verifyAdminSubscriptionPayment: (paymentId: string) =>
    api.get(`/admin/subscriptions/payments/${paymentId}/verify`).then(r => r.data),
  updateTenant: (id: string, data: any) => api.put(`/admin/tenants/${id}`, data).then(r => r.data),
  getSessions: () => api.get('/admin/sessions').then(r => r.data),
  terminateSession: (id: string) => api.put(`/admin/sessions/${id}/terminate`).then(r => r.data),
  getUserActivity: (userId: string) => api.get(`/admin/users/${userId}/activity`).then(r => r.data),
  getUserValue: (id: string) => api.get(`/admin/users/${id}/value`).then(r => r.data),
  getTenantValue: (id: string) => api.get(`/admin/tenants/${id}/value`).then(r => r.data),
  impersonateUser: (userId: string) => api.post(`/admin/users/${userId}/impersonate`).then(r => r.data),
  deleteTenant: (id: string) => api.delete(`/admin/tenants/${id}`).then(r => r.data),
  resolveAllTickets: () => api.post('/admin/support/resolve-all').then(r => r.data),
  restartCluster: () => api.post('/admin/system/restart').then(r => r.data),
  getSystemEvents: (params?: any) => api.get('/admin/system-events', { params }).then(r => r.data),
  pruneSystemEvents: (days: number) => api.post('/admin/system-events/prune', { days }).then(r => r.data),
  getNotifications: (params?: { search?: string, page?: number, limit?: number }) => api.get('/admin/notifications', { params }).then(r => r.data),
  deleteNotification: (id: string) => api.delete(`/admin/notifications/${id}`).then(r => r.data),
  runReportQuery: (data: any) => api.post('/admin/reports/query', data).then(r => r.data),
  getSchedules: () => api.get('/admin/schedules').then(r => r.data),
  getSettings: () => api.get('/admin/settings').then(r => r.data),
  updateSettings: (data: any) => api.put('/admin/settings', data).then(r => r.data),
  getActivityLogs: (params?: { page?: number; limit?: number; search?: string; category?: string }) => api.get('/admin/activity', { params }).then(r => r.data),
  getTransactions: (params?: { page?: number; limit?: number; status?: string; method?: string; search?: string; type?: string }) => api.get('/admin/transactions', { params }).then(r => r.data),
  getTransactionDetail: (id: string) => api.get(`/admin/transactions/${id}`).then(r => r.data),

  generatePromoCode: (data: { planName: string, durationDays: number, maxUses?: number, assignedPhone?: string }) =>
    api.post('/subscriptions/promo/generate', data).then(r => r.data),
  getReviews: (params?: { page?: number; limit?: number; status?: number }) => api.get('/admin/reviews', { params }).then(r => r.data),
  updateReviewStatus: (id: string, status: number) => api.patch(`/admin/reviews/${id}`, { status }).then(r => r.data),
  getPayouts: () => api.get('/admin/payouts').then(r => r.data),
  markPayoutPaid: (tenantId: string, data: { payoutId?: string, disburse?: boolean } = {}) => api.post(`/admin/payouts/${tenantId}/mark-paid`, data).then(r => r.data),
  updatePayoutStatus: (payoutId: string, status: 'PENDING' | 'PAID' | 'FAILED', note?: string) =>
    api.patch(`/admin/payouts/${payoutId}/status`, { status, note }).then(r => r.data),
  updateReferralPayoutStatus: (tenantId: string, status: 'PENDING' | 'PAID', scope: 'referee' | 'referrer' = 'referee') =>
    api.patch(`/admin/referrals/${tenantId}/payout-status`, { status, scope }).then(r => r.data),
  getVaultStats: () => api.get('/admin/finance/vault').then(r => r.data),
  getMedia: (params?: {
    page?: number;
    limit?: number;
    search?: string;
    folder?: string;
    owner?: string;
    type?: string;
    refresh?: boolean;
  }) => api.get('/admin/media', { params }).then(r => r.data),
  uploadMedia: (formData: FormData) => api.post('/admin/media/upload', formData).then(r => r.data),
  updateMedia: (data: { path: string; newName?: string; newFolder?: string; tenantId?: string }) => api.put('/admin/media/update', data).then(r => r.data),
  assignMediaProvider: (paths: string[], tenantId: string) => api.post('/admin/media/assign', { paths, tenantId }).then(r => r.data),
  deleteMedia: (path: string) => api.post('/admin/media/delete', { path }).then(r => r.data),
  bulkDeleteMedia: (paths: string[]) => api.post('/admin/media/bulk-delete', { paths }).then(r => r.data),
  testB2C: (data: { phone: string, amount: number, remarks?: string }) => api.post('/admin/test-b2c', data).then(r => r.data),
  clearTable: (table: string, tenantId?: string) => api.post('/admin/data/clear-table', { table, tenantId }).then(r => r.data),
  deleteRecord: (table: string, id: string) => api.post('/admin/data/delete-record', { table, id }).then(r => r.data),
  downloadDatabaseBackup: (onDownloadProgress?: (progressEvent: any) => void) => api.get('/admin/backup/db', { responseType: 'blob', onDownloadProgress }).then(r => r.data),
  getCloudBackupStatus: (refresh = false) => api.get('/admin/backup/cloud-status', { params: refresh ? { refresh: '1' } : undefined }).then(r => r.data),
  triggerCloudBackup: () => api.post('/admin/backup/cloud-trigger').then(r => r.data),
  restoreDatabaseBackup: (file: File, passphrase: string, onUploadProgress?: (progressEvent: any) => void) => {
    const formData = new FormData()
    formData.append('sqlFile', file)
    formData.append('passphrase', passphrase)
    return api.post('/admin/backup/restore', formData, { onUploadProgress }).then(r => r.data)
  },
  downloadPlatformReport: async () => {
    try {
      const res = await api.get('/admin/reports/export', { responseType: 'blob' })
      const blob = new Blob([res.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      const d = new Date()
      const stamp = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
      a.href = url
      a.download = `hlynk_report_${stamp}.xlsx`
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (err: any) {
      if (err.response?.data instanceof Blob) {
        const text = await err.response.data.text()
        try {
          const json = JSON.parse(text)
          throw new Error(json.message || 'Failed to download report')
        } catch (_) {
          throw new Error(text || 'Failed to download report')
        }
      }
      throw err
    }
  }
}

