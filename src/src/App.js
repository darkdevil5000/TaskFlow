import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './index.css';

const API = process.env.REACT_APP_API_URL || '/api';

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('tf_token') || '');
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [view, setView] = useState('login'); // login | register | dashboard | project
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [projectForm, setProjectForm] = useState({ name: '', description: '' });
  const [taskForm, setTaskForm] = useState({ title: '', description: '', dueDate: '', status: 'todo' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const authHeaders = () => ({ Authorization: `Bearer ${token}` });

  useEffect(() => {
    if (token) {
      setView('dashboard');
      fetchProjects();
    }
  }, [token]);

  const fetchProjects = async () => {
    try {
      const res = await axios.get(`${API}/projects`, { headers: authHeaders() });
      setProjects(res.data);
    } catch {
      setError('Failed to load projects');
    }
  };

  const fetchTasks = async (projectId) => {
    try {
      const res = await axios.get(`${API}/tasks/project/${projectId}`, { headers: authHeaders() });
      setTasks(res.data);
    } catch {
      setError('Failed to load tasks');
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const endpoint = view === 'login' ? 'login' : 'register';
      const payload = view === 'login'
        ? { email: form.email, password: form.password }
        : { name: form.name, email: form.email, password: form.password };
      const res = await axios.post(`${API}/auth/${endpoint}`, payload);
      localStorage.setItem('tf_token', res.data.token);
      setToken(res.data.token);
      setUser(res.data.user);
      setView('dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Auth failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('tf_token');
    setToken(''); setUser(null); setProjects([]); setTasks([]);
    setSelectedProject(null); setView('login');
  };

  const handleCreateProject = async (e) => {
    e.preventDefault(); setError('');
    try {
      await axios.post(`${API}/projects`, projectForm, { headers: authHeaders() });
      setProjectForm({ name: '', description: '' });
      fetchProjects();
    } catch { setError('Failed to create project'); }
  };

  const handleSelectProject = (project) => {
    setSelectedProject(project);
    setView('project');
    fetchTasks(project._id);
  };

  const handleCreateTask = async (e) => {
    e.preventDefault(); setError('');
    try {
      await axios.post(`${API}/tasks`, { ...taskForm, project: selectedProject._id }, { headers: authHeaders() });
      setTaskForm({ title: '', description: '', dueDate: '', status: 'todo' });
      fetchTasks(selectedProject._id);
    } catch { setError('Failed to create task'); }
  };

  const handleUpdateTaskStatus = async (task, status) => {
    try {
      await axios.put(`${API}/tasks/${task._id}`, { status }, { headers: authHeaders() });
      fetchTasks(selectedProject._id);
    } catch { setError('Failed to update task'); }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await axios.delete(`${API}/tasks/${taskId}`, { headers: authHeaders() });
      fetchTasks(selectedProject._id);
    } catch { setError('Failed to delete task'); }
  };

  const statusColor = (s) => s === 'done' ? '#22c55e' : s === 'in-progress' ? '#f59e0b' : '#6b7280';

  if (view === 'login' || view === 'register') {
    return (
      <div style={styles.authWrapper}>
        <div style={styles.authCard}>
          <h1 style={styles.logo}>⚡ TaskFlow</h1>
          <p style={styles.tagline}>Manage projects & tasks in one place</p>
          <div style={styles.tabs}>
            <button style={view === 'login' ? styles.activeTab : styles.tab} onClick={() => setView('login')}>Login</button>
            <button style={view === 'register' ? styles.activeTab : styles.tab} onClick={() => setView('register')}>Register</button>
          </div>
          <form onSubmit={handleAuth}>
            {view === 'register' && (
              <input style={styles.input} placeholder="Full Name" value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })} required />
            )}
            <input style={styles.input} type="email" placeholder="Email" value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })} required />
            <input style={styles.input} type="password" placeholder="Password" value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })} required />
            {error && <p style={styles.error}>{error}</p>}
            <button style={styles.btnPrimary} type="submit" disabled={loading}>
              {loading ? 'Please wait...' : view === 'login' ? 'Login' : 'Create Account'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (view === 'project' && selectedProject) {
    return (
      <div style={styles.appWrapper}>
        <nav style={styles.navbar}>
          <span style={styles.logo}>⚡ TaskFlow</span>
          <div>
            <button style={styles.btnSecondary} onClick={() => setView('dashboard')}>← Back</button>
            <button style={styles.btnDanger} onClick={handleLogout}>Logout</button>
          </div>
        </nav>
        <div style={styles.container}>
          <h2 style={{ marginBottom: 8 }}>{selectedProject.name}</h2>
          <p style={{ color: '#6b7280', marginBottom: 24 }}>{selectedProject.description}</p>

          <div style={styles.card}>
            <h3 style={{ marginBottom: 16 }}>Add New Task</h3>
            <form onSubmit={handleCreateTask} style={styles.row}>
              <input style={{ ...styles.input, flex: 2 }} placeholder="Task title" value={taskForm.title}
                onChange={e => setTaskForm({ ...taskForm, title: e.target.value })} required />
              <input style={{ ...styles.input, flex: 2 }} placeholder="Description" value={taskForm.description}
                onChange={e => setTaskForm({ ...taskForm, description: e.target.value })} />
              <input style={{ ...styles.input, flex: 1 }} type="date" value={taskForm.dueDate}
                onChange={e => setTaskForm({ ...taskForm, dueDate: e.target.value })} />
              <button style={{ ...styles.btnPrimary, width: 'auto', padding: '10px 20px' }} type="submit">Add Task</button>
            </form>
            {error && <p style={styles.error}>{error}</p>}
          </div>

          <div style={styles.kanban}>
            {['todo', 'in-progress', 'done'].map(col => (
              <div key={col} style={styles.kanbanCol}>
                <h4 style={{ ...styles.kanbanHeader, borderBottom: `3px solid ${statusColor(col)}` }}>
                  {col === 'todo' ? '📋 To Do' : col === 'in-progress' ? '🔄 In Progress' : '✅ Done'}
                  <span style={{ ...styles.badge, background: statusColor(col) }}>
                    {tasks.filter(t => t.status === col).length}
                  </span>
                </h4>
                {tasks.filter(t => t.status === col).map(task => (
                  <div key={task._id} style={styles.taskCard}>
                    <p style={{ fontWeight: 600, marginBottom: 4 }}>{task.title}</p>
                    {task.description && <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 6 }}>{task.description}</p>}
                    {task.dueDate && <p style={{ fontSize: 12, color: '#ef4444' }}>Due: {new Date(task.dueDate).toLocaleDateString()}</p>}
                    <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                      {col !== 'todo' && <button style={styles.btnSm} onClick={() => handleUpdateTaskStatus(task, 'todo')}>To Do</button>}
                      {col !== 'in-progress' && <button style={{ ...styles.btnSm, background: '#f59e0b' }} onClick={() => handleUpdateTaskStatus(task, 'in-progress')}>In Progress</button>}
                      {col !== 'done' && <button style={{ ...styles.btnSm, background: '#22c55e' }} onClick={() => handleUpdateTaskStatus(task, 'done')}>Done</button>}
                      <button style={{ ...styles.btnSm, background: '#ef4444' }} onClick={() => handleDeleteTask(task._id)}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.appWrapper}>
      <nav style={styles.navbar}>
        <span style={styles.logo}>⚡ TaskFlow</span>
        <button style={styles.btnDanger} onClick={handleLogout}>Logout</button>
      </nav>
      <div style={styles.container}>
        <h2 style={{ marginBottom: 24 }}>My Projects</h2>
        <div style={styles.card}>
          <h3 style={{ marginBottom: 16 }}>Create New Project</h3>
          <form onSubmit={handleCreateProject} style={styles.row}>
            <input style={{ ...styles.input, flex: 2 }} placeholder="Project name" value={projectForm.name}
              onChange={e => setProjectForm({ ...projectForm, name: e.target.value })} required />
            <input style={{ ...styles.input, flex: 3 }} placeholder="Description (optional)" value={projectForm.description}
              onChange={e => setProjectForm({ ...projectForm, description: e.target.value })} />
            <button style={{ ...styles.btnPrimary, width: 'auto', padding: '10px 20px' }} type="submit">Create</button>
          </form>
          {error && <p style={styles.error}>{error}</p>}
        </div>
        <div style={styles.grid}>
          {projects.length === 0
            ? <p style={{ color: '#6b7280' }}>No projects yet. Create one above!</p>
            : projects.map(p => (
              <div key={p._id} style={styles.projectCard} onClick={() => handleSelectProject(p)}>
                <h3 style={{ marginBottom: 8, color: '#4f46e5' }}>{p.name}</h3>
                <p style={{ fontSize: 14, color: '#6b7280' }}>{p.description || 'No description'}</p>
                <p style={{ fontSize: 12, color: '#9ca3af', marginTop: 12 }}>
                  Created: {new Date(p.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))
          }
        </div>
      </div>
    </div>
  );
}

const styles = {
  authWrapper: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)' },
  authCard: { background: '#fff', borderRadius: 16, padding: 40, width: '100%', maxWidth: 420, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' },
  logo: { fontSize: 28, fontWeight: 800, color: '#4f46e5', textAlign: 'center', display: 'block', marginBottom: 6 },
  tagline: { textAlign: 'center', color: '#6b7280', marginBottom: 24 },
  tabs: { display: 'flex', marginBottom: 24, borderRadius: 8, overflow: 'hidden', border: '1px solid #e5e7eb' },
  tab: { flex: 1, padding: '10px', background: '#f9fafb', border: 'none', fontWeight: 500, color: '#6b7280', fontSize: 14 },
  activeTab: { flex: 1, padding: '10px', background: '#4f46e5', border: 'none', fontWeight: 600, color: '#fff', fontSize: 14 },
  input: { width: '100%', padding: '12px 16px', border: '1px solid #e5e7eb', borderRadius: 8, fontSize: 14, marginBottom: 12, outline: 'none' },
  btnPrimary: { width: '100%', padding: '12px', background: '#4f46e5', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, fontSize: 15 },
  btnSecondary: { padding: '8px 16px', background: '#e5e7eb', color: '#374151', border: 'none', borderRadius: 8, fontWeight: 500, marginRight: 8 },
  btnDanger: { padding: '8px 16px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 500 },
  btnSm: { padding: '4px 10px', background: '#6b7280', color: '#fff', border: 'none', borderRadius: 6, fontSize: 12, fontWeight: 500 },
  error: { color: '#ef4444', fontSize: 13, marginBottom: 12, textAlign: 'center' },
  appWrapper: { minHeight: '100vh', background: '#f0f2f5' },
  navbar: { background: '#fff', padding: '16px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' },
  container: { maxWidth: 1200, margin: '0 auto', padding: '32px 24px' },
  card: { background: '#fff', borderRadius: 12, padding: 24, marginBottom: 32, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  row: { display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 20 },
  projectCard: { background: '#fff', borderRadius: 12, padding: 24, cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', transition: 'transform 0.2s', border: '1px solid #e5e7eb' },
  kanban: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20 },
  kanbanCol: { background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  kanbanHeader: { fontSize: 14, fontWeight: 700, marginBottom: 16, paddingBottom: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', textTransform: 'uppercase', letterSpacing: 0.5 },
  badge: { color: '#fff', borderRadius: 20, padding: '2px 8px', fontSize: 12 },
  taskCard: { background: '#f9fafb', borderRadius: 8, padding: 14, marginBottom: 12, border: '1px solid #e5e7eb' },
};

export default App;
