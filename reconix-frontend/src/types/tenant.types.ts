export type TenantStatus = 'active' | 'paused' | 'inactive';

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  status: TenantStatus;
  timezone: string;
  currency: string;
  createdAt: string;
  updatedAt: string;
}
