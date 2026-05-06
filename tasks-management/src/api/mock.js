// ─── Mock API — full in-memory backend ───────────────────────
// Used when VITE_API_URL is not set (no backend running).
// Switch to real API by setting VITE_API_URL=http://localhost:8000

const delay = (ms = 120) => new Promise(r => setTimeout(r, ms))

// ── Seed data ────────────────────────────────────────────────
let _users = [
  { id:1,  name:'Nikhil Raut',     email:'admin@integers.in',           password:'admin123',   role:'admin',   status:'Active', added:'2025-01-01', companies:['Umang Global','Consumer','Integers'] },
  { id:2,  name:'Sagar Devlekar',  email:'sagar@umangglobal.com',       password:'manager123', role:'manager', status:'Active', added:'2026-04-25', companies:['Umang Global','Consumer'] },
  { id:3,  name:'Virendra Kini',   email:'digital2@umangglobal.com',    password:'lead123',    role:'lead',    status:'Active', added:'2026-04-25', companies:['Umang Global'] },
  { id:4,  name:'Devendra R',      email:'digital1@umangglobal.com',    password:'lead123',    role:'lead',    status:'Active', added:'2026-04-25', companies:['Consumer'] },
  { id:5,  name:'Yukta Moolya',    email:'yukta@aintegers.com',         password:'lead123',    role:'lead',    status:'Active', added:'2026-04-25', companies:['Integers'] },
  { id:6,  name:'Omkar B',         email:'digital4@umangglobal.com',    password:'user123',    role:'user',    status:'Active', added:'2026-04-25', companies:['Consumer'] },
  { id:7,  name:'Vinit Pandhre',   email:'digital5@umangglobal.com',    password:'user123',    role:'user',    status:'Active', added:'2026-04-25', companies:['Umang Global'] },
  { id:8,  name:'Aishwarya S',     email:'digital7@umangglobal.com',    password:'user123',    role:'user',    status:'Active', added:'2026-04-25', companies:['Umang Global'] },
  { id:9,  name:'Sahil P',         email:'digital6@umangglobal.com',    password:'user123',    role:'user',    status:'Active', added:'2026-04-25', companies:['Consumer'] },
  { id:10, name:'Neel Naik',       email:'neel@aintegers.com',          password:'user123',    role:'user',    status:'Active', added:'2026-04-25', companies:['Integers'] },
  { id:11, name:'Amarjit Gupta',   email:'automation@aintegers.com',    password:'user123',    role:'user',    status:'Active', added:'2026-04-25', companies:['Integers'] },
  { id:12, name:'Ayushi Nainwani', email:'ayushi@integersinsights.com', password:'user123',    role:'user',    status:'Active', added:'2026-04-25', companies:['Integers'] },
]

