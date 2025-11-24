import { useEffect, useState, type JSX } from 'react';
import type { LoanWithBook } from '../types/api';
import * as api from '../api/client';

export function MyLoansPage(): JSX.Element {
  const [loans, setLoans] = useState<LoanWithBook[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadLoans(): Promise<void> {
    setLoading(true);
    setError(null);
    try {
      const data = await api.fetchMyLoans();
      setLoans(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error';
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadLoans();
  }, []);

  async function handleReturn(loanId: number): Promise<void> {
    if (!confirm('¿Marcar este préstamo como devuelto?')) return;
    try {
      await api.returnLoan(loanId);
      await loadLoans();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error';
      setError(message);
    }
  }

  return (
    <div className='card'>
      <h1>Mis préstamos</h1>
      {loading && <div>Cargando...</div>}
      {error && <div style={{ color: 'red' }}>{error}</div>}
      <ul>
        {loans.map(loan => (
          <li key={loan.id} style={{ marginBottom: '0.5rem' }}>
            <strong>{loan.bookTitle}</strong> – {loan.bookAuthor}{' '}
            ({loan.status})
            {loan.status === 'ACTIVE' && (
              <button
                type="button"
                onClick={() => handleReturn(loan.id)}
                style={{ marginLeft: '0.5rem' }}
              >
                Devolver
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
