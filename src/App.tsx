import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Briefcase, 
  TrendingUp, 
  DollarSign, 
  ChevronRight, 
  Search, 
  Filter,
  MoreVertical,
  Plus,
  LayoutDashboard,
  UserPlus,
  CreditCard,
  History,
  MapPin,
  CheckCircle2,
  XCircle,
  Clock,
  MessageSquare,
  Globe,
  Send,
  Sparkles,
  Bot,
  BarChart3,
  BookOpen,
  ShieldCheck,
  Zap,
  FileText,
  AlertTriangle,
  CheckCircle,
  Upload
} from 'lucide-react';
import { motion, AnimatePresence, LayoutGroup } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import { DashboardStats, Employee, Job, Application, RoleHistory, SalaryHistory } from './types';
import { MARKET_CONFIG, UI_TRENDS_2026 } from './constants';

// --- Components ---

const Sidebar = ({ activeTab, setActiveTab, country, setCountry }: { 
  activeTab: string, 
  setActiveTab: (tab: string) => void,
  country: 'Mexico' | 'USA',
  setCountry: (c: 'Mexico' | 'USA') => void
}) => {
  const config = MARKET_CONFIG[country];
  const menuItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: config.labels.dashboard },
    { id: 'recruitment', icon: UserPlus, label: config.labels.recruitment },
    { id: 'employees', icon: Users, label: config.labels.employees },
    { id: 'payroll', icon: CreditCard, label: config.labels.payroll },
  ];

  return (
    <div className="w-64 h-screen bg-slate-950 text-slate-300 flex flex-col fixed left-0 top-0 z-50 border-r border-slate-800/50">
      <div className="p-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/20 rotate-3">
            <TrendingUp className="text-white" size={24} />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tighter">
            Porteo<span className="text-orange-500">Hr</span>
          </h1>
        </div>
        <p className="text-[10px] text-slate-500 uppercase tracking-[0.2em] font-bold ml-1">Logistics & HR Excellence</p>
      </div>

      <div className="px-6 mb-8">
        <div className="p-4 bg-slate-900/50 rounded-2xl border border-slate-800/50 backdrop-blur-xl">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
            <Globe size={10} className="text-orange-500" /> {config.labels.marketLabel}
          </p>
          <div className="flex p-1 bg-slate-950 rounded-xl gap-1">
            <button 
              onClick={() => setCountry('Mexico')}
              className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${country === 'Mexico' ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/10' : 'text-slate-500 hover:text-slate-300'}`}
            >
              MX
            </button>
            <button 
              onClick={() => setCountry('USA')}
              className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${country === 'USA' ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/10' : 'text-slate-500 hover:text-slate-300'}`}
            >
              US
            </button>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        <LayoutGroup>
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all relative group ${
                activeTab === item.id 
                  ? 'text-white' 
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              {activeTab === item.id && (
                <motion.div 
                  layoutId="sidebar-active"
                  className="absolute inset-0 bg-slate-800/50 border border-slate-700/50 rounded-xl z-0"
                  transition={UI_TRENDS_2026.animations.spring}
                />
              )}
              <item.icon size={18} className={`relative z-10 transition-colors ${activeTab === item.id ? 'text-orange-500' : 'group-hover:text-slate-300'}`} />
              <span className="font-bold text-xs relative z-10 tracking-tight">{item.label}</span>
              {activeTab === item.id && (
                <motion.div 
                  layoutId="sidebar-dot"
                  className="absolute right-4 w-1 h-1 bg-orange-500 rounded-full z-10"
                />
              )}
            </button>
          ))}
        </LayoutGroup>
      </nav>

      <div className="p-6 border-t border-slate-900 bg-slate-950/50">
        <div className="flex items-center gap-3 p-2 rounded-2xl hover:bg-slate-900/50 transition-colors cursor-pointer group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-700 to-slate-900 border border-slate-700/50 flex items-center justify-center text-white font-bold text-sm shadow-xl group-hover:scale-105 transition-transform">
            AC
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-bold text-white truncate">Admin HR</p>
            <p className="text-[10px] text-slate-500 truncate font-medium">admin@porteo.group</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ label, value, icon: Icon, color }: { label: string, value: string | number, icon: any, color: string }) => (
  <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm flex items-start justify-between group hover:shadow-md transition-all">
    <div>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</p>
      <h3 className="text-2xl font-black text-slate-900 tracking-tight">{value}</h3>
    </div>
    <div className={`p-3 rounded-2xl ${color} group-hover:scale-110 transition-transform`}>
      <Icon size={20} className="text-white" />
    </div>
  </div>
);

// --- Main App ---

