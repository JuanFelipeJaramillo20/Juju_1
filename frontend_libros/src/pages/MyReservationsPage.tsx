import { useEffect, useState, type JSX } from 'react';
import type { ReservationWithBook } from '../types/api';
import * as api from '../api/client';

export function MyReservationsPage(): JSX.Element {
  const [reservations, setReservations] = useState<ReservationWithBook[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadReservations(): Promise<void> {
    setLoading(true);
    setError(null);
    try {
      const data = await api.fetchMyReservations();
      setReservations(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error';
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadReservations();
  }, []);

  async function handleCancel(reservationId: number): Promise<void> {
    if (!confirm('¿Cancelar esta reserva?')) return;
    try {
      await api.cancelReservation(reservationId);
      await loadReservations();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error';
      setError(message);
    }
  }

  return (
    <div className='card'>
      <h1>Mis reservas</h1>
      {loading && <div>Cargando...</div>}
      {error && <div style={{ color: 'red' }}>{error}</div>}
      <ul>
        {reservations.map(r => (
          <li key={r.id} style={{ marginBottom: '0.5rem' }}>
            <strong>{r.bookTitle}</strong> – {r.bookAuthor}{' '}
            ({r.status})
            {r.status === 'ACTIVE' && (
              <button
                type="button"
                onClick={() => handleCancel(r.id)}
                style={{ marginLeft: '0.5rem' }}
              >
                Cancelar
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