let _tasks = [
  { id:1,  company:'Umang Global', description:'SEO audit & keyword strategy Q2',   assignedTo:'Virendra Kini',  week:17, category:'Web',      progress:65, dueDate:'2026-05-15', status:'In Progress', delegationChain:[], kpiId:null },
  { id:2,  company:'Umang Global', description:'Instagram reels content calendar',   assignedTo:'Aishwarya S',    week:17, category:'Social',   progress:40, dueDate:'2026-05-10', status:'In Progress', delegationChain:[], kpiId:null },
  { id:3,  company:'Consumer',     description:'May email newsletter design',        assignedTo:'Devendra R',     week:17, category:'Emailer',  progress:20, dueDate:'2026-05-08', status:'Not Started', delegationChain:[], kpiId:null },
  { id:4,  company:'Consumer',     description:'Competitor analysis report',         assignedTo:'Omkar B',        week:16, category:'Analysis', progress:80, dueDate:'2026-05-05', status:'Review',      delegationChain:[], kpiId:null },
  { id:5,  company:'Integers',     description:'LinkedIn growth campaign setup',     assignedTo:'Amarjit Gupta',  week:17, category:'Lead',     progress:55, dueDate:'2026-05-12', status:'In Progress', delegationChain:[], kpiId:null },
  { id:6,  company:'Umang Global', description:'Website landing page redesign',      assignedTo:'Vinit Pandhre',  week:16, category:'Design',   progress:100,dueDate:'2026-04-30', status:'Completed',   delegationChain:[], kpiId:null },
  { id:7,  company:'Consumer',     description:'April campaign performance report',  assignedTo:'Sahil P',        week:16, category:'Report',   progress:90, dueDate:'2026-05-02', status:'Review',      delegationChain:[], kpiId:null },
  { id:8,  company:'Integers',     description:'Automate lead nurture workflow',     assignedTo:'Ayushi Nainwani',week:17, category:'Backend',  progress:30, dueDate:'2026-05-20', status:'In Progress', delegationChain:[], kpiId:null },
  { id:9,  company:'Umang Global', description:'Google Ads May budget planning',     assignedTo:'Virendra Kini',  week:17, category:'Lead',     progress:0,  dueDate:'2026-05-07', status:'Blocker',     delegationChain:[], kpiId:null },
  { id:10, company:'Integers',     description:'Neel — Integers social media post',  assignedTo:'Neel Naik',      week:17, category:'Content',  progress:70, dueDate:'2026-05-14', status:'In Progress', delegationChain:[], kpiId:null },
  { id:11, company:'Consumer',     description:'April email campaign performance',   assignedTo:'Devendra R',     week:15, category:'Emailer',  progress:100,dueDate:'2026-04-25', status:'Completed',   delegationChain:[], kpiId:null },
  { id:12, company:'Umang Global', description:'Meta pixel integration check',       assignedTo:'Aishwarya S',    week:15, category:'Web',      progress:100,dueDate:'2026-04-22', status:'Completed',   delegationChain:[], kpiId:null },
]

let _leads = [
  { id:1,  company:'Umang Global', name:'Rajesh Mehta',    email:'r.mehta@gmail.com',      phone:'9876543210', source:'LinkedIn',  date:'2026-04-28', status:'Qualified',   notes:'Interested in premium package' },
  { id:2,  company:'Consumer',     name:'Priya Sharma',    email:'priya.s@outlook.com',    phone:'9812345678', source:'Referral',  date:'2026-04-30', status:'Contacted',   notes:'' },
  { id:3,  company:'Integers',     name:'Sanjay Verma',    email:'sanjay@techcorp.in',     phone:'9900112233', source:'Website',   date:'2026-05-01', status:'New',         notes:'Came via contact form' },
  { id:4,  company:'Umang Global', name:'Anita Desai',     email:'anita.d@businessmail.in',phone:'9988776655', source:'Event',     date:'2026-05-02', status:'Proposal',    notes:'Sent proposal deck' },
  { id:5,  company:'Consumer',     name:'Vikram Singh',    email:'vikram@brand.com',       phone:'9111222333', source:'Instagram', date:'2026-05-03', status:'New',         notes:'Enquired about pricing' },
  { id:6,  company:'Umang Global', name:'Kavya Nair',      email:'kavya.n@startup.io',     phone:'9444555666', source:'LinkedIn',  date:'2026-05-04', status:'Closed Won',  notes:'Signed Q2 retainer' },
  { id:7,  company:'Integers',     name:'Deepak Joshi',    email:'d.joshi@enterprise.co',  phone:'9222333444', source:'Referral',  date:'2026-05-05', status:'Contacted',   notes:'' },
  { id:8,  company:'Consumer',     name:'Meera Iyer',      email:'meera@cosmeticbrand.in', phone:'9555666777', source:'Website',   date:'2026-05-06', status:'Closed Lost', notes:'Budget constraints' },
]

