-- Dharma Services Portal: PostgreSQL production schema
-- Apply only to a NEW database after reviewing with the project owner.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TYPE user_role AS ENUM ('ADMIN','HR','ACCOUNTS','EMPLOYEE');
CREATE TYPE record_status AS ENUM ('ACTIVE','INACTIVE');
CREATE TYPE attendance_code AS ENUM ('P','A','HD','WO','H','OT');
CREATE TYPE leave_kind AS ENUM ('PAID','UNPAID');
CREATE TYPE approval_status AS ENUM ('PENDING','APPROVED','REJECTED','CANCELLED');
CREATE TYPE payment_status AS ENUM ('PENDING','SUCCESS','FAILED','REVERSED');
CREATE TYPE payment_method AS ENUM ('CASH','BANK','UPI','OTHER');

CREATE TABLE app_users (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 employee_id UUID UNIQUE,
 email TEXT UNIQUE NOT NULL,
 password_hash TEXT NOT NULL,
 role user_role NOT NULL,
 is_active BOOLEAN NOT NULL DEFAULT TRUE,
 last_login_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE employees (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 employee_code TEXT UNIQUE NOT NULL,
 full_name TEXT NOT NULL,
 phone TEXT NOT NULL,
 email TEXT,
 address TEXT,
 designation TEXT NOT NULL,
 department TEXT NOT NULL,
 joining_date DATE NOT NULL,
 leaving_date DATE,
 monthly_salary NUMERIC(12,2) NOT NULL CHECK (monthly_salary >= 0),
 status record_status NOT NULL DEFAULT 'ACTIVE',
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 CHECK (leaving_date IS NULL OR leaving_date >= joining_date)
);
ALTER TABLE app_users ADD CONSTRAINT app_users_employee_fk
 FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE RESTRICT;

CREATE TABLE employee_documents (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE RESTRICT,
 document_type TEXT NOT NULL,
 storage_key TEXT NOT NULL,
 original_filename TEXT NOT NULL,
 mime_type TEXT NOT NULL,
 file_size BIGINT NOT NULL CHECK (file_size > 0),
 verification_status approval_status NOT NULL DEFAULT 'PENDING',
 uploaded_by UUID REFERENCES app_users(id) ON DELETE SET NULL,
 verified_by UUID REFERENCES app_users(id) ON DELETE SET NULL,
 verified_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE attendance (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE RESTRICT,
 work_date DATE NOT NULL,
 status attendance_code NOT NULL,
 overtime_hours NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (overtime_hours >= 0),
 note TEXT,
 created_by UUID REFERENCES app_users(id) ON DELETE SET NULL,
 updated_by UUID REFERENCES app_users(id) ON DELETE SET NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 UNIQUE(employee_id, work_date)
);

CREATE TABLE leave_records (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE RESTRICT,
 start_date DATE NOT NULL,
 end_date DATE NOT NULL,
 days NUMERIC(5,2) NOT NULL CHECK (days > 0 AND days <= 31),
 leave_type leave_kind NOT NULL,
 reason TEXT,
 status approval_status NOT NULL DEFAULT 'PENDING',
 reviewed_by UUID REFERENCES app_users(id) ON DELETE SET NULL,
 reviewed_at TIMESTAMPTZ,
 created_by UUID REFERENCES app_users(id) ON DELETE SET NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 CHECK (end_date >= start_date)
);

CREATE TABLE salary_rates (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 designation TEXT NOT NULL,
 monthly_salary NUMERIC(12,2) NOT NULL CHECK (monthly_salary >= 0),
 effective_from DATE NOT NULL,
 effective_to DATE,
 created_by UUID REFERENCES app_users(id) ON DELETE SET NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 CHECK (effective_to IS NULL OR effective_to >= effective_from),
 UNIQUE(designation,effective_from)
);

CREATE TABLE employee_advances (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE RESTRICT,
 advance_date DATE NOT NULL,
 amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
 amount_adjusted NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (amount_adjusted >= 0 AND amount_adjusted <= amount),
 method payment_method NOT NULL,
 reference TEXT,
 remarks TEXT,
 approved_by UUID REFERENCES app_users(id) ON DELETE SET NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE payroll_runs (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 payroll_month DATE NOT NULL,
 status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT','APPROVED','CLOSED')),
 created_by UUID REFERENCES app_users(id) ON DELETE SET NULL,
 approved_by UUID REFERENCES app_users(id) ON DELETE SET NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 UNIQUE(payroll_month)
);

CREATE TABLE payroll_items (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 payroll_run_id UUID NOT NULL REFERENCES payroll_runs(id) ON DELETE RESTRICT,
 employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE RESTRICT,
 monthly_salary NUMERIC(12,2) NOT NULL,
 payable_days NUMERIC(5,2) NOT NULL,
 gross_pay NUMERIC(12,2) NOT NULL,
 absence_deduction NUMERIC(12,2) NOT NULL DEFAULT 0,
 unpaid_leave_deduction NUMERIC(12,2) NOT NULL DEFAULT 0,
 half_day_deduction NUMERIC(12,2) NOT NULL DEFAULT 0,
 overtime_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
 advance_adjustment NUMERIC(12,2) NOT NULL DEFAULT 0,
 net_pay NUMERIC(12,2) NOT NULL,
 calculation_snapshot JSONB NOT NULL,
 UNIQUE(payroll_run_id,employee_id)
);

CREATE TABLE salary_payments (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 payroll_item_id UUID NOT NULL REFERENCES payroll_items(id) ON DELETE RESTRICT,
 amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
 method payment_method NOT NULL,
 status payment_status NOT NULL DEFAULT 'PENDING',
 provider TEXT,
 provider_reference TEXT UNIQUE,
 manual_reference TEXT,
 proof_storage_key TEXT,
 paid_at TIMESTAMPTZ,
 recorded_by UUID REFERENCES app_users(id) ON DELETE SET NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE email_logs (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 payment_id UUID NOT NULL REFERENCES salary_payments(id) ON DELETE RESTRICT,
 recipient TEXT NOT NULL,
 status TEXT NOT NULL CHECK (status IN ('QUEUED','SENT','FAILED')),
 provider_message_id TEXT,
 error_message TEXT,
 sent_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE audit_logs (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 actor_user_id UUID REFERENCES app_users(id) ON DELETE SET NULL,
 action TEXT NOT NULL,
 entity_type TEXT NOT NULL,
 entity_id TEXT NOT NULL,
 before_data JSONB,
 after_data JSONB,
 reason TEXT,
 ip_address INET,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX attendance_date_idx ON attendance(work_date);
CREATE INDEX attendance_employee_date_idx ON attendance(employee_id,work_date);
CREATE INDEX leave_employee_dates_idx ON leave_records(employee_id,start_date,end_date);
CREATE INDEX payments_item_status_idx ON salary_payments(payroll_item_id,status);
CREATE INDEX documents_employee_idx ON employee_documents(employee_id);
CREATE INDEX audit_entity_idx ON audit_logs(entity_type,entity_id,created_at DESC);
