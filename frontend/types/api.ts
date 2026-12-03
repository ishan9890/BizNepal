export type User = {
  id: string;
  email: string;
  full_name: string;
  email_verified_at: string | null;
};

export type Business = {
  id: string;
  name: string;
  industry: string;
  currency: string;
  timezone: string;
};

export type BusinessWithRole = Business & { role: string };