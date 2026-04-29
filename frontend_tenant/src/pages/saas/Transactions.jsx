import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../api/axios';
import { CreditCard, ArrowUpRight, ArrowDownRight, Clock } from 'lucide-react';

export default function Transactions() {
  const { data, isLoading } = useQuery({
    queryKey: ['saas-transactions'],
    queryFn: () => api.get('/saas/transactions').then(r => r.data),
  });

  return (
    <div style={{ padding: 40 }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800 }}>Global Transactions</h1>
        <p style={{ color: 'var(--color-text-dim)' }}>Monitor all payments across the entire platform.</p>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Tenant</th>
              <th>Student</th>
              <th>Course</th>
              <th>Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              Array(5).fill(0).map((_, i) => (
                <tr key={i}>
                  <td colSpan="6"><div className="skeleton" style={{ height: 20, margin: '10px 0' }} /></td>
                </tr>
              ))
            ) : (
              data?.transactions?.map(tx => (
                <tr key={tx.id}>
                  <td>
                    <div style={{ fontSize: 14 }}>{new Date(tx.created_at).toLocaleDateString()}</div>
                    <div style={{ fontSize: 12, color: 'var(--color-text-dim)' }}>{new Date(tx.created_at).toLocaleTimeString()}</div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{tx.Tenant?.name}</div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{tx.student?.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--color-text-dim)' }}>{tx.student?.email}</div>
                  </td>
                  <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {tx.course?.title}
                  </td>
                  <td style={{ fontWeight: 700 }}>₹{parseFloat(tx.amount).toLocaleString()}</td>
                  <td>
                    <span className={`badge badge-${tx.status === 'completed' ? 'success' : tx.status === 'pending' ? 'warning' : 'danger'}`}>
                      {tx.status.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))
            )}
            {data?.transactions?.length === 0 && (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '40px 0', color: 'var(--color-text-dim)' }}>
                  No transactions found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
