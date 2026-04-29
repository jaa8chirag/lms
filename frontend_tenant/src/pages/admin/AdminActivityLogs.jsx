import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  History, User, Clock, Monitor, 
  ShieldAlert, LogIn, BookOpen, AlertTriangle 
} from 'lucide-react';
import api from '../../api/axios';

export default function AdminActivityLogs() {
  const { data: logsData, isLoading } = useQuery({
    queryKey: ['admin-activity-logs'],
    queryFn: () => api.get('/admin/activity-logs').then(r => r.data),
    refetchInterval: 10000, // Refresh every 10 seconds for "live" feel
  });

  if (isLoading) return <div style={{ padding: 40, color: 'var(--color-text-dim)' }}>Loading activity logs...</div>;

  const logs = logsData?.logs || [];

  const getActionStyle = (action) => {
    switch (action) {
      case 'TAB_SWITCH': return { color: '#ef4444', icon: ShieldAlert, bg: 'rgba(239, 68, 68, 0.1)', label: 'Potential Cheating' };
      case 'LOGIN': return { color: '#3b82f6', icon: LogIn, bg: 'rgba(59, 130, 246, 0.1)', label: 'User Login' };
      case 'COURSE_UPDATE': return { color: '#10b981', icon: BookOpen, bg: 'rgba(16, 185, 129, 0.1)', label: 'Content Change' };
      default: return { color: 'var(--color-text-dim)', icon: History, bg: 'rgba(255, 255, 255, 0.05)', label: action };
    }
  };

  return (
    <div style={{ padding: 40 }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 32, fontWeight: 900 }}>Activity & Audit Logs</h1>
        <p style={{ color: 'var(--color-text-dim)' }}>Monitor real-time actions and security alerts in your academy.</p>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '16px 24px', background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 10 }}>
           <Activity size={18} color="var(--color-primary)" />
           <span style={{ fontWeight: 700, fontSize: 14 }}>Live Activity Feed</span>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {logs.map((log) => {
            const style = getActionStyle(log.action);
            const Icon = style.icon;
            
            return (
              <div key={log.id} style={{ 
                padding: '20px 24px', borderBottom: '1px solid var(--color-border)', 
                display: 'grid', gridTemplateColumns: '1fr 2fr 1.5fr 1fr', alignItems: 'center', gap: 20
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ padding: 8, borderRadius: 10, background: style.bg, color: style.color }}>
                    <Icon size={18} />
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700 }}>{style.label}</div>
                    <div style={{ fontSize: 11, color: 'var(--color-text-dim)' }}>{log.ip_address}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--color-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700 }}>
                    {log.user?.name[0]}
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{log.user?.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--color-text-dim)' }}>{log.user?.role.replace('_', ' ')}</div>
                  </div>
                </div>

                <div style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
                  {log.action === 'TAB_SWITCH' ? (
                    <span style={{ color: '#ef4444', fontWeight: 600 }}>
                      Switched tab during quiz: <span style={{ opacity: 0.8 }}>{log.details?.lesson_title}</span>
                    </span>
                  ) : (
                    JSON.stringify(log.details) === '{}' ? 'No extra details' : JSON.stringify(log.details)
                  )}
                </div>

                <div style={{ textAlign: 'right', fontSize: 12, color: 'var(--color-text-dim)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 4 }}>
                    <Clock size={12} /> {new Date(log.created_at).toLocaleTimeString()}
                  </div>
                  <div>{new Date(log.created_at).toLocaleDateString()}</div>
                </div>
              </div>
            );
          })}
          
          {logs.length === 0 && (
            <div style={{ padding: 100, textAlign: 'center', color: 'var(--color-text-dim)' }}>
               <History size={48} strokeWidth={1} style={{ marginBottom: 16, opacity: 0.5 }} />
               <p>No activity logs recorded yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Activity({ size, color }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
    </svg>
  );
}
