import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("hr_platform.db");

// Initialize Database Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS departments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    department_id INTEGER,
    description TEXT,
    salary_range TEXT,
    location TEXT DEFAULT 'Remoto',
    contract_type TEXT DEFAULT 'Tiempo Completo',
    status TEXT DEFAULT 'open',
    FOREIGN KEY (department_id) REFERENCES departments(id)
  );

  CREATE TABLE IF NOT EXISTS candidates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    skills TEXT,
    experience_years INTEGER,
    location TEXT DEFAULT 'N/A',
    expected_salary REAL,
    resume_url TEXT
  );

  CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    job_id INTEGER,
    candidate_id INTEGER,
    status TEXT DEFAULT 'applied', -- applied, screening, interview, offer, hired, rejected
    applied_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (job_id) REFERENCES jobs(id),
    FOREIGN KEY (candidate_id) REFERENCES candidates(id)
  );

  CREATE TABLE IF NOT EXISTS employees (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    department_id INTEGER,
    hire_date DATE NOT NULL,
    base_salary REAL NOT NULL,
    location TEXT DEFAULT 'Ciudad de México',
    contract_type TEXT DEFAULT 'Indefinido',
    benefits_multiplier REAL DEFAULT 1.35, -- Estimate for legal benefits (IMSS, Infonavit, etc. in Mexico context)
    FOREIGN KEY (department_id) REFERENCES departments(id)
  );

  CREATE TABLE IF NOT EXISTS role_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employee_id INTEGER,
    role_title TEXT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE,
    FOREIGN KEY (employee_id) REFERENCES employees(id)
  );

  CREATE TABLE IF NOT EXISTS salary_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employee_id INTEGER,
    salary REAL NOT NULL,
    change_date DATE NOT NULL,
    reason TEXT,
    FOREIGN KEY (employee_id) REFERENCES employees(id)
  );