let _kpis = [
  { id:1,  type:'dept',    company:'All',          goal:'1000+ Leads / Month',          metric:'Total leads generated across all companies',      timeline:'Monthly',   target:1000, current:724, unit:'leads', status:'At Risk',   assignedTo:null,           parentId:null, createdBy:'Nikhil Raut' },
  { id:2,  type:'dept',    company:'All',          goal:'Avg 75%+ Task Completion Rate',metric:'% of tasks completed on time across all teams',    timeline:'Monthly',   target:75,   current:68,  unit:'%',     status:'At Risk',   assignedTo:null,           parentId:null, createdBy:'Nikhil Raut' },
  { id:3,  type:'dept',    company:'Umang Global', goal:'500 Qualified Leads',          metric:'Leads reaching Qualified stage or beyond',         timeline:'Quarterly', target:500,  current:312, unit:'leads', status:'On Track',  assignedTo:null,           parentId:1,    createdBy:'Nikhil Raut' },
  { id:4,  type:'manager', company:'Umang Global', goal:'Virendra — 200 Web Leads',     metric:'Leads from web & SEO channels',                    timeline:'Monthly',   target:200,  current:145, unit:'leads', status:'On Track',  assignedTo:'Virendra Kini',parentId:3,    createdBy:'Sagar Devlekar' },
  { id:5,  type:'manager', company:'Consumer',     goal:'Devendra — 150 Email Leads',   metric:'Leads from email campaigns',                       timeline:'Monthly',   target:150,  current:98,  unit:'leads', status:'At Risk',   assignedTo:'Devendra R',   parentId:1,    createdBy:'Sagar Devlekar' },
  { id:6,  type:'user',    company:'Umang Global', goal:'Aishwarya — IG 3% Eng Rate',   metric:'Average Instagram post engagement rate',           timeline:'Monthly',   target:3,    current:2.4, unit:'%',     status:'At Risk',   assignedTo:'Aishwarya S',  parentId:4,    createdBy:'Virendra Kini' },
  { id:7,  type:'user',    company:'Consumer',     goal:'Omkar — 5 Analysis Reports',   metric:'Monthly competitor analysis reports delivered',     timeline:'Monthly',   target:5,    current:3,   unit:'reports',status:'On Track',  assignedTo:'Omkar B',      parentId:5,    createdBy:'Devendra R' },
  { id:8,  type:'user',    company:'Integers',     goal:'Amarjit — 100 LinkedIn Leads', metric:'Leads from LinkedIn outreach & content',           timeline:'Monthly',   target:100,  current:55,  unit:'leads', status:'On Track',  assignedTo:'Amarjit Gupta',parentId:1,    createdBy:'Yukta Moolya' },
]

let _activity = [
  { id:1,  user:'Nikhil Raut',    role:'admin',   action:'login',        detail:'Admin signed in',                                  ts: new Date(Date.now()-3600000).toISOString() },
  { id:2,  user:'Virendra Kini',  role:'lead',    action:'task-updated', detail:'Updated: SEO audit & keyword strategy Q2',        ts: new Date(Date.now()-7200000).toISOString() },
  { id:3,  user:'Aishwarya S',    role:'user',    action:'progress',     detail:'Progress 25%→40% on Instagram reels content',     ts: new Date(Date.now()-10800000).toISOString() },
  { id:4,  user:'Nikhil Raut',    role:'admin',   action:'lead-created', detail:'New lead: Kavya Nair (Umang Global)',             ts: new Date(Date.now()-14400000).toISOString() },
  { id:5,  user:'Sagar Devlekar', role:'manager', action:'task-created', detail:'Created: Google Ads May budget planning',         ts: new Date(Date.now()-18000000).toISOString() },
  { id:6,  user:'Omkar B',        role:'user',    action:'progress',     detail:'Progress 60%→80% on Competitor analysis report', ts: new Date(Date.now()-21600000).toISOString() },
  { id:7,  user:'Nikhil Raut',    role:'admin',   action:'kpi-updated',  detail:'KPI updated: +45 leads to Virendra Web KPI',     ts: new Date(Date.now()-25200000).toISOString() },
  { id:8,  user:'Devendra R',     role:'lead',    action:'task-created', detail:'Created: May email newsletter design',            ts: new Date(Date.now()-28800000).toISOString() },
]

let _nextId = { users: 13, tasks: 13, leads: 9, kpis: 9, activity: 9 }

function addActivity(user, role, action, detail) {
  _activity.unshift({ id: _nextId.activity++, user, role, action, detail, ts: new Date().toISOString() })
}

// ── Helpers ──────────────────────────────────────────────────
function paginate(arr, params = {}) {
  const limit = Number(params.limit) || arr.length
  return arr.slice(0, limit)
}