type AIPersona = 'CFO' | 'HR' | 'Compliance' | 'Filter';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [recruitmentTab, setRecruitmentTab] = useState('pipeline');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [candidates, setCandidates] = useState<any[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [history, setHistory] = useState<{ roles: RoleHistory[], salaries: SalaryHistory[] } | null>(null);
  const [employeeModalTab, setEmployeeModalTab] = useState<'history' | 'docs' | 'performance'>('history');
  
  const [showQuickActions, setShowQuickActions] = useState(false);
  const [showAddEmployee, setShowAddEmployee] = useState(false);
  const [showAddJob, setShowAddJob] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [showAddCandidate, setShowAddCandidate] = useState(false);
  const [showSalaryAdjustment, setShowSalaryAdjustment] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState<any | null>(null);
  const [showCandidateDetails, setShowCandidateDetails] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [showJobDetails, setShowJobDetails] = useState(false);
  const [showHireModal, setShowHireModal] = useState(false);
  const [payrollSubTab, setPayrollSubTab] = useState<'summary' | 'ledger' | 'integrations'>('summary');
  const [showPayrollSummary, setShowPayrollSummary] = useState(false);
  const [payrollPeriod, setPayrollPeriod] = useState('Marzo 2024');
  const [country, setCountry] = useState<'Mexico' | 'USA'>('Mexico');
  const [showChat, setShowChat] = useState(false);
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'model', text: string }[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [aiPersona, setAiPersona] = useState<AIPersona>('HR');
  
  const [showComplianceAlerts, setShowComplianceAlerts] = useState<'expiring' | 'missing' | null>(null);
  const [isEditingPerformance, setIsEditingPerformance] = useState(false);
  const [performanceScores, setPerformanceScores] = useState<any[]>([]);
  const [overallRating, setOverallRating] = useState(4.8);
  const [okrProgress, setOkrProgress] = useState(85);

  useEffect(() => {
    if (selectedEmployee) {
      setPerformanceScores([
        { name: country === 'Mexico' ? 'Liderazgo' : 'Leadership', score: 90 },
        { name: country === 'Mexico' ? 'Comunicación' : 'Communication', score: 85 },
        { name: country === 'Mexico' ? 'Resolución de Problemas' : 'Problem Solving', score: 95 },
      ]);
      setIsEditingPerformance(false);
    }
  }, [selectedEmployee, country]);

  const addCandidate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const payload = Object.fromEntries(formData.entries());
    await fetch('/api/candidates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    setShowAddCandidate(false);
    fetchCandidates();
  };

  const adjustSalary = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const { employee_id, salary, reason, date } = Object.fromEntries(formData.entries());
    await fetch(`/api/employees/${employee_id}/salary`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ salary: Number(salary), reason, date })
    });
    setShowSalaryAdjustment(false);
    fetchEmployees();
    fetchStats();
  };

  const hireCandidate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedApplication) return;
    const formData = new FormData(e.currentTarget);
    const payload = Object.fromEntries(formData.entries());
    await fetch(`/api/applications/${selectedApplication.id}/hire`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    setShowHireModal(false);
    setSelectedApplication(null);
    fetchApplications();
    fetchEmployees();
    fetchStats();
    fetchJobs();
  };

  useEffect(() => {
    fetchStats();
    fetchEmployees();
    fetchJobs();
    fetchApplications();
    fetchCandidates();
    fetchDepartments();
  }, [country]);

  const fetchStats = async () => {
    const res = await fetch('/api/dashboard/stats');
    const data = await res.json();
    setStats(data);
  };

  const fetchEmployees = async () => {
    const res = await fetch('/api/employees');
    const data = await res.json();
    
    // Inject mock documents based on country for demo purposes
    const enhancedData = data.map((emp: Employee) => {
      const config = MARKET_CONFIG[country];
      const docs = config.mandatoryDocs.map((doc: any, idx: number) => ({
        id: idx,
        type_id: doc.id,
        name: doc.name,
        status: idx === 0 ? 'expiring' : idx % 4 === 0 ? 'missing' : 'valid',
        expiry_date: idx === 0 ? '2024-04-15' : null,
        file_url: idx % 4 === 0 ? null : '#'
      }));
      return { ...emp, documents: docs };
    });
    setEmployees(enhancedData);
  };

  const fetchJobs = async () => {
    const res = await fetch('/api/jobs');
    const data = await res.json();
    setJobs(data);
  };

  const fetchApplications = async () => {
    const res = await fetch('/api/applications');
    const data = await res.json();
    setApplications(data);
  };

  const fetchCandidates = async () => {
    const res = await fetch('/api/candidates');
    const data = await res.json();
    setCandidates(data);
  };

  const fetchDepartments = async () => {
    const res = await fetch('/api/departments');
    const data = await res.json();
    setDepartments(data);
  };

  const handleSearch = async (q: string) => {
    setSearchQuery(q);
    if (q.length > 2) {
      const res = await fetch(`/api/search?q=${q}`);
      const data = await res.json();
      setSearchResults(data);
    } else {
      setSearchResults([]);
    }
  };

  const addEmployee = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const payload = Object.fromEntries(formData.entries());
    await fetch('/api/employees', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    setShowAddEmployee(false);
    fetchEmployees();
    fetchStats();
  };

  const addJob = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const payload = Object.fromEntries(formData.entries());
    await fetch('/api/jobs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    setShowAddJob(false);
    fetchJobs();
    fetchStats();
  };

  const fetchHistory = async (id: number) => {
    const res = await fetch(`/api/employees/${id}/history`);
    const data = await res.json();
    setHistory(data);
  };

  const updateAppStatus = async (id: number, status: string) => {
    await fetch('/api/applications/status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status })
    });
    fetchApplications();
  };

  const formatCurrency = (val: number) => {
    const config = MARKET_CONFIG[country];
    return new Intl.NumberFormat(config.locale, {
      style: 'currency',
      currency: config.currency,
    }).format(val);
  };

  const handleChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isTyping) return;

    const userMsg = chatInput;
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsTyping(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      let systemInstruction = "";
      if (aiPersona === 'CFO') {
        systemInstruction = `Eres el CFO Virtual de PorteoHr. Ayudas con decisiones financieras, análisis de nómina y presupuesto. 
        Contexto actual: Nómina mensual de ${formatCurrency(stats?.monthlyPayroll || 0)}. 
        Región activa: ${country}. 
        En ${country === 'Mexico' ? 'México, considera IMSS, Infonavit e ISR' : 'USA, considera 401k, Health Insurance y FICA'}.
        Responde de forma profesional, analítica y enfocada en optimización de costos.`;
      } else if (aiPersona === 'Compliance') {
        systemInstruction = `Eres el Director de Cumplimiento Legal (Compliance Director) de PorteoHr. 
        Tu objetivo es asegurar que la empresa cumpla con todas las regulaciones de ${country}.
        En México: LFT, IMSS, SAT (CFDI 4.0), NOM-035.
        En USA: FLSA, ERISA, ACA, IRS (W-2, 1099).
        Ayuda a monitorear documentos, vigencias y riesgos legales.`;
      } else if (aiPersona === 'Filter') {
        systemInstruction = `Eres el AI Talent Filter de PorteoHr (estilo Apollo.ai). 
        Tu especialidad es el análisis profundo de candidatos y el "matching" con vacantes.
        Analiza habilidades, experiencia y fit cultural. 
        Contexto: ${jobs.length} vacantes y ${applications.length} aplicaciones activas.
        Sé directo, objetivo y resalta los mejores perfiles.`;
      } else {
        systemInstruction = `Eres el Director de RH de PorteoHr. Ayudas con gestión de talento, capacitación, entrenamiento y cultura organizacional.
        Contexto: Tenemos ${employees.length} empleados.
        Región activa: ${country}.
        Ayuda a sugerir planes de carrera, cursos y mejorar el clima laboral.`;
      }

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          { role: 'user', parts: [{ text: systemInstruction }] },
          ...chatMessages.map(m => ({ role: m.role, parts: [{ text: m.text }] })),
          { role: 'user', parts: [{ text: userMsg }] }
        ],
      });

      setChatMessages(prev => [...prev, { role: 'model', text: response.text || "Lo siento, no pude procesar tu solicitud." }]);
    } catch (error) {
      console.error("Chat error:", error);
      setChatMessages(prev => [...prev, { role: 'model', text: "Hubo un error al conectar con la IA." }]);
    } finally {
      setIsTyping(false);
    }
  };

  const config = MARKET_CONFIG[country];

  return (
    <div className="min-h-screen bg-slate-50 flex relative selection:bg-orange-100 selection:text-orange-900">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} country={country} setCountry={setCountry} />
      
      <main className="flex-1 ml-64 p-12 relative">
        <header className="mb-12 flex justify-between items-center">
          <div className="flex items-center gap-6">
            <div className="relative group">
              <img 
                src="https://www.porteogroup.com/wp-content/uploads/2021/05/logo-porteo-group.png" 
                alt="Porteo Group" 
                className="h-10 object-contain transition-opacity group-hover:opacity-80"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                  const fallback = (e.target as HTMLImageElement).nextElementSibling;
                  if (fallback) fallback.classList.remove('hidden');
                }}
                referrerPolicy="no-referrer"
              />
              <div className="hidden flex items-center gap-2">
                <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center text-white font-black shadow-lg shadow-orange-500/20">P</div>
                <span className="font-black text-xl tracking-tighter text-slate-900">PORTEO<span className="text-orange-600">GROUP</span></span>
              </div>
            </div>
            <div className="h-8 w-px bg-slate-200" />
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h2 className="text-3xl font-black text-slate-900 tracking-tighter">
                  {activeTab === 'dashboard' ? config.labels.dashboard : 
                   activeTab === 'recruitment' ? config.labels.recruitment : 
                   activeTab === 'employees' ? config.labels.employees : 
                   config.labels.payroll}
                </h2>
                <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-[0.2em] ${country === 'Mexico' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'}`}>
                  {config.labels.marketLabel}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">
                {country === 'Mexico' ? 'Operación en Pesos (MXN)' : 'Operation in Dollars (USD)'} • {new Date().toLocaleDateString(config.locale, { month: 'long', year: 'numeric' })}
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={() => setShowSearch(true)}
              className="bg-white border border-slate-200 px-4 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2"
            >
              <Search size={16} />
              {config.labels.search}
            </button>
            <div className="relative">
              <button 
                onClick={() => setShowQuickActions(!showQuickActions)}
                className="bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-orange-700 flex items-center gap-2 shadow-sm"
              >
                <Plus size={16} />
                {config.labels.quickActions}
              </button>
              <AnimatePresence>
                {showQuickActions && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowQuickActions(false)} />
                    <motion.div 
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden"
                    >
                      <div className="p-2">
                        <button 
                          onClick={() => { setShowAddEmployee(true); setShowQuickActions(false); }} 
                          className="w-full text-left px-4 py-3 text-sm hover:bg-slate-50 rounded-lg flex items-center gap-3 text-slate-700"
                        >
                          <UserPlus size={16} className="text-orange-500" />
                          {config.labels.newEmployee}
                        </button>
                        <button 
                          onClick={() => { setShowAddJob(true); setShowQuickActions(false); }} 
                          className="w-full text-left px-4 py-3 text-sm hover:bg-slate-50 rounded-lg flex items-center gap-3 text-slate-700"
                        >
                          <Briefcase size={16} className="text-blue-500" />
                          {config.labels.newJob}
                        </button>
                        <button 
                          onClick={() => { setShowAddCandidate(true); setShowQuickActions(false); }} 
                          className="w-full text-left px-4 py-3 text-sm hover:bg-slate-50 rounded-lg flex items-center gap-3 text-slate-700"
                        >
                          <Users size={16} className="text-orange-500" />
                          {config.labels.newCandidate}
                        </button>
                        <div className="h-px bg-slate-100 my-1" />
                        <button 
                          onClick={() => { setShowSalaryAdjustment(true); setShowQuickActions(false); }} 
                          className="w-full text-left px-4 py-3 text-sm hover:bg-slate-50 rounded-lg flex items-center gap-3 text-slate-700"
                        >
                          <DollarSign size={16} className="text-blue-500" />
                          {config.labels.adjustment}
                        </button>
                        <div className="h-px bg-slate-100 my-1" />
                        <div className="px-4 py-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                          Consultar con IA
                        </div>
                        <button 
                          onClick={() => { setAiPersona('CFO'); setShowChat(true); setChatMessages([{ role: 'model', text: 'Hola, soy tu CFO Virtual. ¿En qué puedo ayudarte con las finanzas hoy?' }]); setShowQuickActions(false); }} 
                          className="w-full text-left px-4 py-2 text-xs hover:bg-slate-50 rounded-lg flex items-center gap-3 text-slate-600"
                        >
                          <BarChart3 size={14} className="text-slate-900" />
                          CFO Virtual
                        </button>
                        <button 
                          onClick={() => { setAiPersona('HR'); setShowChat(true); setChatMessages([{ role: 'model', text: 'Hola, soy tu Director de RH. ¿Cómo va la gestión del talento?' }]); setShowQuickActions(false); }} 
                          className="w-full text-left px-4 py-2 text-xs hover:bg-slate-50 rounded-lg flex items-center gap-3 text-slate-600"
                        >
                          <Bot size={14} className="text-emerald-600" />
                          Director de RH
                        </button>
                        <button 
                          onClick={() => { setAiPersona('Compliance'); setShowChat(true); setChatMessages([{ role: 'model', text: 'Hola, soy tu Compliance Director. ¿Revisamos algún riesgo legal?' }]); setShowQuickActions(false); }} 
                          className="w-full text-left px-4 py-2 text-xs hover:bg-slate-50 rounded-lg flex items-center gap-3 text-slate-600"
                        >
                          <ShieldCheck size={14} className="text-orange-500" />
                          Compliance Director
                        </button>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-12"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                <div onClick={() => setActiveTab('employees')} className="cursor-pointer transition-transform hover:scale-105">
                  <StatCard label={config.labels.employees} value={stats?.totalEmployees || 0} icon={Users} color="bg-slate-900" />
                </div>
                <div onClick={() => { setActiveTab('recruitment'); setRecruitmentTab('jobs'); }} className="cursor-pointer transition-transform hover:scale-105">
                  <StatCard label={config.labels.recruitment} value={stats?.openJobs || 0} icon={Briefcase} color="bg-orange-500" />
                </div>
                <div onClick={() => { setActiveTab('recruitment'); setRecruitmentTab('pipeline'); }} className="cursor-pointer transition-transform hover:scale-105">
                  <StatCard label="Candidatos" value={stats?.activeCandidates || 0} icon={UserPlus} color="bg-blue-500" />
                </div>
                <div onClick={() => setActiveTab('payroll')} className="cursor-pointer transition-transform hover:scale-105">
                  <StatCard label={config.labels.payroll} value={formatCurrency(stats?.monthlyPayroll || 0)} icon={DollarSign} color="bg-emerald-500" />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm">
                  <div className="flex justify-between items-center mb-10">
                    <div>
                      <h4 className="text-2xl font-black text-slate-900 tracking-tight">{config.labels.recruitment} Pipeline</h4>
                      <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Active Applications</p>
                    </div>
                    <button onClick={() => { setActiveTab('recruitment'); setRecruitmentTab('pipeline'); }} className="text-orange-600 text-xs font-black uppercase tracking-widest hover:underline">View All</button>
                  </div>
                  <div className="space-y-4">
                    {applications.slice(0, 5).map((app) => (
                      <div key={app.id} className="flex items-center justify-between p-5 rounded-3xl border border-slate-100 hover:bg-slate-50 transition-all group">
                        <div className="flex items-center gap-5">
                          <div className="w-12 h-12 rounded-2xl bg-slate-950 flex items-center justify-center text-white font-black text-lg shadow-lg group-hover:scale-110 transition-transform">
                            {app.candidate_name[0]}
                          </div>
                          <div>
                            <p className="text-sm font-black text-slate-900">{app.candidate_name}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{app.job_title}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                            app.status === 'applied' ? 'bg-blue-100 text-blue-600' :
                            app.status === 'interview' ? 'bg-orange-100 text-orange-600' :
                            app.status === 'hired' ? 'bg-emerald-100 text-emerald-600' :
                            'bg-slate-100 text-slate-600'
                          }`}>
                            {app.status}
                          </span>
                          <ChevronRight size={16} className="text-slate-300 group-hover:text-orange-500 transition-colors" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-8">
                  <div 
                    onClick={() => { 
                      setAiPersona('Compliance');
                      setShowChat(true);
                      setChatMessages([{ role: 'model', text: country === 'Mexico' ? 'Hola, soy tu Director de Cumplimiento. He revisado los expedientes y todo parece estar en orden con el SAT/IMSS. ¿Deseas auditar algún documento específico?' : 'Hello, I am your Compliance Director. I have reviewed the files and everything seems in order with IRS/ACA. Would you like to audit any specific document?' }]);
                    }}
                    className="bg-slate-950 p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden cursor-pointer hover:scale-[1.02] transition-transform group"
                  >
                    <div className="relative z-10">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center group-hover:rotate-12 transition-transform">
                          <ShieldCheck size={18} className="text-white" />
                        </div>
                        <h4 className="text-lg font-black tracking-tight">{config.labels.compliance}</h4>
                      </div>
                      <div className="space-y-6">
                        {config.features.map(f => (
                          <div key={f.id} className="flex gap-4 group/item">
                            <div className="mt-1">
                              <f.icon size={16} className="text-orange-500 group-hover/item:scale-125 transition-transform" />
                            </div>
                            <div>
                              <p className="text-xs font-black mb-1 group-hover/item:text-orange-400 transition-colors">{f.title}</p>
                              <p className="text-[10px] text-slate-400 leading-relaxed font-medium">{f.desc}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="absolute bottom-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full -mb-16 -mr-16 blur-3xl" />
                    <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Zap size={16} className="text-orange-500 animate-pulse" />
                    </div>
                  </div>

                  <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm">
                    <div className="flex items-center gap-3 mb-8">
                      <Sparkles size={20} className="text-orange-500" />
                      <h4 className="text-lg font-black tracking-tight">{config.labels.aiAssistant}</h4>
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed mb-8 font-medium">
                      {country === 'Mexico' 
                        ? 'He detectado que 3 empleados cumplen aniversario este mes. ¿Deseas programar sus bonos de antigüedad?' 
                        : 'I noticed 3 employees have work anniversaries this month. Would you like to schedule their tenure bonuses?'}
                    </p>
                    <button 
                      onClick={() => {
                        setAiPersona('HR');
                        setShowChat(true);
                        setChatMessages([{ role: 'model', text: country === 'Mexico' ? 'Hola, soy tu Director de RH. ¿Cómo puedo ayudarte hoy con la gestión de tu equipo?' : 'Hello, I am your HR Director. How can I help you today with your team management?' }]);
                      }}
                      className="w-full py-4 bg-slate-950 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-950/20"
                    >
                      {country === 'Mexico' ? 'Hablar con Director de RH' : 'Talk to HR Director'}
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-10">
                  <div>
                    <h4 className="text-2xl font-black text-slate-900 tracking-tight">{country === 'Mexico' ? 'Tendencias del Mercado' : 'Market Insights'}</h4>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">
                      {country === 'Mexico' ? 'Herramientas y Mejores Prácticas Localizadas' : 'Localized Tools & Best Practices'}
                    </p>
                  </div>
                  <Globe size={24} className="text-slate-300" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {config.tools.slice(2, 8).map((tool, idx) => (
                    <div 
                      key={tool.name} 
                      onClick={() => {
                        setAiPersona('CFO');
                        setShowChat(true);
                        setChatMessages([{ role: 'model', text: country === 'Mexico' ? `Hola, soy tu CFO Virtual. He analizado la integración con ${tool.name}. ¿Deseas ver cómo optimizaría tus costos operativos?` : `Hello, I am your Virtual CFO. I have analyzed the integration with ${tool.name}. Would you like to see how it would optimize your operating costs?` }]);
                      }}
                      className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 hover:border-orange-200 transition-all group cursor-pointer hover:shadow-lg hover:-translate-y-1"
                    >
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-slate-900 font-black text-sm shadow-sm border border-slate-100 group-hover:bg-orange-500 group-hover:text-white transition-all">
                          {idx + 1}
                        </div>
                        <h5 className="font-black text-slate-900 text-sm tracking-tight group-hover:text-orange-600 transition-colors">{tool.name}</h5>
                      </div>
                      <p className="text-[10px] text-slate-500 leading-relaxed font-medium">{tool.desc}</p>
                      <div className="mt-4 flex items-center gap-2 text-[10px] font-black text-orange-500 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                        <span>Consultar con CFO</span>
                        <ChevronRight size={12} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'recruitment' && (
            <motion.div
              key="recruitment"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="flex justify-between items-center border-b border-slate-200 mb-8">
                <div className="flex gap-8">
                  <button 
                    onClick={() => setRecruitmentTab('pipeline')}
                    className={`pb-4 px-2 text-xs font-black uppercase tracking-widest transition-all relative ${recruitmentTab === 'pipeline' ? 'text-orange-500' : 'text-slate-400 hover:text-slate-600'}`}
                  >
                    Pipeline CRM
                    {recruitmentTab === 'pipeline' && <motion.div layoutId="recTab" className="absolute bottom-0 left-0 right-0 h-1 bg-orange-500 rounded-full" />}
                  </button>
                  <button 
                    onClick={() => setRecruitmentTab('jobs')}
                    className={`pb-4 px-2 text-xs font-black uppercase tracking-widest transition-all relative ${recruitmentTab === 'jobs' ? 'text-orange-500' : 'text-slate-400 hover:text-slate-600'}`}
                  >
                    {country === 'Mexico' ? 'Vacantes' : 'Job Openings'}
                    {recruitmentTab === 'jobs' && <motion.div layoutId="recTab" className="absolute bottom-0 left-0 right-0 h-1 bg-orange-500 rounded-full" />}
                  </button>
                  <button 
                    onClick={() => setRecruitmentTab('talent-pool')}
                    className={`pb-4 px-2 text-xs font-black uppercase tracking-widest transition-all relative ${recruitmentTab === 'talent-pool' ? 'text-orange-500' : 'text-slate-400 hover:text-slate-600'}`}
                  >
                    Talent Pool
                    {recruitmentTab === 'talent-pool' && <motion.div layoutId="recTab" className="absolute bottom-0 left-0 right-0 h-1 bg-orange-500 rounded-full" />}
                  </button>
                </div>
                <button 
                  onClick={() => { 
                    setAiPersona('Filter');
                    setShowChat(true); 
                    setChatMessages([{ role: 'model', text: country === 'Mexico' ? 'Hola, soy tu AI Talent Filter. He analizado los candidatos actuales. ¿Quieres que te ayude a filtrar por habilidades específicas o experiencia?' : 'Hi, I am your AI Talent Filter. I have analyzed the current candidates. Would you like me to help you filter by specific skills or experience?' }]); 
                  }}
                  className="mb-4 px-6 py-2.5 bg-orange-50 text-orange-700 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-orange-100 transition-all border border-orange-200 shadow-sm"
                >
                  <Bot size={14} /> AI Filter (Apollo.ai)
                </button>
              </div>

              {recruitmentTab === 'pipeline' && (
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  {['applied', 'screening', 'interview', 'offer', 'hired'].map((stage) => (
                    <div key={stage} className="space-y-4">
                      <div className="flex items-center justify-between px-2">
                        <h5 className="text-xs font-bold text-slate-500 uppercase tracking-widest">{stage}</h5>
                        <span className="bg-slate-200 text-slate-600 text-[10px] px-2 py-0.5 rounded-full font-bold">
                          {applications.filter(a => a.status === stage).length}
                        </span>
                      </div>
                      <div className="space-y-3">
                        {applications.filter(a => a.status === stage).map((app) => (
                          <div 
                            key={app.id} 
                            onClick={() => { setSelectedCandidate(candidates.find(c => c.id === app.candidate_id)); setShowCandidateDetails(true); }}
                            className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm cursor-pointer hover:border-emerald-300 transition-all group"
                          >
                            <div className="flex justify-between items-start mb-2">
                              <p className="text-sm font-bold text-slate-900 group-hover:text-emerald-600">{app.candidate_name}</p>
                              <span className="text-[10px] font-mono font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                                {Math.floor(Math.random() * 20 + 80)}% match
                              </span>
                            </div>
                            <p className="text-xs text-slate-500">{app.job_title}</p>
                            <div className="mt-4 flex justify-between items-center">
                              <div className="flex -space-x-2">
                                <div className="w-6 h-6 rounded-full bg-slate-100 border-2 border-white" />
                                <div className="w-6 h-6 rounded-full bg-slate-200 border-2 border-white" />
                              </div>
                              <div className="flex gap-1">
                                <button onClick={(e) => { e.stopPropagation(); updateAppStatus(app.id, 'rejected'); }} className="p-1 hover:bg-red-50 text-slate-300 hover:text-red-500 rounded">
                                  <XCircle size={14} />
                                </button>
                                {app.status === 'offer' ? (
                                  <button 
                                    onClick={(e) => { e.stopPropagation(); setSelectedApplication(app); setShowHireModal(true); }} 
                                    className="px-2 py-0.5 bg-emerald-600 text-white text-[10px] font-bold rounded hover:bg-emerald-700"
                                  >
                                    Contratar
                                  </button>
                                ) : (
                                  <button onClick={(e) => { e.stopPropagation(); updateAppStatus(app.id, 'interview'); }} className="p-1 hover:bg-emerald-50 text-slate-300 hover:text-emerald-500 rounded">
                                    <CheckCircle2 size={14} />
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {recruitmentTab === 'vacantes' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {jobs.map((job) => (
                    <div key={job.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:border-emerald-500 transition-all group cursor-pointer" onClick={() => { setSelectedJob(job); setShowJobDetails(true); }}>
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex gap-2">
                          <span className="px-2 py-1 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded uppercase">{job.status}</span>
                          <span className="px-2 py-1 bg-slate-100 text-slate-600 text-[10px] font-bold rounded uppercase">{job.contract_type}</span>
                        </div>
                        <button className="text-slate-400 hover:text-slate-600"><MoreVertical size={16} /></button>
                      </div>
                      <h4 className="text-lg font-bold text-slate-900 mb-1 group-hover:text-emerald-600 transition-colors">{job.title}</h4>
                      <div className="flex items-center gap-2 text-xs text-slate-500 mb-4">
                        <p>{job.department_name}</p>
                        <span>•</span>
                        <p>{job.location}</p>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-400 mb-6">
                        <DollarSign size={14} />
                        {job.salary_range}
                      </div>
                      <button 
                        onClick={(e) => { e.stopPropagation(); setSelectedJob(job); setShowJobDetails(true); }}
                        className="w-full py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors"
                      >
                        Ver Detalles
                      </button>
                    </div>
                  ))}
                  <button onClick={() => setShowAddJob(true)} className="border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center p-6 text-slate-400 hover:border-emerald-500 hover:text-emerald-500 transition-all">
                    <Plus size={32} className="mb-2" />
                    <span className="font-medium">Nueva Vacante</span>
                  </button>
                </div>
              )}

              {recruitmentTab === 'talent-pool' && (
                <div className="space-y-6">
                  <div className="flex justify-end">
                    <button onClick={() => setShowAddCandidate(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 flex items-center gap-2 shadow-sm">
                      <Plus size={16} />
                      Nuevo Candidato
                    </button>
                  </div>
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Candidato</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Habilidades</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Experiencia</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {candidates.map((can) => (
                        <tr key={can.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4">
                            <p className="text-sm font-bold text-slate-900">{can.name}</p>
                            <p className="text-xs text-slate-500">{can.email}</p>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex gap-1 flex-wrap">
                              {can.skills?.split(',').map((s: string) => (
                                <span key={s} className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[10px] rounded">{s.trim()}</span>
                              ))}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-600">{can.experience_years} años</td>
                          <td className="px-6 py-4">
                            <button className="text-emerald-600 text-sm font-medium hover:underline">Invitar a Vacante</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </motion.div>
        )}

          {activeTab === 'employees' && (
            <motion.div
              key="employees"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="bg-slate-950 text-white p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden border border-white/5">
                <div className="relative z-10 flex justify-between items-center">
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 bg-orange-500 rounded-2xl flex items-center justify-center shadow-2xl shadow-orange-500/20 rotate-3">
                      <ShieldCheck className="text-white" size={32} />
                    </div>
                    <div>
                      <h3 className="text-2xl font-black tracking-tighter mb-1">{config.labels.complianceMonitor}</h3>
                      <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">
                        {country === 'Mexico' ? 'Escaneando documentos legales (RFC, IMSS, Contratos)' : 'Scanning legal documents (I-9, W-4, SSN)'}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div 
                      onClick={() => setShowComplianceAlerts('expiring')}
                      className="bg-white/5 backdrop-blur-xl border border-white/10 px-6 py-3 rounded-2xl text-center cursor-pointer hover:bg-white/10 transition-all"
                    >
                      <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-1">{config.labels.expiringSoon}</p>
                      <p className="text-xl font-black text-orange-500">3</p>
                    </div>
                    <div 
                      onClick={() => setShowComplianceAlerts('missing')}
                      className="bg-white/5 backdrop-blur-xl border border-white/10 px-6 py-3 rounded-2xl text-center cursor-pointer hover:bg-white/10 transition-all"
                    >
                      <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-1">{config.labels.missing}</p>
                      <p className="text-xl font-black text-red-500">12</p>
                    </div>
                  </div>
                </div>
                <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/10 rounded-full -mr-32 -mt-32 blur-3xl" />
              </div>

              <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">{config.labels.employee}</th>
                      <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Departamento</th>
                      <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Antigüedad</th>
                      <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">{config.labels.baseSalary}</th>
                      <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                      {employees.map((emp) => (
                        <tr 
                          key={emp.id} 
                          onClick={() => { setSelectedEmployee(emp); fetchHistory(emp.id); }}
                          className="hover:bg-slate-50/50 transition-all group cursor-pointer"
                        >
                          <td className="px-8 py-6">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 rounded-2xl bg-slate-950 text-white flex items-center justify-center font-black text-lg shadow-lg group-hover:scale-110 transition-transform">
                                {emp.name[0]}
                              </div>
                              <div>
                                <p className="text-sm font-black text-slate-900">{emp.name}</p>
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{emp.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-8 py-6">
                            <div className="space-y-1">
                              <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-[10px] font-black uppercase tracking-widest">
                                {emp.department_name}
                              </span>
                              <p className="text-[10px] text-slate-400 font-bold ml-1 uppercase tracking-widest">{emp.location}</p>
                            </div>
                          </td>
                          <td className="px-8 py-6">
                            <p className="text-sm font-bold text-slate-900">
                              {Math.floor((new Date().getTime() - new Date(emp.hire_date).getTime()) / (1000 * 60 * 60 * 24 * 365))} {country === 'Mexico' ? 'años' : 'years'}
                            </p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{emp.contract_type}</p>
                          </td>
                          <td className="px-8 py-6 text-sm font-mono font-black text-slate-900">
                            {formatCurrency(emp.base_salary)}
                          </td>
                          <td className="px-8 py-6">
                            <button 
                              onClick={(e) => { e.stopPropagation(); setSelectedEmployee(emp); fetchHistory(emp.id); }}
                              className="p-3 hover:bg-white border border-transparent hover:border-slate-200 rounded-2xl text-slate-400 hover:text-orange-500 transition-all shadow-sm"
                            >
                              <History size={18} />
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>

              {/* Compliance Alerts Modal */}
              <AnimatePresence>
                {showComplianceAlerts && (
                  <div 
                    className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md"
                    onClick={() => setShowComplianceAlerts(null)}
                  >
                    <motion.div 
                      initial={{ scale: 0.9, opacity: 0, y: 20 }}
                      animate={{ scale: 1, opacity: 1, y: 0 }}
                      exit={{ scale: 0.9, opacity: 0, y: 20 }}
                      className="bg-white w-full max-w-3xl rounded-[3rem] shadow-2xl overflow-hidden"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className={`p-8 flex justify-between items-center text-white ${showComplianceAlerts === 'expiring' ? 'bg-orange-600' : 'bg-red-600'}`}>
                        <div className="flex items-center gap-4">
                          <AlertTriangle size={32} />
                          <div>
                            <h3 className="text-2xl font-black tracking-tight">
                              {showComplianceAlerts === 'expiring' ? config.labels.expiringSoon : config.labels.missing}
                            </h3>
                            <p className="text-xs font-bold opacity-80 uppercase tracking-widest">
                              {country === 'Mexico' ? 'Atención Requerida Inmediata' : 'Immediate Attention Required'}
                            </p>
                          </div>
                        </div>
                        <button onClick={() => setShowComplianceAlerts(null)} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
                          <XCircle size={24} />
                        </button>
                      </div>
                      <div className="p-8 max-h-[60vh] overflow-y-auto">
                        <div className="space-y-4">
                          {employees.filter(emp => 
                            emp.documents?.some(doc => doc.status === showComplianceAlerts)
                          ).map(emp => (
                            <div key={emp.id} className="p-6 bg-slate-50 rounded-3xl border border-slate-100 flex justify-between items-center group hover:border-slate-200 transition-all">
                              <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-slate-950 text-white flex items-center justify-center font-black text-lg">
                                  {emp.name[0]}
                                </div>
                                <div>
                                  <p className="text-sm font-black text-slate-900">{emp.name}</p>
                                  <div className="flex gap-2 mt-1">
                                    {emp.documents?.filter(d => d.status === showComplianceAlerts).map(doc => (
                                      <span key={doc.id} className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-tighter ${showComplianceAlerts === 'expiring' ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'}`}>
                                        {doc.name}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              </div>
                              <button 
                                onClick={() => { setSelectedEmployee(emp); setShowComplianceAlerts(null); setEmployeeModalTab('docs'); }}
                                className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-950 hover:text-white transition-all shadow-sm"
                              >
                                {country === 'Mexico' ? 'Gestionar' : 'Manage'}
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>

              {/* History Modal */}
              <AnimatePresence>
                {selectedEmployee && (
                  <div 
                    className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm"
                    onClick={() => setSelectedEmployee(null)}
                  >
                    <motion.div 
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.9, opacity: 0 }}
                      className="bg-white w-full max-w-5xl rounded-[3rem] shadow-2xl overflow-hidden"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="p-10 border-b border-slate-100 flex justify-between items-start bg-slate-950 text-white relative overflow-hidden">
                        <div className="flex items-center gap-8 relative z-10">
                          <div className="w-24 h-24 rounded-[2rem] bg-orange-500 text-white flex items-center justify-center text-4xl font-black shadow-2xl rotate-3">
                            {selectedEmployee.name[0]}
                          </div>
                          <div>
                            <h3 className="text-4xl font-black tracking-tighter mb-2">{selectedEmployee.name}</h3>
                            <div className="flex items-center gap-4 text-slate-400 text-xs font-bold uppercase tracking-widest">
                              <div className="flex items-center gap-2">
                                <Briefcase size={14} className="text-orange-500" />
                                <p>{selectedEmployee.department_name}</p>
                              </div>
                              <span className="text-slate-700">•</span>
                              <div className="flex items-center gap-2">
                                <MapPin size={14} className="text-orange-500" />
                                <p>{selectedEmployee.location}</p>
                              </div>
                              <span className="text-slate-700">•</span>
                              <div className="flex items-center gap-2 bg-white/10 px-3 py-1 rounded-full border border-white/10">
                                <FileText size={12} className="text-orange-500" />
                                <p className="text-white text-[10px]">{country === 'Mexico' ? 'Contrato:' : 'Contract:'} {selectedEmployee.contract_type}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-4 relative z-10">
                          <div className="flex bg-white/5 p-1 rounded-2xl border border-white/10">
                            <button 
                              onClick={() => setEmployeeModalTab('history')}
                              className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${employeeModalTab === 'history' ? 'bg-white text-slate-950 shadow-xl' : 'text-slate-400 hover:text-white'}`}
                            >
                              {country === 'Mexico' ? 'Historial' : 'History'}
                            </button>
                            <button 
                              onClick={() => setEmployeeModalTab('performance')}
                              className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${employeeModalTab === 'performance' ? 'bg-white text-slate-950 shadow-xl' : 'text-slate-400 hover:text-white'}`}
                            >
                              {config.labels.performance}
                            </button>
                            <button 
                              onClick={() => setEmployeeModalTab('docs')}
                              className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${employeeModalTab === 'docs' ? 'bg-white text-slate-950 shadow-xl' : 'text-slate-400 hover:text-white'}`}
                            >
                              {config.labels.documentation}
                            </button>
                          </div>
                          <button 
                            onClick={() => setSelectedEmployee(null)}
                            className="p-3 bg-white/10 hover:bg-white/20 rounded-2xl text-white transition-all"
                          >
                            <XCircle size={24} />
                          </button>
                        </div>
                        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/10 rounded-full -mr-32 -mt-32 blur-3xl" />
                      </div>
                      <div className="p-8 grid grid-cols-3 gap-8 max-h-[70vh] overflow-y-auto">
                        <div className="col-span-2 space-y-8">
                          {employeeModalTab === 'history' ? (
                            <>
                              <section>
                                <h5 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">{country === 'Mexico' ? 'Trayectoria de Roles' : 'Role History'}</h5>
                                <div className="space-y-6">
                                  {history?.roles.map((role, idx) => (
                                    <div key={role.id} className="flex gap-4">
                                      <div className="flex flex-col items-center">
                                        <div className={`w-3 h-3 rounded-full ${idx === 0 ? 'bg-orange-500' : 'bg-slate-300'} mt-1.5`} />
                                        {idx !== history.roles.length - 1 && <div className="w-0.5 flex-1 bg-slate-100 my-1" />}
                                      </div>
                                      <div>
                                        <p className="text-sm font-bold text-slate-900">{role.role_title}</p>
                                        <p className="text-xs text-slate-500">{country === 'Mexico' ? 'Desde' : 'Since'} {new Date(role.start_date).toLocaleDateString()}</p>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </section>
                              <section>
                                <h5 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">{country === 'Mexico' ? 'Evolución Salarial' : 'Salary Evolution'}</h5>
                                <div className="space-y-3">
                                  {history?.salaries.map((sal) => (
                                    <div key={sal.id} className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                      <div>
                                        <p className="text-sm font-bold text-slate-900">{formatCurrency(sal.salary)}</p>
                                        <p className="text-xs text-slate-500">{sal.reason}</p>
                                      </div>
                                      <p className="text-xs font-medium text-slate-400">{new Date(sal.change_date).toLocaleDateString()}</p>
                                    </div>
                                  ))}
                                </div>
                              </section>
                            </>
                          ) : employeeModalTab === 'performance' ? (
                            <section className="space-y-8">
                              <div className="flex justify-between items-center">
                                <div className="flex items-center gap-3">
                                  <h5 className="text-xs font-bold text-slate-400 uppercase tracking-widest">{config.labels.performance}</h5>
                                  <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-[10px] font-black uppercase tracking-widest">
                                    Q1 Review Pending
                                  </span>
                                </div>
                                <button 
                                  onClick={() => setIsEditingPerformance(!isEditingPerformance)}
                                  className="text-xs font-black text-orange-600 uppercase tracking-widest hover:underline"
                                >
                                  {isEditingPerformance ? config.labels.cancel : (country === 'Mexico' ? 'Editar Evaluación' : 'Edit Evaluation')}
                                </button>
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
                                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-2">Last Rating</p>
                                  {isEditingPerformance ? (
                                    <input 
                                      type="number" 
                                      step="0.1" 
                                      max="5" 
                                      min="0"
                                      value={overallRating}
                                      onChange={(e) => setOverallRating(Number(e.target.value))}
                                      className="text-3xl font-black text-slate-900 tracking-tighter bg-transparent border-b-2 border-orange-500 w-24 focus:outline-none"
                                    />
                                  ) : (
                                    <p className="text-3xl font-black text-slate-900 tracking-tighter">{overallRating} / 5.0</p>
                                  )}
                                </div>
                                <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
                                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-2">OKRs Progress</p>
                                  {isEditingPerformance ? (
                                    <div className="flex items-center gap-2">
                                      <input 
                                        type="number" 
                                        max="100" 
                                        min="0"
                                        value={okrProgress}
                                        onChange={(e) => setOkrProgress(Number(e.target.value))}
                                        className="text-3xl font-black text-slate-900 tracking-tighter bg-transparent border-b-2 border-orange-500 w-20 focus:outline-none"
                                      />
                                      <span className="text-3xl font-black text-slate-900">%</span>
                                    </div>
                                  ) : (
                                    <p className="text-3xl font-black text-slate-900 tracking-tighter">{okrProgress}%</p>
                                  )}
                                </div>
                              </div>
                              <div className="space-y-6">
                                <h6 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Key Competencies</h6>
                                {performanceScores.map((skill, idx) => (
                                  <div key={skill.name} className="space-y-3">
                                    <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                                      <span>{skill.name}</span>
                                      <span>{skill.score}%</span>
                                    </div>
                                    {isEditingPerformance ? (
                                      <input 
                                        type="range" 
                                        min="0" 
                                        max="100" 
                                        value={skill.score}
                                        onChange={(e) => {
                                          const newScores = [...performanceScores];
                                          newScores[idx].score = Number(e.target.value);
                                          setPerformanceScores(newScores);
                                        }}
                                        className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-orange-500"
                                      />
                                    ) : (
                                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                        <motion.div 
                                          initial={{ width: 0 }}
                                          animate={{ width: `${skill.score}%` }}
                                          className="h-full bg-orange-500"
                                        />
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                              {isEditingPerformance && (
                                <button 
                                  onClick={() => setIsEditingPerformance(false)}
                                  className="w-full py-4 bg-slate-950 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl"
                                >
                                  {country === 'Mexico' ? 'Guardar Cambios' : 'Save Changes'}
                                </button>
                              )}
                            </section>
                          ) : (
                            <section>
                              <div className="flex justify-between items-center mb-8">
                                <div>
                                  <h5 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{config.labels.documentation}</h5>
                                  <p className="text-[10px] text-slate-400 font-medium">
                                    {country === 'Mexico' ? 'Expediente digital completo del colaborador' : 'Complete digital employee file'}
                                  </p>
                                </div>
                                <button className="px-6 py-3 bg-slate-950 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 shadow-xl shadow-slate-950/20 hover:bg-slate-800 transition-all">
                                  <Upload size={14} /> {config.labels.uploadDoc}
                                </button>
                              </div>
                              <div className="grid grid-cols-1 gap-4">
                                {selectedEmployee.documents?.map((doc) => (
                                  <div key={doc.id} className="flex justify-between items-center p-6 bg-white border border-slate-100 rounded-[2rem] hover:border-orange-200 transition-all group shadow-sm hover:shadow-md">
                                    <div className="flex items-center gap-5">
                                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 ${doc.status === 'valid' ? 'bg-emerald-50 text-emerald-600' : doc.status === 'expiring' ? 'bg-orange-50 text-orange-600' : 'bg-red-50 text-red-600'}`}>
                                        <FileText size={24} />
                                      </div>
                                      <div>
                                        <p className="text-sm font-black text-slate-900 mb-1">{doc.name}</p>
                                        <div className="flex items-center gap-3">
                                          <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded ${doc.status === 'valid' ? 'bg-emerald-100 text-emerald-600' : doc.status === 'expiring' ? 'bg-orange-100 text-orange-600' : 'bg-red-100 text-red-600'}`}>
                                            {doc.status === 'valid' ? config.labels.valid : doc.status === 'expiring' ? config.labels.expiringSoon : config.labels.missing}
                                          </span>
                                          {doc.expiry_date && (
                                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest flex items-center gap-1">
                                              <Clock size={10} />
                                              {country === 'Mexico' ? 'Expira' : 'Expires'} {new Date(doc.expiry_date).toLocaleDateString()}
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                      {doc.file_url && (
                                        <button className="px-4 py-2 bg-slate-50 text-slate-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all">
                                          {country === 'Mexico' ? 'Ver' : 'View'}
                                        </button>
                                      )}
                                      <button className="p-3 text-slate-300 hover:text-orange-500 transition-colors">
                                        <ChevronRight size={20} />
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </section>
                          )}
                        </div>
                        <div className="space-y-6">
                          <div className="p-8 bg-slate-900 text-white rounded-[2rem] shadow-2xl relative overflow-hidden border border-white/5">
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-6 relative z-10">{country === 'Mexico' ? 'Compensación Total' : 'Total Compensation'}</p>
                            <div className="space-y-6 relative z-10">
                              <div>
                                <p className="text-[10px] text-slate-500 mb-2 font-black uppercase tracking-widest">{country === 'Mexico' ? 'Salario Mensual' : 'Monthly Salary'}</p>
                                <p className="text-2xl font-black tracking-tighter">{formatCurrency(selectedEmployee.base_salary)}</p>
                              </div>
                              <div className="pt-6 border-t border-white/10">
                                <p className="text-[10px] text-slate-500 mb-2 font-black uppercase tracking-widest">{country === 'Mexico' ? 'Costo Empresa (Beneficios)' : 'Company Cost (Benefits)'}</p>
                                <p className="text-2xl font-black text-orange-500 tracking-tighter">{formatCurrency(selectedEmployee.base_salary * selectedEmployee.benefits_multiplier)}</p>
                              </div>
                            </div>
                            <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-orange-500/10 rounded-full blur-2xl" />
                          </div>
                          <div className="space-y-3">
                            <button onClick={() => { setShowSalaryAdjustment(true); setSelectedEmployee(null); }} className="w-full py-4 bg-white border border-slate-200 text-slate-900 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all flex items-center justify-center gap-3 shadow-sm">
                              <TrendingUp size={16} className="text-orange-500" /> {config.labels.adjustment}
                            </button>
                            <button className="w-full py-4 bg-white border border-slate-200 text-slate-900 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all flex items-center justify-center gap-3 shadow-sm">
                              <Filter size={16} className="text-orange-500" /> {country === 'Mexico' ? 'Cambiar Depto.' : 'Change Dept.'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {activeTab === 'payroll' && (
            <motion.div
              key="payroll"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              className="space-y-8"
            >
              <div className="bg-slate-950 text-white p-12 rounded-[3.5rem] shadow-2xl relative overflow-hidden border border-white/5">
                <div className="relative z-10 flex justify-between items-start">
                  <div>
                    <p className="text-slate-400 font-black text-[10px] uppercase tracking-[0.3em] mb-4">{config.labels.totalCost}</p>
                    <h3 className="text-6xl font-black mb-10 tracking-tighter">{formatCurrency(stats?.monthlyPayroll || 0)}</h3>
                    <div className="flex gap-16">
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-2 font-black">{config.labels.baseSalary}</p>
                        <p className="text-2xl font-black">{formatCurrency((stats?.monthlyPayroll || 0) / 1.35)}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-2 font-black">{config.labels.socialSecurity}</p>
                        <p className="text-2xl font-black text-orange-500">{formatCurrency((stats?.monthlyPayroll || 0) * 0.35 / 1.35)}</p>
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={() => { setShowChat(true); setChatMessages([{ role: 'model', text: country === 'Mexico' ? `Hola, soy tu CFO IA. He analizado tus finanzas de ${config.labels.payrollPeriod}. El costo total es de ${formatCurrency(stats?.monthlyPayroll || 0)}. ¿Quieres un desglose por departamento o una proyección para el próximo trimestre?` : `Hi, I am your Virtual CFO. I have analyzed your finances for ${config.labels.payrollPeriod}. The total cost is ${formatCurrency(stats?.monthlyPayroll || 0)}. Would you like a breakdown by department or a projection for next quarter?` }]); }}
                    className="px-8 py-4 bg-white/5 hover:bg-white/10 backdrop-blur-2xl border border-white/10 rounded-[2rem] text-xs font-black uppercase tracking-widest flex items-center gap-3 transition-all group shadow-xl"
                  >
                    <Sparkles size={18} className="text-orange-500 group-hover:rotate-12 transition-transform" /> {config.labels.cfoAssistant}
                  </button>
                </div>
                <div className="absolute top-0 right-0 w-[30rem] h-[30rem] bg-orange-500/10 rounded-full -mr-48 -mt-48 blur-[120px]" />
              </div>

              <div className="flex gap-8 border-b border-slate-200 pb-1">
                <button onClick={() => setPayrollSubTab('summary')} className={`pb-4 px-2 text-[10px] font-black uppercase tracking-widest transition-all relative ${payrollSubTab === 'summary' ? 'text-orange-600' : 'text-slate-400 hover:text-slate-600'}`}>
                  {config.labels.dashboard}
                  {payrollSubTab === 'summary' && <motion.div layoutId="payrollTab" className="absolute bottom-0 left-0 right-0 h-1 bg-orange-500 rounded-full" />}
                </button>
                <button onClick={() => setPayrollSubTab('ledger')} className={`pb-4 px-2 text-[10px] font-black uppercase tracking-widest transition-all relative ${payrollSubTab === 'ledger' ? 'text-orange-600' : 'text-slate-400 hover:text-slate-600'}`}>
                  {config.labels.ledger}
                  {payrollSubTab === 'ledger' && <motion.div layoutId="payrollTab" className="absolute bottom-0 left-0 right-0 h-1 bg-orange-500 rounded-full" />}
                </button>
                <button onClick={() => setPayrollSubTab('integrations')} className={`pb-4 px-2 text-[10px] font-black uppercase tracking-widest transition-all relative ${payrollSubTab === 'integrations' ? 'text-orange-600' : 'text-slate-400 hover:text-slate-600'}`}>
                  {config.labels.integrations}
                  {payrollSubTab === 'integrations' && <motion.div layoutId="payrollTab" className="absolute bottom-0 left-0 right-0 h-1 bg-orange-500 rounded-full" />}
                </button>
              </div>

              {payrollSubTab === 'summary' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <h4 className="font-bold text-slate-900 mb-6">{config.labels.actions}</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <button onClick={() => setShowSalaryAdjustment(true)} className="p-4 bg-slate-50 rounded-xl border border-slate-100 hover:border-orange-500 transition-all text-left group">
                        <TrendingUp className="text-orange-500 mb-2 group-hover:scale-110 transition-transform" />
                        <p className="text-sm font-bold">{config.labels.adjustment}</p>
                        <p className="text-xs text-slate-500">{country === 'Mexico' ? 'Incrementos o bonos' : 'Increases or bonuses'}</p>
                      </button>
                      <button onClick={() => setShowPayrollSummary(true)} className="p-4 bg-slate-50 rounded-xl border border-slate-100 hover:border-orange-500 transition-all text-left group">
                        <CreditCard className="text-blue-500 mb-2 group-hover:scale-110 transition-transform" />
                        <p className="text-sm font-bold">{config.labels.payment}</p>
                        <p className="text-xs text-slate-500">{country === 'Mexico' ? 'Generar dispersión' : 'Generate disbursement'}</p>
                      </button>
                    </div>
                  </div>
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <h4 className="font-bold text-slate-900 mb-6">{config.labels.distribution}</h4>
                    <div className="space-y-4">
                      {departments.map(dept => {
                        const deptTotal = employees.filter(e => e.department_id === dept.id).reduce((acc, curr) => acc + (curr.base_salary * curr.benefits_multiplier), 0);
                        const percentage = (deptTotal / (stats?.monthlyPayroll || 1)) * 100;
                        return (
                          <div key={dept.id}>
                            <div className="flex justify-between text-xs mb-1">
                              <span className="font-medium text-slate-700">{dept.name}</span>
                              <span className="text-slate-500">{formatCurrency(deptTotal)}</span>
                            </div>
                            <div className="w-full bg-slate-100 h-1.5 rounded-full">
                              <div className="bg-orange-500 h-full rounded-full" style={{ width: `${percentage}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {payrollSubTab === 'ledger' && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h4 className="font-bold text-slate-900">{config.labels.ledgerTitle}</h4>
                    <button className="text-xs font-bold text-orange-600 hover:underline flex items-center gap-1">
                      <Plus size={14} /> {config.labels.newEntry}
                    </button>
                  </div>
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">{config.labels.date}</th>
                        <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">{config.labels.account}</th>
                        <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">{config.labels.description}</th>
                        <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-right">{config.labels.debit}</th>
                        <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-right">{config.labels.credit}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      <tr>
                        <td className="px-6 py-4 text-slate-500">2024-03-15</td>
                        <td className="px-6 py-4 font-mono text-xs">6000-010 ({country === 'Mexico' ? 'Salarios' : 'Salaries'})</td>
                        <td className="px-6 py-4">{country === 'Mexico' ? 'Provisión de Nómina Quincenal' : 'Bi-weekly Payroll Accrual'}</td>
                        <td className="px-6 py-4 text-right font-bold">{formatCurrency((stats?.monthlyPayroll || 0) / 2)}</td>
                        <td className="px-6 py-4 text-right text-slate-400">-</td>
                      </tr>
                      <tr>
                        <td className="px-6 py-4 text-slate-500">2024-03-15</td>
                        <td className="px-6 py-4 font-mono text-xs">2100-001 ({country === 'Mexico' ? 'Bancos' : 'Banks'})</td>
                        <td className="px-6 py-4">{country === 'Mexico' ? 'Dispersión Bancaria' : 'Bank Disbursement'}</td>
                        <td className="px-6 py-4 text-right text-slate-400">-</td>
                        <td className="px-6 py-4 text-right font-bold text-red-600">{formatCurrency((stats?.monthlyPayroll || 0) / 2)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

              {payrollSubTab === 'integrations' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {config.tools.map(int => (
                    <div key={int.name} className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm flex flex-col justify-between group hover:border-orange-200 transition-all">
                      <div>
                        <div className="flex justify-between items-start mb-8">
                          <div className="w-16 h-16 bg-slate-950 rounded-2xl flex items-center justify-center font-black text-white text-xl shadow-2xl group-hover:scale-110 transition-transform">
                            {int.name.substring(0, 2).toUpperCase()}
                          </div>
                          <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-emerald-100 text-emerald-700">
                            Connected
                          </span>
                        </div>
                        <h5 className="font-black text-slate-900 mb-2 tracking-tight text-lg">{int.name}</h5>
                        <p className="text-xs text-slate-500 leading-relaxed mb-10 font-medium">{int.desc}</p>
                      </div>
                      <button className="w-full py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest bg-slate-950 text-white hover:bg-slate-800 transition-all shadow-xl shadow-slate-950/20">
                        Manage API
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {payrollSubTab === 'summary' && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                  <h4 className="font-bold text-slate-900">{country === 'Mexico' ? 'Desglose Financiero por Empleado' : 'Financial Breakdown per Employee'}</h4>
                  <button className="text-sm text-orange-600 font-medium flex items-center gap-2">
                    {config.labels.export} <ChevronRight size={16} />
                  </button>
                </div>
                <table className="w-full text-left">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">{config.labels.employee}</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">{config.labels.baseSalary}</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">{config.labels.benefitsLaw}</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">{config.labels.totalCompanyCost}</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">{config.labels.budgetPercent}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {employees.map((emp) => (
                      <tr key={emp.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 text-sm font-bold text-slate-900">{emp.name}</td>
                        <td className="px-6 py-4 text-sm font-mono text-slate-600">{formatCurrency(emp.base_salary)}</td>
                        <td className="px-6 py-4 text-sm font-mono text-orange-600">+{formatCurrency(emp.base_salary * (emp.benefits_multiplier - 1))}</td>
                        <td className="px-6 py-4 text-sm font-mono font-bold text-slate-900">{formatCurrency(emp.base_salary * emp.benefits_multiplier)}</td>
                        <td className="px-6 py-4">
                          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                            <div 
                              className="bg-orange-500 h-full" 
                              style={{ width: `${((emp.base_salary * emp.benefits_multiplier) / (stats?.monthlyPayroll || 1)) * 100}%` }} 
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Modals */}
      <AnimatePresence>
        {showAddEmployee && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white w-full max-w-lg rounded-3xl shadow-2xl p-8">
              <h3 className="text-2xl font-bold mb-6">{config.labels.newEmployee}</h3>
              <form onSubmit={addEmployee} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <input name="name" placeholder={config.labels.employeeName} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" required />
                  <input name="email" type="email" placeholder={config.labels.email} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <select name="department_id" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" required>
                    {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                  <input name="role_title" placeholder={config.labels.jobTitle} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <input name="location" placeholder={config.labels.location} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" />
                  <select name="contract_type" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl">
                    <option value="Tiempo Completo">{country === 'Mexico' ? 'Tiempo Completo' : 'Full Time'}</option>
                    <option value="Medio Tiempo">{country === 'Mexico' ? 'Medio Tiempo' : 'Part Time'}</option>
                    <option value="Proyecto">{country === 'Mexico' ? 'Proyecto' : 'Contract'}</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <input name="base_salary" type="number" placeholder={config.labels.baseSalary} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" required />
                  <input name="hire_date" type="date" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" required />
                </div>
                <div className="p-4 bg-orange-50 border border-orange-100 rounded-2xl">
                  <p className="text-[10px] font-black text-orange-600 uppercase tracking-widest mb-3 flex items-center gap-2">
                    <ShieldCheck size={14} /> {config.labels.documentation}
                  </p>
                  <div className="space-y-2">
                    <p className="text-xs text-slate-600 mb-2">{country === 'Mexico' ? 'Sube los documentos iniciales para el expediente:' : 'Upload initial documents for the employee file:'}</p>
                    <div className="flex items-center justify-center w-full">
                      <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-slate-300 border-dashed rounded-xl cursor-pointer bg-white hover:bg-slate-50 transition-all">
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          <Upload className="w-6 h-6 mb-2 text-slate-400" />
                          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{config.labels.uploadDoc}</p>
                        </div>
                        <input type="file" className="hidden" multiple />
                      </label>
                    </div>
                  </div>
                </div>
                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setShowAddEmployee(false)} className="flex-1 py-3 text-slate-500 font-medium">{config.labels.cancel}</button>
                  <button type="submit" className="flex-1 py-3 bg-orange-600 text-white rounded-xl font-bold shadow-lg shadow-orange-500/20">{config.labels.save}</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {showAddJob && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white w-full max-w-lg rounded-3xl shadow-2xl p-8">
              <h3 className="text-2xl font-bold mb-6">{config.labels.newJob}</h3>
              <form onSubmit={addJob} className="space-y-4">
                <input name="title" placeholder={config.labels.jobTitle} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" required />
                <div className="grid grid-cols-2 gap-4">
                  <select name="department_id" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" required>
                    {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                  <input name="location" placeholder={config.labels.location} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" />
                </div>
                <textarea name="description" placeholder={config.labels.description} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl h-24" required />
                <div className="grid grid-cols-2 gap-4">
                  <input name="salary_range" placeholder={config.labels.salaryRange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" required />
                  <select name="contract_type" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl">
                    <option value="Tiempo Completo">{country === 'Mexico' ? 'Tiempo Completo' : 'Full Time'}</option>
                    <option value="Medio Tiempo">{country === 'Mexico' ? 'Medio Tiempo' : 'Part Time'}</option>
                    <option value="Proyecto">{country === 'Mexico' ? 'Proyecto' : 'Contract'}</option>
                  </select>
                </div>
                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setShowAddJob(false)} className="flex-1 py-3 text-slate-500 font-medium">{config.labels.cancel}</button>
                  <button type="submit" className="flex-1 py-3 bg-orange-600 text-white rounded-xl font-bold shadow-lg shadow-orange-500/20">{config.labels.publish}</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {showSearch && (
          <div className="fixed inset-0 z-[100] flex items-start justify-center p-4 pt-20 bg-slate-900/40 backdrop-blur-sm">
            <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }} className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex items-center gap-4">
                <Search className="text-slate-400" />
                <input 
                  autoFocus
                  placeholder={country === 'Mexico' ? 'Busca empleados, vacantes o candidatos...' : 'Search employees, jobs or candidates...'} 
                  className="flex-1 text-lg outline-none"
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                />
                <button onClick={() => setShowSearch(false)} className="text-xs font-bold text-slate-400 uppercase tracking-widest">{country === 'Mexico' ? 'Cerrar' : 'Close'}</button>
              </div>
              <div className="max-h-[60vh] overflow-y-auto">
                {searchResults.length > 0 ? (
                  <div className="divide-y divide-slate-50">
                    {searchResults.map((res, i) => (
                      <div 
                        key={i} 
                        onClick={() => {
                          if (res.type === 'employee') {
                            const emp = employees.find(e => e.id === res.id);
                            if (emp) { setSelectedEmployee(emp); fetchHistory(emp.id); }
                          } else if (res.type === 'job') {
                            setActiveTab('recruitment'); setRecruitmentTab('vacantes');
                          }
                          setShowSearch(false);
                        }}
                        className="p-4 hover:bg-slate-50 flex items-center justify-between cursor-pointer"
                      >
                        <div className="flex items-center gap-4">
                          <div className={`p-2 rounded-lg ${
                            res.type === 'employee' ? 'bg-blue-100 text-blue-600' :
                            res.type === 'job' ? 'bg-purple-100 text-purple-600' :
                            'bg-orange-100 text-orange-600'
                          }`}>
                            {res.type === 'employee' ? <Users size={18} /> : res.type === 'job' ? <Briefcase size={18} /> : <UserPlus size={18} />}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900">{res.title}</p>
                            <p className="text-xs text-slate-500">{res.subtitle}</p>
                          </div>
                        </div>
                        <ChevronRight size={16} className="text-slate-300" />
                      </div>
                    ))}
                  </div>
                ) : searchQuery.length > 2 ? (
                  <div className="p-12 text-center text-slate-400">{country === 'Mexico' ? 'No se encontraron resultados' : 'No results found'}</div>
                ) : (
                  <div className="p-12 text-center text-slate-400">{country === 'Mexico' ? 'Escribe al menos 3 letras para buscar' : 'Type at least 3 letters to search'}</div>
                )}
              </div>
            </motion.div>
          </div>
        )}

        {showHireModal && selectedApplication && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white w-full max-w-lg rounded-3xl shadow-2xl p-8">
              <h3 className="text-2xl font-bold mb-2">{country === 'Mexico' ? 'Contratar a' : 'Hire'} {selectedApplication.candidate_name}</h3>
              <p className="text-slate-500 mb-6">{country === 'Mexico' ? 'Completa los detalles finales para la incorporación.' : 'Complete the final details for onboarding.'}</p>
              <form onSubmit={hireCandidate} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase">{country === 'Mexico' ? 'Puesto Final' : 'Final Position'}</label>
                  <input name="role_title" defaultValue={selectedApplication.job_title} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" required />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase">{country === 'Mexico' ? 'Salario Acordado (Mensual)' : 'Agreed Salary (Monthly)'}</label>
                  <input name="base_salary" type="number" placeholder="Ej. 65000" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" required />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase">{country === 'Mexico' ? 'Fecha de Inicio' : 'Start Date'}</label>
                  <input name="hire_date" type="date" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" required />
                </div>
                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => { setShowHireModal(false); setSelectedApplication(null); }} className="flex-1 py-3 text-slate-500 font-medium">{config.labels.cancel}</button>
                  <button type="submit" className="flex-1 py-3 bg-orange-600 text-white rounded-xl font-bold shadow-lg shadow-orange-500/20">{country === 'Mexico' ? 'Confirmar Contratación' : 'Confirm Hire'}</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {showAddCandidate && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white w-full max-w-lg rounded-3xl shadow-2xl p-8">
              <h3 className="text-2xl font-bold mb-6">{country === 'Mexico' ? 'Nuevo Candidato' : 'New Candidate'}</h3>
              <form onSubmit={addCandidate} className="space-y-4">
                <input name="name" placeholder={country === 'Mexico' ? 'Nombre Completo' : 'Full Name'} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" required />
                <input name="email" type="email" placeholder={country === 'Mexico' ? 'Email Personal' : 'Personal Email'} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" required />
                <input name="skills" placeholder={country === 'Mexico' ? 'Habilidades (separadas por coma)' : 'Skills (comma separated)'} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" required />
                <div className="grid grid-cols-2 gap-4">
                  <input name="experience_years" type="number" placeholder={country === 'Mexico' ? 'Años de Experiencia' : 'Years of Experience'} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" required />
                  <input name="expected_salary" type="number" placeholder={country === 'Mexico' ? 'Expectativa Salarial' : 'Expected Salary'} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" />
                </div>
                <input name="location" placeholder={config.labels.location} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" />
                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setShowAddCandidate(false)} className="flex-1 py-3 text-slate-500 font-medium">{config.labels.cancel}</button>
                  <button type="submit" className="flex-1 py-3 bg-orange-600 text-white rounded-xl font-bold shadow-lg shadow-orange-500/20">{config.labels.save}</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {showSalaryAdjustment && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white w-full max-w-lg rounded-3xl shadow-2xl p-8">
              <h3 className="text-2xl font-bold mb-6">{config.labels.adjustment}</h3>
              <form onSubmit={adjustSalary} className="space-y-4">
                <select name="employee_id" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" required>
                  {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
                <input name="salary" type="number" placeholder={country === 'Mexico' ? 'Nuevo Salario Mensual' : 'New Monthly Salary'} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" required />
                <input name="reason" placeholder={country === 'Mexico' ? 'Motivo del ajuste' : 'Reason for adjustment'} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" required />
                <input name="date" type="date" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" required />
                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setShowSalaryAdjustment(false)} className="flex-1 py-3 text-slate-500 font-medium">{config.labels.cancel}</button>
                  <button type="submit" className="flex-1 py-3 bg-orange-600 text-white rounded-xl font-bold shadow-lg shadow-orange-500/20">{country === 'Mexico' ? 'Aplicar Ajuste' : 'Apply Adjustment'}</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {showCandidateDetails && selectedCandidate && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden">
              <div className="p-8 border-b border-slate-100 flex justify-between items-start bg-slate-950 text-white">
                <div className="flex items-center gap-6">
                  <div className="w-20 h-20 rounded-2xl bg-orange-500 text-white flex items-center justify-center text-3xl font-bold shadow-lg shadow-orange-500/20">
                    {selectedCandidate.name[0]}
                  </div>
                  <div>
                    <h3 className="text-3xl font-bold">{selectedCandidate.name}</h3>
                    <div className="flex items-center gap-3 mt-1 text-slate-400">
                      <p>{selectedCandidate.email}</p>
                      <span>•</span>
                      <p>{selectedCandidate.location}</p>
                    </div>
                  </div>
                </div>
                <button onClick={() => setShowCandidateDetails(false)} className="p-2 hover:bg-white/10 rounded-full text-white/60">
                  <XCircle size={24} />
                </button>
              </div>
              <div className="p-8 grid grid-cols-3 gap-8">
                <div className="col-span-2 space-y-8">
                  <section>
                    <h5 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">{country === 'Mexico' ? 'Habilidades' : 'Skills'}</h5>
                    <div className="grid grid-cols-2 gap-4">
                      {selectedCandidate.skills?.split(',').map((s: string) => (
                        <div key={s} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                          <span className="text-sm font-medium text-slate-700">{s.trim()}</span>
                          <div className="flex gap-0.5">
                            {[1, 2, 3, 4, 5].map(i => (
                              <div key={i} className={`w-1.5 h-1.5 rounded-full ${i <= 4 ? 'bg-orange-500' : 'bg-slate-200'}`} />
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                  <section>
                    <h5 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">{country === 'Mexico' ? 'Bio y Experiencia' : 'Bio & Experience'}</h5>
                    <p className="text-slate-600 leading-relaxed">
                      {country === 'Mexico' 
                        ? `Candidato con ${selectedCandidate.experience_years} años de experiencia en el sector. Especializado en tecnologías modernas y metodologías ágiles. Busca una posición de ${selectedCandidate.expected_salary ? `alrededor de ${formatCurrency(selectedCandidate.expected_salary)}` : 'acuerdo a mercado'}.`
                        : `Candidate with ${selectedCandidate.experience_years} years of experience in the sector. Specialized in modern technologies and agile methodologies. Seeking a position ${selectedCandidate.expected_salary ? `around ${formatCurrency(selectedCandidate.expected_salary)}` : 'according to market'}.`
                      }
                    </p>
                  </section>
                </div>
                <div className="space-y-6">
                  <div className="p-6 bg-orange-50 rounded-2xl border border-orange-100">
                    <p className="text-xs font-bold text-orange-600 uppercase tracking-widest mb-2">Match Score</p>
                    <p className="text-4xl font-bold text-orange-700">92%</p>
                    <p className="text-xs text-orange-600/60 mt-1">{country === 'Mexico' ? 'Basado en IA Genome' : 'Based on AI Genome'}</p>
                  </div>
                  <div className="space-y-4">
                    <button className="w-full py-3 bg-orange-600 text-white rounded-xl font-bold shadow-lg shadow-orange-500/20 hover:bg-orange-700 transition-all">
                      {country === 'Mexico' ? 'Contactar' : 'Contact'}
                    </button>
                    <button className="w-full py-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-50 transition-all">
                      {country === 'Mexico' ? 'Descargar CV' : 'Download CV'}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {showPayrollSummary && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden">
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <div>
                  <h3 className="text-2xl font-bold text-slate-900">Resumen de Nómina - {payrollPeriod}</h3>
                  <p className="text-slate-500">Revisión antes de dispersión bancaria</p>
                </div>
                <button onClick={() => setShowPayrollSummary(false)} className="p-2 hover:bg-slate-200 rounded-full text-slate-400">
                  <XCircle size={24} />
                </button>
              </div>
              <div className="p-8 space-y-6 max-h-[60vh] overflow-y-auto">
                <div className="grid grid-cols-3 gap-4">
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Neto</p>
                    <p className="text-xl font-bold text-slate-900">{formatCurrency((stats?.monthlyPayroll || 0) * 0.75)}</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Retenciones</p>
                    <p className="text-xl font-bold text-orange-600">{formatCurrency((stats?.monthlyPayroll || 0) * 0.15)}</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Carga Social</p>
                    <p className="text-xl font-bold text-blue-600">{formatCurrency((stats?.monthlyPayroll || 0) * 0.10)}</p>
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-3 font-bold text-slate-500">Empleado</th>
                        <th className="px-4 py-3 font-bold text-slate-500">Bruto</th>
                        <th className="px-4 py-3 font-bold text-slate-500">Neto Est.</th>
                        <th className="px-4 py-3 font-bold text-slate-500">Estado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {employees.map(emp => (
                        <tr key={emp.id}>
                          <td className="px-4 py-3 font-medium">{emp.name}</td>
                          <td className="px-4 py-3">{formatCurrency(emp.base_salary)}</td>
                          <td className="px-4 py-3">{formatCurrency(emp.base_salary * 0.82)}</td>
                          <td className="px-4 py-3">
                            <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded uppercase">Listo</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="p-8 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
                <p className="text-sm text-slate-500">Se dispersarán {employees.length} pagos.</p>
                <div className="flex gap-3">
                  <button onClick={() => setShowPayrollSummary(false)} className="px-6 py-2 text-slate-600 font-medium">Cancelar</button>
                  <button onClick={() => { alert('Nómina dispersada con éxito.'); setShowPayrollSummary(false); }} className="px-8 py-2 bg-slate-900 text-white rounded-xl font-bold shadow-lg shadow-slate-900/20">Autorizar Dispersión</button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
        {showJobDetails && selectedJob && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden">
              <div className="p-8 border-b border-slate-100 flex justify-between items-start">
                <div>
                  <h3 className="text-2xl font-bold text-slate-900">{selectedJob.title}</h3>
                  <p className="text-slate-500">{selectedJob.department_name} • {selectedJob.salary_range}</p>
                </div>
                <button onClick={() => setShowJobDetails(false)} className="p-2 hover:bg-slate-100 rounded-full text-slate-400">
                  <XCircle size={24} />
                </button>
              </div>
              <div className="p-8 space-y-6">
                <div>
                  <h5 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Descripción</h5>
                  <p className="text-slate-600 leading-relaxed">{selectedJob.description}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 rounded-xl">
                    <p className="text-xs text-slate-400 uppercase font-bold mb-1">Candidatos</p>
                    <p className="text-2xl font-bold text-slate-900">{applications.filter(a => a.job_id === selectedJob.id).length}</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-xl">
                    <p className="text-xs text-slate-400 uppercase font-bold mb-1">Estado</p>
                    <p className="text-2xl font-bold text-emerald-600 uppercase">{selectedJob.status}</p>
                  </div>
                </div>
              </div>
              <div className="p-8 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
                <button onClick={() => setShowJobDetails(false)} className="px-6 py-2 text-slate-600 font-medium">Cerrar</button>
                <button onClick={() => { setRecruitmentTab('pipeline'); setShowJobDetails(false); setActiveTab('recruitment'); }} className="px-6 py-2 bg-slate-900 text-white rounded-xl font-bold">Ver Pipeline</button>
              </div>
            </motion.div>
          </div>
        )}

        {showSearch && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }} className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex items-center gap-4">
                <Search className="text-slate-400" size={24} />
                <input 
                  autoFocus
                  placeholder="Busca empleados, candidatos o vacantes..." 
                  className="flex-1 text-lg outline-none text-slate-900"
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); handleSearch(e.target.value); }}
                />
                <button onClick={() => { setShowSearch(false); setSearchQuery(''); setSearchResults([]); }} className="text-slate-400 hover:text-slate-600">
                  <XCircle size={24} />
                </button>
              </div>
              <div className="max-h-[60vh] overflow-y-auto p-4">
                {searchResults.length > 0 ? (
                  <div className="space-y-2">
                    {searchResults.map((res, idx) => (
                      <button 
                        key={idx}
                        onClick={() => {
                          if (res.type === 'employee') { setActiveTab('employees'); setSelectedEmployee(res); fetchHistory(res.id); }
                          else if (res.type === 'job') { setActiveTab('recruitment'); setRecruitmentTab('vacantes'); setSelectedJob(res); setShowJobDetails(true); }
                          else if (res.type === 'candidate') { setActiveTab('recruitment'); setRecruitmentTab('talent-pool'); setSelectedCandidate(res); setShowCandidateDetails(true); }
                          setShowSearch(false);
                          setSearchQuery('');
                          setSearchResults([]);
                        }}
                        className="w-full text-left p-4 hover:bg-slate-50 rounded-2xl flex items-center justify-between group transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className={`p-2 rounded-lg ${
                            res.type === 'employee' ? 'bg-blue-100 text-blue-600' :
                            res.type === 'job' ? 'bg-purple-100 text-purple-600' :
                            'bg-orange-100 text-orange-600'
                          }`}>
                            {res.type === 'employee' ? <Users size={18} /> : res.type === 'job' ? <Briefcase size={18} /> : <UserPlus size={18} />}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900">{res.name || res.title}</p>
                            <p className="text-xs text-slate-500 uppercase tracking-widest">{res.type}</p>
                          </div>
                        </div>
                        <ChevronRight className="text-slate-300 group-hover:text-emerald-500 transition-colors" size={20} />
                      </button>
                    ))}
                  </div>
                ) : searchQuery ? (
                  <div className="p-12 text-center text-slate-500">
                    No se encontraron resultados para "{searchQuery}"
                  </div>
                ) : (
                  <div className="p-12 text-center text-slate-400">
                    Escribe algo para comenzar la búsqueda...
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating AI Chatbot */}
        <div className="fixed bottom-8 right-8 z-[150]">
          <AnimatePresence>
            {showChat && (
              <motion.div 
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.95 }}
                className="absolute bottom-20 right-0 w-96 h-[500px] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
              >
                <div className={`p-6 ${
                  aiPersona === 'CFO' ? 'bg-slate-900' : 
                  aiPersona === 'Compliance' ? 'bg-orange-600' : 
                  aiPersona === 'Filter' ? 'bg-blue-600' : 
                  'bg-emerald-600'
                } text-white flex justify-between items-center transition-colors duration-500`}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md">
                      {aiPersona === 'CFO' ? <BarChart3 size={20} /> : 
                       aiPersona === 'Compliance' ? <ShieldCheck size={20} /> : 
                       aiPersona === 'Filter' ? <Zap size={20} /> : 
                       <Bot size={20} />}
                    </div>
                    <div>
                      <p className="font-bold text-sm">
                        {aiPersona === 'CFO' ? 'CFO Virtual' : 
                         aiPersona === 'Compliance' ? 'Compliance Director' : 
                         aiPersona === 'Filter' ? 'AI Talent Filter' : 
                         'Director de RH IA'}
                      </p>
                      <p className="text-[10px] text-white/60 font-medium uppercase tracking-widest">PorteoHr Assistant</p>
                    </div>
                  </div>
                  <button onClick={() => setShowChat(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                    <XCircle size={20} />
                  </button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/50">
                  {chatMessages.length === 0 && (
                    <div className="text-center py-10 space-y-4">
                      <div className={`w-16 h-16 ${
                        aiPersona === 'CFO' ? 'bg-slate-100 text-slate-900' : 
                        aiPersona === 'Compliance' ? 'bg-orange-100 text-orange-600' : 
                        aiPersona === 'Filter' ? 'bg-blue-100 text-blue-600' : 
                        'bg-emerald-100 text-emerald-600'
                      } rounded-2xl flex items-center justify-center mx-auto transition-colors`}>
                        {aiPersona === 'CFO' ? <BarChart3 size={32} /> : 
                         aiPersona === 'Compliance' ? <ShieldCheck size={32} /> : 
                         aiPersona === 'Filter' ? <Zap size={32} /> : 
                         <Sparkles size={32} />}
                      </div>
                      <div className="space-y-1">
                        <p className="font-bold text-slate-900">¿En qué puedo ayudarte hoy?</p>
                        <p className="text-xs text-slate-500 px-10">
                          {aiPersona === 'CFO' ? 'Puedo analizar tus costos de nómina, sugerir ajustes presupuestarios o comparar beneficios entre USA y México.' :
                           aiPersona === 'Compliance' ? 'Puedo auditar tus documentos, verificar vigencias de licencias y asegurar el cumplimiento con SAT/IRS.' :
                           aiPersona === 'Filter' ? 'Soy experto en filtrar candidatos por habilidades y experiencia, estilo Apollo.ai.' :
                           'Puedo ayudarte a gestionar tu equipo, sugerir capacitaciones o crear planes de carrera.'}
                        </p>
                      </div>
                    </div>
                  )}
                  {chatMessages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[80%] p-4 rounded-2xl text-sm ${
                        msg.role === 'user' 
                          ? `${aiPersona === 'CFO' ? 'bg-slate-900' : aiPersona === 'Compliance' ? 'bg-orange-600' : aiPersona === 'Filter' ? 'bg-blue-600' : 'bg-emerald-600'} text-white rounded-tr-none shadow-lg transition-colors` 
                          : 'bg-white text-slate-700 border border-slate-200 rounded-tl-none shadow-sm'
                      }`}>
                        {msg.text}
                      </div>
                    </div>
                  ))}
                  {isTyping && (
                    <div className="flex justify-start">
                      <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-slate-200 flex gap-1">
                        <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce" />
                        <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.2s]" />
                        <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.4s]" />
                      </div>
                    </div>
                  )}
                </div>

                <form onSubmit={handleChat} className="p-4 bg-white border-t border-slate-100 flex gap-2">
                  <input 
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Escribe tu consulta..."
                    className="flex-1 bg-slate-100 border-none rounded-xl px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                  <button type="submit" className="p-2 bg-emerald-600 text-white rounded-xl shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 transition-all">
                    <Send size={18} />
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
          
          <button 
            onClick={() => setShowChat(!showChat)}
            className={`w-16 h-16 rounded-2xl flex items-center justify-center text-white shadow-2xl transition-all hover:scale-105 active:scale-95 ${
              showChat ? 'bg-slate-900 rotate-90' : 'bg-emerald-600'
            }`}
          >
            {showChat ? <Plus size={32} /> : <MessageSquare size={32} />}
            {!showChat && (
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 border-2 border-white rounded-full animate-pulse" />
            )}
          </button>
        </div>
      </div>
    );
  }
