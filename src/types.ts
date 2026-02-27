export interface Department {
  id: number;
  name: string;
}

export interface Job {
  id: number;
  title: string;
  department_id: number;
  department_name: string;
  description: string;
  salary_range: string;
  location: string;
  contract_type: string;
  status: 'open' | 'closed';
}

export interface Candidate {
  id: number;
  name: string;
  email: string;
  skills: string;
  experience_years: number;
  location: string;
  expected_salary: number;
  resume_url: string;
}

export interface Application {
  id: number;
  job_id: number;
  candidate_id: number;
  candidate_name: string;
  candidate_email: string;
  job_title: string;
  status: 'applied' | 'screening' | 'interview' | 'offer' | 'hired' | 'rejected';
  applied_at: string;
}

export interface EmployeeDocument {
  id: number;
  type_id: string;
  name: string;
  status: 'valid' | 'expiring' | 'expired' | 'missing';
  expiry_date: string | null;
  file_url: string | null;
}

export interface Employee {
  id: number;
  name: string;
  email: string;
  department_id: number;
  department_name: string;
  hire_date: string;
  base_salary: number;
  location: string;
  contract_type: string;
  benefits_multiplier: number;
  documents?: EmployeeDocument[];
}

export interface RoleHistory {
  id: number;
  employee_id: number;
  role_title: string;
  start_date: string;
  end_date: string | null;
}

export interface SalaryHistory {
  id: number;
  employee_id: number;
  salary: number;
  change_date: string;
  reason: string;
}

export interface DashboardStats {
  totalEmployees: number;
  openJobs: number;
  activeCandidates: number;
  monthlyPayroll: number;
}
