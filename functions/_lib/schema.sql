-- Cloudflare D1 schema for leads. Create with: npx wrangler d1 execute scbc-leads --file functions/_lib/schema.sql
CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  company_name TEXT,
  service TEXT NOT NULL,
  preferred_language TEXT,
  message TEXT NOT NULL,
  page TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  internal_sent INTEGER NOT NULL DEFAULT 0,
  confirm_sent INTEGER NOT NULL DEFAULT 0
);
-- Existing databases (before 18 Nov 2026): ALTER TABLE leads ADD COLUMN preferred_language TEXT;
CREATE INDEX IF NOT EXISTS leads_status ON leads (status, created_at);

-- TIN Registration submissions (created Nov 2026)
CREATE TABLE IF NOT EXISTS tin_registrations (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  reference TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL CHECK(type IN ('individual','company')),
  full_name TEXT NOT NULL,
  nic_passport TEXT NOT NULL,
  dob TEXT,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  mobile TEXT NOT NULL,
  email TEXT NOT NULL,
  business_nature TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  staff_notified INTEGER NOT NULL DEFAULT 0,
  client_notified INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS tin_reg_status ON tin_registrations (status, created_at);
CREATE INDEX IF NOT EXISTS tin_reg_ref ON tin_registrations (reference);

-- Taxpayer Registration submissions (unregistered TIN members)
CREATE TABLE IF NOT EXISTS tax_registrations (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  reference TEXT NOT NULL UNIQUE,
  nic TEXT NOT NULL,
  name_with_initials TEXT,
  salutation TEXT NOT NULL,
  full_name TEXT NOT NULL,
  dob TEXT NOT NULL,
  country_of_birth TEXT,
  gender TEXT NOT NULL CHECK(gender IN ('Male','Female')),
  preferred_language TEXT NOT NULL CHECK(preferred_language IN ('Sinhala','Tamil','English')),
  preferred_mode_of_alert TEXT NOT NULL CHECK(preferred_mode_of_alert IN ('SMS','Email')),
  source_of_income TEXT NOT NULL CHECK(source_of_income IN ('Employment','Business','Rent','Interest/Dividend','Other')),
  occupation_others TEXT,
  premises_no TEXT,
  address TEXT NOT NULL,
  postal_code TEXT,
  province TEXT NOT NULL,
  district TEXT NOT NULL,
  divisional_secretariat TEXT NOT NULL,
  grama_niladhari_division TEXT NOT NULL,
  mobile TEXT,
  whatsapp TEXT,
  home TEXT,
  gmail_address TEXT,
  bank_name TEXT,
  account_number TEXT,
  civil_status TEXT CHECK(civil_status IN ('Single','Married')),
  spouse_name TEXT,
  spouse_nic TEXT,
  spouse_tin TEXT,
  business_name TEXT,
  business_registration_no TEXT,
  principal_activity TEXT,
  date_of_commencement TEXT,
  business_premises_no TEXT,
  business_address TEXT,
  authorization_name TEXT NOT NULL,
  authorization_designation TEXT NOT NULL,
  authorization_date TEXT NOT NULL,
  authorization_signature INTEGER NOT NULL DEFAULT 0,
  consent INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending',
  staff_notified INTEGER NOT NULL DEFAULT 0,
  client_notified INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS tax_reg_status ON tax_registrations (status, created_at);
CREATE INDEX IF NOT EXISTS tax_reg_ref ON tax_registrations (reference);