function safe(u) {
  const { password, ...rest } = u
  return rest
}

// ── Mock handlers ────────────────────────────────────────────
export const mock = {

  // Auth
  async login(email, password) {
    await delay()
    const user = _users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password)
    if (!user) throw new Error('Invalid email or password.')
    return { access_token: `mock_token_${user.id}`, user: safe(user) }
  },

  async me(token) {
    await delay(60)
    const id = Number(token?.replace('mock_token_', ''))
    const user = _users.find(u => u.id === id)
    if (!user) throw new Error('Session expired.')
    return safe(user)
  },

  // Users
  async listUsers() {
    await delay()
    return _users.map(safe)
  },

  async createUser(data) {
    await delay()
    const u = { id: _nextId.users++, status: 'Active', added: new Date().toISOString().slice(0,10), ...data }
    _users.push(u)
    return safe(u)
  },

  async updateUser(id, data) {
    await delay()
    const idx = _users.findIndex(u => u.id === Number(id))
    if (idx === -1) throw new Error('User not found.')
    _users[idx] = { ..._users[idx], ...data }
    return safe(_users[idx])
  },

  async removeUser(id) {
    await delay()
    _users = _users.filter(u => u.id !== Number(id))
    return null
  },

  async updateProfile(data, token) {
    await delay()
    const uid = Number(token?.replace('mock_token_', ''))
    const idx = _users.findIndex(u => u.id === uid)
    if (idx === -1) throw new Error('User not found.')
    _users[idx] = { ..._users[idx], ...data }
    return safe(_users[idx])
  },

  // Tasks
  async listTasks(params = {}) {
    await delay()
    let list = [..._tasks]
    if (params.company)     list = list.filter(t => t.company === params.company)
    if (params.assigned_to) list = list.filter(t => t.assignedTo === params.assigned_to)
    if (params.status)      list = list.filter(t => t.status === params.status)
    return list
  },

  async createTask(data) {
    await delay()
    const t = { id: _nextId.tasks++, delegationChain: [], kpiId: null, progress: 0, ...data }
    _tasks.push(t)
    addActivity(data.createdBy || 'Unknown', 'user', 'task-created', `Created: ${data.description}`)
    return t
  },

  async updateTask(id, data) {
    await delay()
    const idx = _tasks.findIndex(t => t.id === Number(id))
    if (idx === -1) throw new Error('Task not found.')
    _tasks[idx] = { ..._tasks[idx], ...data }
    addActivity(data.updatedBy || 'Unknown', 'user', 'task-updated', `Updated: ${_tasks[idx].description}`)
    return _tasks[idx]
  },

  async removeTask(id) {
    await delay()
    const t = _tasks.find(t => t.id === Number(id))
    _tasks = _tasks.filter(t => t.id !== Number(id))
    if (t) addActivity('Admin', 'admin', 'task-deleted', `Deleted: ${t.description}`)
    return null
  },

  async taskProgress(id, data) {
    await delay()
    const idx = _tasks.findIndex(t => t.id === Number(id))
    if (idx === -1) throw new Error('Task not found.')
    _tasks[idx].progress = data.progress ?? _tasks[idx].progress
    if (data.status) _tasks[idx].status = data.status
    addActivity(data.updatedBy || 'Unknown', 'user', 'progress', `Progress ${data.progress}% on ${_tasks[idx].description}`)
    return _tasks[idx]
  },

  async delegateTask(id, data) {
    await delay()
    const idx = _tasks.findIndex(t => t.id === Number(id))
    if (idx === -1) throw new Error('Task not found.')
    const from = _tasks[idx].assignedTo
    _tasks[idx].assignedTo = data.delegate_to
    _tasks[idx].delegationChain = [
      ...(_tasks[idx].delegationChain ?? []),
      { from, to: data.delegate_to, note: data.note || '', at: new Date().toISOString() },
    ]
    addActivity(from, 'user', 'task-delegated', `Delegated "${_tasks[idx].description}" to ${data.delegate_to}`)
    return _tasks[idx]
  },

  // KPIs
  async listKpis() {
    await delay()
    return [..._kpis]
  },

  async createKpi(data) {
    await delay()
    const k = { id: _nextId.kpis++, ...data }
    _kpis.push(k)
    return k
  },

  async updateKpi(id, data) {
    await delay()
    const idx = _kpis.findIndex(k => k.id === Number(id))
    if (idx === -1) throw new Error('KPI not found.')
    _kpis[idx] = { ..._kpis[idx], ...data }
    return _kpis[idx]
  },

  async kpiAddValue(id, data) {
    await delay()
    const idx = _kpis.findIndex(k => k.id === Number(id))
    if (idx === -1) throw new Error('KPI not found.')
    _kpis[idx].current = (_kpis[idx].current || 0) + (data.add_value || 0)
    const pct = _kpis[idx].target > 0 ? (_kpis[idx].current / _kpis[idx].target) * 100 : 0
    if (pct >= 100) _kpis[idx].status = 'Achieved'
    else if (pct >= 75) _kpis[idx].status = 'On Track'
    else if (pct >= 50) _kpis[idx].status = 'At Risk'
    else _kpis[idx].status = 'Behind'
    addActivity('User', 'user', 'kpi-updated', `Added ${data.add_value} ${_kpis[idx].unit} to "${_kpis[idx].goal}"`)
    return _kpis[idx]
  },

  // Leads
  async listLeads(params = {}) {
    await delay()
    let list = [..._leads]
    if (params.company) list = list.filter(l => l.company === params.company)
    return list
  },

  async createLead(data) {
    await delay()
    const l = { id: _nextId.leads++, ...data }
    _leads.push(l)
    addActivity('User', 'user', 'lead-created', `New lead: ${data.name} (${data.company})`)
    return l
  },

  async updateLead(id, data) {
    await delay()
    const idx = _leads.findIndex(l => l.id === Number(id))
    if (idx === -1) throw new Error('Lead not found.')
    _leads[idx] = { ..._leads[idx], ...data }
    return _leads[idx]
  },

  async removeLead(id) {
    await delay()
    const l = _leads.find(l => l.id === Number(id))
    _leads = _leads.filter(l => l.id !== Number(id))
    if (l) addActivity('Admin', 'admin', 'lead-deleted', `Deleted lead: ${l.name}`)
    return null
  },

  // Activity
  async listActivity(params = {}) {
    await delay()
    return paginate(_activity, params)
  },

  async mineActivity(token, params = {}) {
    await delay()
    const id = Number(token?.replace('mock_token_', ''))
    const user = _users.find(u => u.id === id)
    if (!user) return []
    const mine = _activity.filter(a => a.user === user.name)
    return paginate(mine, params)
  },

  // Dashboard
  async dashboardStats(params = {}) {
    await delay()
    let list = params.company ? _tasks.filter(t => t.company === params.company) : _tasks
    const total     = list.length
    const completed = list.filter(t => t.status === 'Completed').length
    const inProg    = list.filter(t => t.status === 'In Progress').length
    const blockers  = list.filter(t => t.status === 'Blocker').length
    const now       = new Date()
    const overdue   = list.filter(t => t.dueDate && new Date(t.dueDate) < now && t.status !== 'Completed').length
    const rate      = total > 0 ? Math.round((completed / total) * 100) : 0
    return { total_tasks: total, completed, in_progress: inProg, blockers, overdue, completion_rate: rate }
  },

  async dashboardWeekly(params = {}) {
    await delay()
    let list = params.company ? _tasks.filter(t => t.company === params.company) : _tasks
    const map = {}
    list.forEach(t => {
      const w = t.week ?? 0
      if (!map[w]) map[w] = { week: w, total: 0, completed: 0 }
      map[w].total++
      if (t.status === 'Completed') map[w].completed++
    })
    return Object.values(map).sort((a, b) => a.week - b.week)
  },

  async dashboardLeadsBySource(params = {}) {
    await delay()
    let list = params.company ? _leads.filter(l => l.company === params.company) : _leads
    const map = {}
    list.forEach(l => {
      if (!map[l.source]) map[l.source] = { source: l.source, count: 0 }
      map[l.source].count++
    })
    return Object.values(map).sort((a, b) => b.count - a.count)
  },
}
