import React, { useState, useEffect } from 'react';
import { useVault } from '../store/VaultContext';
import CyberGlobe from './CyberGlobe';
import { 
  Activity, ShieldAlert, Lock, User, LayoutDashboard, Zap, ShieldCheck, 
  FileText, Users, Key, Webhook, Settings, HardDrive, Search, Bell, 
  AlertTriangle, Monitor, Power, CheckCircle
} from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function Dashboard() {
  const { secureFetch, theme, setTheme, initiatePanic } = useVault();
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState({ totalAttempts: 0, totalBlocks: 0, totalFails: 0 });
  const [geoPoints, setGeoPoints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/logs');
        if (!response.ok) throw new Error('Failed to fetch security logs');
        const data = await response.json();
        setLogs(data.securityEvents || []);
        setStats(data.stats || { totalAttempts: 0, totalBlocks: 0, totalFails: 0 });
        setGeoPoints(data.geoPoints || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
    const interval = setInterval(fetchLogs, 10000);
    return () => clearInterval(interval);
  }, []);

  if (loading) return <div style={styles.loadingContainer}>INITIALIZING_SOC_CORE...</div>;

  return (
    <div style={styles.appContainer}>
      {/* 1. Sidebar */}
      <aside style={styles.sidebar}>
        <div style={styles.logoContainer}>
          <div style={styles.logoBox}>
            <ShieldAlert size={24} color="#00ff9f" />
          </div>
          <div>
            <div style={styles.logoText}>NEMESIS-X</div>
            <div style={styles.logoSubtext}>ENTERPRISE SOC PLATFORM</div>
          </div>
        </div>

        <nav style={styles.nav}>
          <NavItem icon={<LayoutDashboard size={18} />} label="Dashboard" active />
          <NavItem icon={<Users size={18} />} label="Sessions" />
          <NavItem icon={<Zap size={18} />} label="Threat Monitor" />
          <NavItem icon={<FileText size={18} />} label="Logs & Audit" />
          <NavItem icon={<User size={18} />} label="Users" />
          <NavItem icon={<Key size={18} />} label="Roles & Permissions" />
          <NavItem icon={<ShieldCheck size={18} />} label="Anomaly Detection" />
          <NavItem icon={<Webhook size={18} />} label="Webhooks" />
          <NavItem icon={<HardDrive size={18} />} label="System Health" />
          <NavItem icon={<Settings size={18} />} label="Settings" />
        </nav>

        <div style={styles.sidebarFooter}>
          <div style={styles.statusBox}>
            <ShieldCheck size={20} color="#4ade80" />
            <div>
              <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)' }}>SYSTEM STATUS</div>
              <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#4ade80' }}>PROTECTED</div>
            </div>
          </div>
          <div style={styles.userProfileMini}>
            <div style={styles.avatarMini}><User size={16} /></div>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 'bold' }}>Super Admin</div>
              <div style={{ fontSize: '10px', color: '#4ade80' }}>● ONLINE</div>
            </div>
          </div>
        </div>
      </aside>

      {/* 2. Main Content */}
      <main style={styles.mainContent}>
        {/* Header */}
        <header style={styles.header}>
          <div>
            <h1 style={styles.pageTitle}>Dashboard</h1>
            <p style={styles.pageSubtitle}>Real-time overview of your security environment</p>
          </div>
          <div style={styles.headerActions}>
            <div style={styles.searchBar}>
              <Search size={16} color="rgba(255,255,255,0.3)" />
              <input type="text" placeholder="Search anything... (CTRL /)" style={styles.searchInput} />
            </div>
            <div style={styles.iconCircle}><Bell size={18} /></div>
            <div style={styles.userHeader}>
              <div style={styles.avatarMini}><User size={16} /></div>
              <div>
                <div style={{ fontSize: '12px', fontWeight: 'bold' }}>Super Admin</div>
                <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)' }}>Administrator</div>
              </div>
            </div>
          </div>
        </header>

        {/* Top Grid: Stats + Panic */}
        <div style={styles.topGrid}>
          <StatCard label="TOTAL LOGINS" value={stats.totalAttempts} trend="+18.2%" color="#00ff9f" icon={<Users size={18} />} />
          <StatCard label="FAILED ATTEMPTS" value={stats.totalFails} trend="+24.6%" color="#ef4444" icon={<Lock size={18} />} />
          <StatCard label="ACTIVE SESSIONS" value="248" trend="+6.4%" color="#facc15" icon={<Monitor size={18} />} />
          <StatCard label="BLOCKED IPs" value={stats.totalBlocks} trend="+15.3%" color="#ef4444" icon={<ShieldAlert size={18} />} />
          
          <div style={styles.panicContainer}>
            <button style={styles.panicButton} onClick={initiatePanic}>
              <AlertTriangle size={16} /> PANIC MODE
            </button>
            <div style={styles.riskCard}>
              <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)' }}>RISK SCORE</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '4px' }}>
                <span style={{ fontSize: '24px', fontWeight: '900' }}>72</span>
                <div style={styles.riskGauge} />
              </div>
              <span style={{ fontSize: '10px', color: '#ef4444', fontWeight: 'bold' }}>High Risk</span>
            </div>
          </div>
        </div>

        {/* Middle Grid: Feed + Analytics + Map */}
        <div style={styles.middleGrid}>
          <div style={styles.feedCard}>
            <div style={styles.sectionHeader}>
              <div style={styles.pulseRed} />
              <span style={styles.sectionTitle}>LIVE ATTACK FEED</span>
            </div>
            <div style={styles.feedList}>
              {logs.slice(0, 5).map((log, i) => (
                <div key={i} style={styles.feedItem}>
                  <span style={styles.feedTime}>{new Date(log.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit', second:'2-digit'})}</span>
                  <div style={styles.feedIcon}><ShieldAlert size={12} color={log.status === 'FAIL' ? '#ef4444' : '#facc15'} /></div>
                  <span style={styles.feedText}>{log.status === 'FAIL' ? 'Failed login attempt' : 'Anomalous behavior'}</span>
                  <span style={styles.feedIp}>{log.ip_address}</span>
                  <span style={{ ...styles.badge, color: log.status === 'FAIL' ? '#ef4444' : '#facc15', backgroundColor: log.status === 'FAIL' ? 'rgba(239,68,68,0.1)' : 'rgba(250,204,21,0.1)' }}>
                    {log.status}
                  </span>
                </div>
              ))}
            </div>
            <div style={styles.viewMore}>View all events →</div>
          </div>

          <div style={styles.analyticsCard}>
            <span style={styles.sectionTitle}>SECURITY ANALYTICS</span>
            <div style={{ display: 'flex', height: '180px', marginTop: '1rem' }}>
              <div style={{ flex: 1 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={[{v:10}, {v:30}, {v:25}, {v:45}, {v:35}, {v:55}]}>
                    <Area type="monotone" dataKey="v" stroke="#00ff9f" fill="rgba(0,255,159,0.1)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div style={styles.donutContainer}>
                <ResponsiveContainer width="100%" height={100}>
                  <PieChart>
                    <Pie data={[{v:75, c:'#4ade80'}, {v:25, c:'#ef4444'}]} innerRadius={35} outerRadius={45} dataKey="v">
                      {[{v:75, c:'#4ade80'}, {v:25, c:'#ef4444'}].map((e, i) => <Cell key={i} fill={e.c} />)}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ textAlign: 'center', marginTop: '-10px' }}>
                  <div style={{ fontSize: '18px', fontWeight: 'bold' }}>25%</div>
                  <div style={{ fontSize: '8px', color: 'rgba(255,255,255,0.4)' }}>Success Rate</div>
                </div>
              </div>
            </div>
          </div>

          <div style={styles.mapCard}>
            <span style={styles.sectionTitle}>THREAT MAP</span>
            <div style={{ height: '200px' }}>
              <CyberGlobe attacks={geoPoints} />
            </div>
          </div>
        </div>

        {/* Bottom Grid: Sessions + Health */}
        <div style={styles.bottomGrid}>
          <div style={styles.sessionsCard}>
            <span style={styles.sectionTitle}>ACTIVE SESSIONS</span>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th>USER</th>
                  <th>IP ADDRESS</th>
                  <th>LOCATION</th>
                  <th>DEVICE</th>
                  <th>RISK</th>
                  <th>LAST ACTIVE</th>
                  <th>ACTION</th>
                </tr>
              </thead>
              <tbody>
                {logs.slice(0, 5).map((log, i) => (
                  <tr key={i}>
                    <td><span style={{ color: '#00ff9f' }}>user_{i}@nemesis.local</span></td>
                    <td style={styles.mono}>{log.ip_address}</td>
                    <td>🇮🇳 Mumbai, India</td>
                    <td style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)' }}>Windows 11 / Chrome</td>
                    <td><span style={{ ...styles.badge, color: '#ef4444', backgroundColor: 'rgba(239,68,68,0.1)' }}>HIGH</span></td>
                    <td style={styles.mono}>10:24:53</td>
                    <td><button style={styles.terminateBtn}>Terminate</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={styles.healthCard}>
            <span style={styles.sectionTitle}>SYSTEM HEALTH</span>
            <div style={styles.healthList}>
              <HealthItem name="PostgreSQL" />
              <HealthItem name="Redis" />
              <HealthItem name="WebSocket" />
              <HealthItem name="API Server" />
              <div style={{ marginTop: '1rem' }}>
                <UsageBar label="Disk Usage" value="42%" color="#4ade80" />
                <UsageBar label="Memory Usage" value="58%" color="#00ff9f" />
                <UsageBar label="CPU Usage" value="34%" color="#00ff9f" />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function NavItem({ icon, label, active }) {
  return (
    <div style={{ ...styles.navItem, ...(active ? styles.navItemActive : {}) }}>
      {icon} <span>{label}</span>
    </div>
  );
}

function StatCard({ label, value, trend, color, icon }) {
  return (
    <div style={{ ...styles.statCard, borderLeft: `3px solid ${color}` }}>
      <div style={styles.statHeader}>
        <div>
          <div style={styles.statLabel}>{label}</div>
          <div style={styles.statValue}>{value.toLocaleString()}</div>
          <div style={{ fontSize: '10px', color: color }}>{trend} from last 24h</div>
        </div>
        <div style={{ ...styles.statIconBox, backgroundColor: `${color}15` }}>
          {React.cloneElement(icon, { color })}
        </div>
      </div>
      <div style={{ height: '30px', marginTop: '10px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={[{v:10}, {v:15}, {v:12}, {v:20}, {v:18}, {v:25}]}>
            <Area type="monotone" dataKey="v" stroke={color} fill={`${color}10`} strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function HealthItem({ name }) {
  return (
    <div style={styles.healthItem}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <div style={styles.dotGreen} />
        <span style={{ fontSize: '11px' }}>{name}</span>
      </div>
      <span style={{ fontSize: '10px', color: '#4ade80' }}>● Healthy</span>
    </div>
  );
}

function UsageBar({ label, value, color }) {
  return (
    <div style={{ marginBottom: '10px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', marginBottom: '4px', color: 'rgba(255,255,255,0.4)' }}>
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <div style={styles.barBg}>
        <div style={{ ...styles.barFill, width: value, backgroundColor: color }} />
      </div>
    </div>
  );
}

const styles = {
  appContainer: {
    display: 'flex',
    minHeight: '100vh',
    backgroundColor: '#050505',
    color: '#ffffff',
    fontFamily: '"Inter", sans-serif',
  },
  sidebar: {
    width: '260px',
    backgroundColor: '#000000',
    borderRight: '1px solid rgba(255,255,255,0.05)',
    padding: '2rem 1.5rem',
    display: 'flex',
    flexDirection: 'column',
    position: 'sticky',
    top: 0,
    height: '100vh',
  },
  logoContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '3rem',
  },
  logoBox: {
    padding: '8px',
    backgroundColor: 'rgba(0, 255, 159, 0.1)',
    borderRadius: '8px',
  },
  logoText: { fontSize: '18px', fontWeight: '900', letterSpacing: '-0.5px' },
  logoSubtext: { fontSize: '8px', color: '#00ff9f', fontWeight: 'bold', letterSpacing: '1px' },
  nav: { display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '10px 12px',
    borderRadius: '8px',
    fontSize: '13px',
    color: 'rgba(255,255,255,0.5)',
    cursor: 'pointer',
    transition: '0.2s',
  },
  navItemActive: {
    backgroundColor: 'rgba(0, 255, 159, 0.1)',
    color: '#00ff9f',
    fontWeight: 'bold',
  },
  sidebarFooter: { marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' },
  statusBox: {
    padding: '12px',
    backgroundColor: 'rgba(74, 222, 128, 0.05)',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    border: '1px solid rgba(74, 222, 128, 0.1)',
  },
  userProfileMini: { display: 'flex', alignItems: 'center', gap: '10px' },
  avatarMini: {
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    backgroundColor: '#1e293b',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainContent: { flex: 1, padding: '2rem 3rem', overflowY: 'auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' },
  pageTitle: { fontSize: '24px', fontWeight: 'bold', margin: 0 },
  pageSubtitle: { fontSize: '12px', color: 'rgba(255,255,255,0.4)', margin: '4px 0 0 0' },
  headerActions: { display: 'flex', alignItems: 'center', gap: '1rem' },
  searchBar: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.05)',
    borderRadius: '10px',
    padding: '8px 16px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    width: '280px',
  },
  searchInput: { background: 'none', border: 'none', color: 'white', fontSize: '12px', outline: 'none', width: '100%' },
  iconCircle: {
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    backgroundColor: 'rgba(255,255,255,0.03)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'rgba(255,255,255,0.4)',
  },
  userHeader: { display: 'flex', alignItems: 'center', gap: '12px', paddingLeft: '1rem', borderLeft: '1px solid rgba(255,255,255,0.1)' },
  topGrid: { display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '1.5rem', marginBottom: '2rem' },
  statCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    borderRadius: '12px',
    padding: '1.25rem',
  },
  statHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' },
  statLabel: { fontSize: '10px', fontWeight: 'bold', color: 'rgba(255,255,255,0.4)', letterSpacing: '0.5px' },
  statValue: { fontSize: '24px', fontWeight: '900', margin: '4px 0' },
  statIconBox: { padding: '8px', borderRadius: '8px' },
  panicContainer: { display: 'flex', flexDirection: 'column', gap: '8px' },
  panicButton: {
    backgroundColor: '#ef4444',
    color: 'white',
    border: 'none',
    padding: '10px',
    borderRadius: '10px',
    fontSize: '11px',
    fontWeight: 'bold',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    cursor: 'pointer',
  },
  riskCard: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    border: '1px solid rgba(255,255,255,0.05)',
    borderRadius: '10px',
    padding: '8px 12px',
  },
  riskGauge: { width: '40px', height: '4px', backgroundColor: '#ef4444', borderRadius: '2px' },
  middleGrid: { display: 'grid', gridTemplateColumns: '1fr 1.5fr 1fr', gap: '1.5rem', marginBottom: '2rem' },
  feedCard: { backgroundColor: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '12px', padding: '1.5rem' },
  sectionHeader: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1.25rem' },
  pulseRed: { width: '8px', height: '8px', backgroundColor: '#ef4444', borderRadius: '50%', boxShadow: '0 0 10px #ef4444' },
  sectionTitle: { fontSize: '12px', fontWeight: 'bold', color: 'rgba(255,255,255,0.4)', letterSpacing: '1px' },
  feedList: { display: 'flex', flexDirection: 'column', gap: '12px' },
  feedItem: { display: 'flex', alignItems: 'center', gap: '10px', fontSize: '10px', padding: '8px', backgroundColor: 'rgba(255,255,255,0.01)', borderRadius: '8px' },
  feedTime: { color: 'rgba(255,255,255,0.2)', fontFamily: 'monospace' },
  feedText: { flex: 1 },
  feedIp: { color: 'rgba(255,255,255,0.3)', fontFamily: 'monospace' },
  badge: { padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold' },
  viewMore: { marginTop: '1.5rem', fontSize: '11px', color: 'rgba(255,255,255,0.3)', cursor: 'pointer' },
  analyticsCard: { backgroundColor: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '12px', padding: '1.5rem' },
  donutContainer: { width: '120px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' },
  mapCard: { backgroundColor: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '12px', padding: '1.5rem' },
  bottomGrid: { display: 'grid', gridTemplateColumns: '2.5fr 1fr', gap: '1.5rem' },
  sessionsCard: { backgroundColor: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '12px', padding: '1.5rem' },
  table: { width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '12px' },
  mono: { fontFamily: 'monospace', fontSize: '11px' },
  terminateBtn: { backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '4px 10px', borderRadius: '6px', fontSize: '10px', cursor: 'pointer' },
  healthCard: { backgroundColor: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '12px', padding: '1.5rem' },
  healthList: { display: 'flex', flexDirection: 'column', gap: '10px' },
  healthItem: { display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.03)' },
  dotGreen: { width: '6px', height: '6px', backgroundColor: '#4ade80', borderRadius: '50%' },
  barBg: { height: '4px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '2px' },
  barFill: { height: '100%', borderRadius: '2px' },
  loadingContainer: { height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#050505', color: '#00ff9f', fontFamily: 'monospace' }
};
