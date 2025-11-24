import { useEffect, useState } from 'react';
import type { FormEvent, JSX } from 'react';
import type { Book } from '../types/api';
import * as api from '../api/client';
import { useAuth } from '../auth/AuthContext';

export function BooksPage(): JSX.Element {
  const { accessToken } = useAuth();
  const [books, setBooks] = useState<Book[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingBookId, setEditingBookId] = useState<number | null>(null);

  const [newTitle, setNewTitle] = useState('');
  const [newAuthor, setNewAuthor] = useState('');
  const [newYear, setNewYear] = useState<number | ''>('');

  async function loadBooks(): Promise<void> {
    setLoading(true);
    setError(null);
    try {
      const result = await api.fetchBooks({ q, page: 1, limit: 20 });
      setBooks(result.items);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error';
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadBooks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSearch(e: FormEvent): Promise<void> {
    e.preventDefault();
    await loadBooks();
  }

  async function handleCreateBook(e: FormEvent): Promise<void> {
    e.preventDefault();
    if (!newTitle || !newAuthor || !newYear) return;
    try {
      await api.createBook({
        title: newTitle,
        author: newAuthor,
        publishedYear: Number(newYear),
      });
      setNewTitle('');
      setNewAuthor('');
      setNewYear('');
      await loadBooks();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error';
      setError(message);
    }
  }

  async function handleDelete(id: number): Promise<void> {
    if (!confirm('¿Eliminar este libro?')) return;
    try {
      await api.deleteBook(id);
      await loadBooks();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error';
      setError(message);
    }
  }

  async function handleCreateOrUpdateBook(e: FormEvent): Promise<void> {
    e.preventDefault();
    if (!newTitle || !newAuthor || !newYear) return;

    try {
      if (editingBookId) {
        await api.updateBook(editingBookId, {
          title: newTitle,
          author: newAuthor,
          publishedYear: Number(newYear),
        });
      } else {
        await api.createBook({
          title: newTitle,
          author: newAuthor,
          publishedYear: Number(newYear),
        });
      }

      setNewTitle('');
      setNewAuthor('');
      setNewYear('');
      setEditingBookId(null);

      await loadBooks();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error';
      setError(message);
    }
  }

  function handleStartEdit(book: Book): void {
    setEditingBookId(book.id);
    setNewTitle(book.title);
    setNewAuthor(book.author);
    setNewYear(book.publishedYear);
  }

  function handleCancelEdit(): void {
    setEditingBookId(null);
    setNewTitle('');
    setNewAuthor('');
    setNewYear('');
  }

  async function handleReserve(bookId: number): Promise<void> {
    try {
      await api.createReservation(bookId);
      alert('Reserva creada');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error';
      setError(message);
    }
  }

  async function handleLoan(bookId: number): Promise<void> {
    try {
      await api.createLoan(bookId);
      alert('Préstamo creado');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error';
      setError(message);
    }
  }


  return (
    <div className='card'>
      <h1>Libros</h1>

      <form onSubmit={handleSearch} style={{ marginBottom: '1rem' }}>
        <input
          type="text"
          placeholder="Buscar por título o autor"
          value={q}
          onChange={e => setQ(e.target.value)}
          style={{ marginRight: '0.5rem' }}
        />
        <button type="submit">Buscar</button>
      </form>

      {accessToken && (
        <div
          style={{
            border: '1px solid #ccc',
            padding: '1rem',
            marginBottom: '1rem',
          }}
        >
          <h2>{editingBookId ? 'Editar libro' : 'Crear libro'}</h2>
          <form onSubmit={handleCreateOrUpdateBook}>
            <div>
              <input
                type="text"
                placeholder="Título"
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
              />
            </div>
            <div>
              <input
                type="text"
                placeholder="Autor"
                value={newAuthor}
                onChange={e => setNewAuthor(e.target.value)}
              />
            </div>
            <div>
              <input
                type="number"
                placeholder="Año publicación"
                value={newYear}
                onChange={e =>
                  setNewYear(e.target.value ? Number(e.target.value) : '')
                }
              />
            </div>
            <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.5rem' }}>
              <button type="submit">
                {editingBookId ? 'Guardar cambios' : 'Guardar'}
              </button>
              {editingBookId && (
                <button type="button" onClick={handleCancelEdit}>
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </div>
      )}


      {loading && <div>Cargando...</div>}
      {error && <div className="text-error">{error}</div>}

      <ul>
        {books.map(book => (
          <li key={book.id}>
            <span>
              <strong>{book.title}</strong> – {book.author} ({book.publishedYear}){' '}
              [{book.status}]
            </span>
            {accessToken && (
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="button" onClick={() => handleStartEdit(book)}>
                  Editar
                </button>
                <button type="button" onClick={() => handleDelete(book.id)}>
                  Eliminar
                </button>
                <button type="button" onClick={() => handleReserve(book.id)}>
                  Reservar
                </button>
                <button type="button" onClick={() => handleLoan(book.id)}>
                  Prestar
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
