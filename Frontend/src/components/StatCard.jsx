import React from 'react';

const StatCard = ({ title, value, icon: Icon, description, trend, trendType = 'neutral' }) => {
  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ color: 'hsl(var(--text-muted))', fontSize: '0.8125rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {title}
        </span>
        {Icon && (
          <div style={{
            background: 'hsl(var(--border-color) / 0.4)',
            border: '1px solid hsl(var(--border-color))',
            borderRadius: 'var(--radius-sm)',
            width: '32px',
            height: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'hsl(var(--primary))'
          }}>
            <Icon size={16} />
          </div>
        )}
      </div>
      
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginTop: '0.25rem' }}>
        <span style={{ fontSize: '1.75rem', fontWeight: 800 }}>{value}</span>
        {trend && (
          <span style={{
            fontSize: '0.75rem',
            fontWeight: 600,
            color: trendType === 'up' ? 'hsl(var(--color-success))' : trendType === 'down' ? 'hsl(var(--color-danger))' : 'hsl(var(--text-muted))'
          }}>
            {trend}
          </span>
        )}
      </div>

      {description && (
        <span style={{ color: 'hsl(var(--text-muted))', fontSize: '0.8125rem', marginTop: '0.25rem' }}>
          {description}
        </span>
      )}
    </div>
  );
};

export default StatCard;
