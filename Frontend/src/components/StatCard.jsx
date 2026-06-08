import React from 'react';

const StatCard = ({ title, value, suffix, icon: Icon, description, trend, trendType = 'neutral', highlight = false }) => {
  const iconColor = highlight ? 'var(--color-gold)' : 'var(--text-muted)';
  const iconBg = highlight ? 'rgba(212, 175, 55, 0.1)' : 'rgba(255, 255, 255, 0.05)';
  const iconBorder = highlight ? 'rgba(212, 175, 55, 0.2)' : 'rgba(255, 255, 255, 0.05)';

  return (
    <div className="premium-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ color: 'var(--text-muted)', fontSize: '0.8125rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {title}
        </span>
        {Icon && (
          <div style={{
            background: iconBg,
            border: `1px solid ${iconBorder}`,
            borderRadius: 'var(--radius-sm)',
            width: '36px',
            height: '36px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: iconColor
          }}>
            <Icon size={18} />
          </div>
        )}
      </div>
      
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.25rem', marginTop: '0.25rem' }}>
        <span style={{ 
          fontSize: '2rem', 
          fontWeight: 800, 
          color: '#fff', 
          fontFamily: 'var(--font-heading)',
          whiteSpace: 'nowrap',
          letterSpacing: '-0.02em'
        }}>
          {value}
        </span>
        {suffix && (
          <span style={{ fontSize: '1.125rem', fontWeight: 600, color: highlight ? 'var(--color-gold)' : 'var(--text-muted)' }}>
            {suffix}
          </span>
        )}
        {trend && (
          <span style={{
            fontSize: '0.75rem',
            fontWeight: 600,
            color: trendType === 'up' ? 'var(--color-success)' : trendType === 'down' ? 'var(--color-danger)' : 'var(--text-muted)'
          }}>
            {trend}
          </span>
        )}
      </div>

      {description && (
        <span style={{ color: 'var(--text-muted)', fontSize: '0.8125rem', marginTop: '0.25rem' }}>
          {description}
        </span>
      )}
    </div>
  );
};

export default StatCard;
