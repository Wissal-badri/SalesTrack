import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import dashboardService from '../services/dashboardService';
import StatCard from '../components/StatCard';
import { 
  Users, 
  CalendarCheck, 
  CircleDollarSign, 
  ShoppingBag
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
  Cell
} from 'recharts';

const ClockWidget = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const timeString = time.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  const dateString = time.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div className="premium-card" style={{ 
      padding: '1.25rem 2rem',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-end',
      justifyContent: 'center',
      minWidth: '220px',
      background: 'rgba(20, 34, 51, 0.4)'
    }}>
      <div style={{
        fontSize: '2.5rem',
        fontWeight: 300,
        color: '#fff',
        fontFamily: 'var(--font-heading)',
        lineHeight: 1,
        letterSpacing: '0.05em'
      }}>
        {timeString}
      </div>
      <div style={{ color: 'var(--color-gold)', fontSize: '0.875rem', marginTop: '0.5rem', textTransform: 'capitalize', letterSpacing: '0.05em' }}>
        {dateString}
      </div>
    </div>
  );
};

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
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
        <div style={{ color: 'var(--color-gold)', fontSize: '1.25rem', fontFamily: 'var(--font-heading)' }}>Chargement des données...</div>
      </div>
    );
  }

  const kpis = stats?.kpis || { activeClients: 0, totalClients: 0, totalVisits: 0, totalOrders: 0, totalRevenue: 0 };
  const charts = stats?.charts || { monthlyRevenue: [], visitsOutcome: [], clientCategories: [] };

  const PIE_COLORS = ['#d4af37', '#8b9eb3', '#ffffff', '#3b82f6', '#10b981'];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ color: '#fff', letterSpacing: '-0.02em', fontSize: '2.5rem' }}>Tableau de Bord</h1>
          <p className="page-subtitle" style={{ margin: 0, color: 'var(--color-gold)' }}>
            {user.role === 'COMMERCIAL' 
              ? `Aperçu de vos performances, ${user.firstName}.` 
              : `Supervision globale de l'équipe.`
            }
          </p>
        </div>
        <ClockWidget />
      </div>

      {/* KPI Stats Grid */}
      <div className="stats-grid">
        <StatCard 
          title="Clients Actifs" 
          value={`${kpis.activeClients}`}
          icon={Users}
          description={`${kpis.totalClients} clients au total`}
        />
        <StatCard 
          title="Revenu Total" 
          value={`${kpis.totalRevenue.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`}
          icon={CircleDollarSign}
          description="Chiffre d'affaires validé"
          highlight={true}
        />
        <StatCard 
          title="Visites Enregistrées" 
          value={kpis.totalVisits}
          icon={CalendarCheck}
          description="Rendez-vous clients"
        />
        <StatCard 
          title="Commandes" 
          value={kpis.totalOrders}
          icon={ShoppingBag}
          description="Devis et commandes"
        />
      </div>

      {/* Graphs Layout */}
      <div className="dashboard-layout">
        {/* Revenue Area Chart */}
        <div className="premium-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', minHeight: '380px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '1.125rem', color: '#fff' }}>Évolution des Revenus</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-gold)', border: '1px solid var(--color-gold)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>6 Derniers Mois</span>
          </div>
          
          <div style={{ flexGrow: 1, width: '100%', minHeight: '300px', marginTop: '1rem' }}>
            {charts.monthlyRevenue.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={charts.monthlyRevenue} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-gold)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="var(--color-gold)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}€`} />
                  <Tooltip 
                    contentStyle={{ 
                      background: 'rgba(14, 24, 38, 0.95)', 
                      borderColor: 'var(--color-gold)',
                      borderRadius: 'var(--radius-sm)',
                      color: '#fff',
                      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5)'
                    }} 
                  />
                  <Area type="monotone" dataKey="revenue" stroke="var(--color-gold)" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" name="Revenu (€)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                Aucune donnée de revenu.
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Category Pie Chart */}
        <div className="premium-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', minHeight: '380px' }}>
          <h3 style={{ fontSize: '1.125rem', color: '#fff' }}>Répartition des Clients</h3>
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
                        paddingAngle={2}
                        dataKey="count"
                        nameKey="category"
                        stroke="rgba(14, 24, 38, 1)"
                        strokeWidth={2}
                      >
                        {charts.clientCategories.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ 
                          background: 'rgba(14, 24, 38, 0.95)', 
                          borderColor: 'var(--color-gold)',
                          borderRadius: 'var(--radius-sm)'
                        }} 
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                {/* Legend list */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.5rem', fontSize: '0.8125rem', marginTop: '1rem' }}>
                  {charts.clientCategories.map((item, index) => (
                    <div key={item.category} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: PIE_COLORS[index % PIE_COLORS.length] }} />
                        <span style={{ color: 'var(--text-muted)' }}>{item.category}</span>
                      </div>
                      <span style={{ color: '#fff', fontWeight: 600 }}>{item.count}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', textAlign: 'center' }}>
                Aucun client assigné.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
