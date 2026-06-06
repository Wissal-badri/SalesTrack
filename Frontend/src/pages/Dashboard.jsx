import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import dashboardService from '../services/dashboardService';
import StatCard from '../components/StatCard';
import { 
  Users, 
  CalendarCheck, 
  TrendingUp, 
  CircleDollarSign, 
  ShoppingBag,
  BellRing
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await dashboardService.getDashboardStats();
        setStats(data);
      } catch (error) {
        console.error('Failed to load dashboard metrics:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div>
        <h1>Dashboard</h1>
        <p className="page-subtitle">Overview of sales performance</p>
        <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: 'hsl(var(--text-muted))' }}>
          Loading stats...
        </div>
      </div>
    );
  }

  const kpis = stats?.kpis || { activeClients: 0, totalClients: 0, totalVisits: 0, totalOrders: 0, totalRevenue: 0 };
  const charts = stats?.charts || { monthlyRevenue: [], visitsOutcome: [], clientCategories: [] };

  const COLORS = ['hsl(var(--primary))', 'hsl(var(--secondary))', 'hsl(var(--color-success))', 'hsl(var(--color-warning))', 'hsl(var(--color-danger))'];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
        <h1>Dashboard</h1>
        <span className="badge badge-info">Role: {user.role}</span>
      </div>
      <p className="page-subtitle">
        {user.role === 'COMMERCIAL' 
          ? `Welcome back, ${user.firstName}. Tracking your personal targets.` 
          : user.role === 'MANAGER' 
            ? `Supervising team statistics for Manager: ${user.firstName}.`
            : 'Company-wide global executive dashboard.'
        }
      </p>

      {/* KPI Stats Grid */}
      <div className="stats-grid">
        <StatCard 
          title="Active Clients" 
          value={`${kpis.activeClients} / ${kpis.totalClients}`}
          icon={Users}
          description="Clients in active relations"
          trend={`${kpis.totalClients ? Math.round((kpis.activeClients / kpis.totalClients) * 100) : 0}% Active`}
          trendType="up"
        />
        <StatCard 
          title="Total Revenue" 
          value={`${kpis.totalRevenue.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`}
          icon={CircleDollarSign}
          description="Validated/processed deals"
          trend="Aggregated earnings"
          trendType="up"
        />
        <StatCard 
          title="Logged Visits" 
          value={kpis.totalVisits}
          icon={CalendarCheck}
          description="Client meetings logged"
          trend="Interactions logged"
        />
        <StatCard 
          title="Total Orders" 
          value={kpis.totalOrders}
          icon={ShoppingBag}
          description="Total quotes & orders"
          trend="Conversion pipeline"
        />
      </div>

      {/* Graphs Layout */}
      <div className="dashboard-layout">
        {/* Revenue Area Chart */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', minHeight: '380px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '1.125rem' }}>Revenue Trends</h3>
            <span style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))' }}>Last 6 Months</span>
          </div>
          
          <div style={{ flexGrow: 1, width: '100%', minHeight: '300px' }}>
            {charts.monthlyRevenue.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={charts.monthlyRevenue} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="hsl(var(--border-color) / 0.5)" strokeDasharray="3 3" />
                  <XAxis dataKey="month" stroke="hsl(var(--text-muted))" fontSize={11} />
                  <YAxis stroke="hsl(var(--text-muted))" fontSize={11} />
                  <Tooltip 
                    contentStyle={{ 
                      background: 'hsl(var(--bg-card))', 
                      borderColor: 'hsl(var(--border-color))',
                      borderRadius: 'var(--radius-sm)',
                      color: 'hsl(var(--text-main))'
                    }} 
                  />
                  <Area type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" name="Revenue (€)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'hsl(var(--text-muted))' }}>
                No revenue data recorded yet.
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Category Pie Chart */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', minHeight: '380px' }}>
          <h3 style={{ fontSize: '1.125rem' }}>Client Categories</h3>
          <div style={{ flexGrow: 1, width: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            {charts.clientCategories.length > 0 ? (
              <>
                <div style={{ height: '220px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={charts.clientCategories}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="count"
                        nameKey="category"
                      >
                        {charts.clientCategories.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ 
                          background: 'hsl(var(--bg-card))', 
                          borderColor: 'hsl(var(--border-color))',
                          borderRadius: 'var(--radius-sm)'
                        }} 
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                {/* Legend list */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', fontSize: '0.75rem', marginTop: '1rem' }}>
                  {charts.clientCategories.map((item, index) => (
                    <div key={item.category} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: COLORS[index % COLORS.length] }} />
                      <span style={{ color: 'hsl(var(--text-muted))' }}>{item.category}: {item.count}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'hsl(var(--text-muted))', textAlign: 'center' }}>
                No clients added to categories yet.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Extra widgets */}
      <div className="glass-card" style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <BellRing size={18} style={{ color: 'hsl(var(--secondary))' }} />
          <h3 style={{ fontSize: '1.125rem' }}>Team Guidelines & Goals</h3>
        </div>
        <p style={{ color: 'hsl(var(--text-muted))', fontSize: '0.9375rem' }}>
          Verify active prospects regularly. Keep client visit reports updated to enable accurate revenue projections. All finalized quotes must be shifted to the <strong>validé</strong> status for processing.
        </p>
      </div>
    </div>
  );
};

export default Dashboard;
