export type DashboardUser = {
  id: string
  email: string
  displayName: string
  createdAt: string
}
export type DashboardSession = {
  user: DashboardUser | null
  publicUrl: string
  dashboardUrl: string
}