`);

// Seed initial data if empty
const deptCount = db.prepare("SELECT COUNT(*) as count FROM departments").get() as { count: number };
if (deptCount.count === 0) {
  db.prepare("INSERT INTO departments (name) VALUES (?)").run("Ingeniería");
  db.prepare("INSERT INTO departments (name) VALUES (?)").run("Ventas");
  db.prepare("INSERT INTO departments (name) VALUES (?)").run("Marketing");
  db.prepare("INSERT INTO departments (name) VALUES (?)").run("Recursos Humanos");

  // Seed some jobs
  db.prepare("INSERT INTO jobs (title, department_id, description, salary_range) VALUES (?, ?, ?, ?)").run(
    "Senior Fullstack Engineer", 1, "Expert in React and Node.js", "$60,000 - $80,000 MXN"
  );
  db.prepare("INSERT INTO jobs (title, department_id, description, salary_range) VALUES (?, ?, ?, ?)").run(
    "Account Executive", 2, "Drive sales growth", "$30,000 + Commissions"
  );

  // Seed some employees
  const emp1 = db.prepare("INSERT INTO employees (name, email, department_id, hire_date, base_salary) VALUES (?, ?, ?, ?, ?)").run(
    "Juan Pérez", "juan@empresa.com", 1, "2022-01-15", 55000
  );
  db.prepare("INSERT INTO role_history (employee_id, role_title, start_date) VALUES (?, ?, ?)").run(
    emp1.lastInsertRowid, "Junior Developer", "2022-01-15"
  );
  db.prepare("INSERT INTO salary_history (employee_id, salary, change_date, reason) VALUES (?, ?, ?, ?)").run(
    emp1.lastInsertRowid, 55000, "2022-01-15", "Contratación inicial"
  );
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // API Routes
  app.get("/api/dashboard/stats", (req, res) => {
    const totalEmployees = db.prepare("SELECT COUNT(*) as count FROM employees").get() as any;
    const openJobs = db.prepare("SELECT COUNT(*) as count FROM jobs WHERE status = 'open'").get() as any;
    const activeCandidates = db.prepare("SELECT COUNT(*) as count FROM applications WHERE status != 'rejected' AND status != 'hired'").get() as any;
    const monthlyPayroll = db.prepare("SELECT SUM(base_salary * benefits_multiplier) as total FROM employees").get() as any;

    res.json({
      totalEmployees: totalEmployees.count,
      openJobs: openJobs.count,
      activeCandidates: activeCandidates.count,
      monthlyPayroll: monthlyPayroll.total || 0
    });
  });

  app.get("/api/employees", (req, res) => {
    const employees = db.prepare(`
      SELECT e.*, d.name as department_name 
      FROM employees e 
      JOIN departments d ON e.department_id = d.id
    `).all();
    res.json(employees);
  });

  app.get("/api/employees/:id/history", (req, res) => {
    const roles = db.prepare("SELECT * FROM role_history WHERE employee_id = ? ORDER BY start_date DESC").all(req.params.id);
    const salaries = db.prepare("SELECT * FROM salary_history WHERE employee_id = ? ORDER BY change_date DESC").all(req.params.id);
    res.json({ roles, salaries });
  });

  app.get("/api/jobs", (req, res) => {
    const jobs = db.prepare(`
      SELECT j.*, d.name as department_name 
      FROM jobs j 
      JOIN departments d ON j.department_id = d.id
    `).all();
    res.json(jobs);
  });

  app.get("/api/applications", (req, res) => {
    const apps = db.prepare(`
      SELECT a.*, c.name as candidate_name, c.email as candidate_email, j.title as job_title
      FROM applications a
      JOIN candidates c ON a.candidate_id = c.id
      JOIN jobs j ON a.job_id = j.id
      ORDER BY a.applied_at DESC
    `).all();
    res.json(apps);
  });

  app.post("/api/applications/status", (req, res) => {
    const { id, status } = req.body;
    db.prepare("UPDATE applications SET status = ? WHERE id = ?").run(status, id);
    res.json({ success: true });
  });

  app.get("/api/departments", (req, res) => {
    const depts = db.prepare("SELECT * FROM departments").all();
    res.json(depts);
  });

  app.post("/api/employees", (req, res) => {
    const { name, email, department_id, hire_date, base_salary, role_title, location, contract_type } = req.body;
    const info = db.prepare("INSERT INTO employees (name, email, department_id, hire_date, base_salary, location, contract_type) VALUES (?, ?, ?, ?, ?, ?, ?)").run(
      name, email, department_id, hire_date, base_salary, location || 'Ciudad de México', contract_type || 'Indefinido'
    );
    const employeeId = info.lastInsertRowid;
    
    db.prepare("INSERT INTO role_history (employee_id, role_title, start_date) VALUES (?, ?, ?)").run(
      employeeId, role_title, hire_date
    );
    db.prepare("INSERT INTO salary_history (employee_id, salary, change_date, reason) VALUES (?, ?, ?, ?)").run(
      employeeId, base_salary, hire_date, "Contratación inicial"
    );
    
    res.json({ success: true, id: employeeId });
  });

  app.post("/api/jobs", (req, res) => {
    const { title, department_id, description, salary_range, location, contract_type } = req.body;
    const info = db.prepare("INSERT INTO jobs (title, department_id, description, salary_range, location, contract_type) VALUES (?, ?, ?, ?, ?, ?)").run(
      title, department_id, description, salary_range, location || 'Remoto', contract_type || 'Tiempo Completo'
    );
    res.json({ success: true, id: info.lastInsertRowid });
  });

  app.get("/api/candidates", (req, res) => {
    const candidates = db.prepare("SELECT * FROM candidates").all();
    res.json(candidates);
  });

  app.post("/api/candidates", (req, res) => {
    const { name, email, skills, experience_years, location, expected_salary } = req.body;
    const info = db.prepare("INSERT INTO candidates (name, email, skills, experience_years, location, expected_salary) VALUES (?, ?, ?, ?, ?, ?)").run(
      name, email, skills, experience_years, location || 'N/A', expected_salary || 0
    );
    res.json({ success: true, id: info.lastInsertRowid });
  });

  app.get("/api/search", (req, res) => {
    const query = `%${req.query.q}%`;
    const employees = db.prepare("SELECT 'employee' as type, id, name as title, email as subtitle FROM employees WHERE name LIKE ? OR email LIKE ?").all(query, query);
    const jobs = db.prepare("SELECT 'job' as type, id, title, salary_range as subtitle FROM jobs WHERE title LIKE ?").all(query);
    const candidates = db.prepare("SELECT 'candidate' as type, id, name as title, email as subtitle FROM candidates WHERE name LIKE ? OR email LIKE ?").all(query, query);
    
    res.json([...employees, ...jobs, ...candidates]);
  });

  app.post("/api/employees/:id/salary", (req, res) => {
    const { salary, reason, date } = req.body;
    db.prepare("UPDATE employees SET base_salary = ? WHERE id = ?").run(salary, req.params.id);
    db.prepare("INSERT INTO salary_history (employee_id, salary, change_date, reason) VALUES (?, ?, ?, ?)").run(
      req.params.id, salary, date, reason
    );
    res.json({ success: true });
  });

  app.post("/api/applications/:id/hire", (req, res) => {
    const { id } = req.params;
    const { base_salary, hire_date, role_title } = req.body;
    
    const app = db.prepare(`
      SELECT a.*, c.name, c.email, j.department_id 
      FROM applications a
      JOIN candidates c ON a.candidate_id = c.id
      JOIN jobs j ON a.job_id = j.id
      WHERE a.id = ?
    `).get(id) as any;

    if (!app) return res.status(404).json({ error: "Application not found" });

    const info = db.prepare("INSERT INTO employees (name, email, department_id, hire_date, base_salary) VALUES (?, ?, ?, ?, ?)").run(
      app.name, app.email, app.department_id, hire_date, base_salary
    );
    const employeeId = info.lastInsertRowid;

    db.prepare("INSERT INTO role_history (employee_id, role_title, start_date) VALUES (?, ?, ?)").run(
      employeeId, role_title, hire_date
    );
    db.prepare("INSERT INTO salary_history (employee_id, salary, change_date, reason) VALUES (?, ?, ?, ?)").run(
      employeeId, base_salary, hire_date, "Contratación"
    );

    db.prepare("UPDATE applications SET status = 'hired' WHERE id = ?").run(id);
    db.prepare("UPDATE jobs SET status = 'closed' WHERE id = ?").run(app.job_id);

    res.json({ success: true, employeeId });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  const PORT = 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
