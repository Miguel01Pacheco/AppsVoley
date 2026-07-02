import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const API_URL = 'http://localhost:3001/api';

interface User {
  id: number;
  username: string;
  email: string;
  role: 'admin' | 'viewer';
  active: number;
  created_at: string;
}

interface UserFormData {
  username: string;
  email: string;
  password: string;
  role: 'admin' | 'viewer';
}

const EMPTY_FORM: UserFormData = {
  username: '',
  email: '',
  password: '',
  role: 'viewer',
};

export default function UsersPage() {
  const { token, user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [form, setForm] = useState<UserFormData>(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  const authHeader = { Authorization: `Bearer ${token}` };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/users`, {
        headers: authHeader,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setUsers(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al cargar usuarios');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const openCreate = () => {
    setEditingUser(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setShowModal(true);
  };

  const openEdit = (u: User) => {
    setEditingUser(u);
    setForm({ username: u.username, email: u.email, password: '', role: u.role });
    setFormError('');
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingUser(null);
    setForm(EMPTY_FORM);
    setFormError('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);

    try {
      let res: Response;
      const body: Record<string, unknown> = {
        username: form.username,
        email: form.email,
        role: form.role,
      };
      if (form.password) body.password = form.password;

      if (editingUser) {
        res = await fetch(`${API_URL}/users/${editingUser.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', ...authHeader },
          body: JSON.stringify(body),
        });
      } else {
        if (!form.password) {
          setFormError('La contraseña es requerida.');
          setSaving(false);
          return;
        }
        body.password = form.password;
        res = await fetch(`${API_URL}/users`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...authHeader },
          body: JSON.stringify(body),
        });
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      closeModal();
      fetchUsers();
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Error al guardar usuario.');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (u: User) => {
    try {
      await fetch(`${API_URL}/users/${u.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...authHeader },
        body: JSON.stringify({ active: !u.active }),
      });
      fetchUsers();
    } catch {
      // silencioso
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`${API_URL}/users/${id}`, {
        method: 'DELETE',
        headers: authHeader,
      });
      if (!res.ok) {
        const data = await res.json();
        alert(data.error);
        return;
      }
      setDeleteConfirm(null);
      fetchUsers();
    } catch {
      alert('Error al eliminar el usuario.');
    }
  };

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });

  return (
    <div className="users-page">
      {/* Header */}
      <div className="page-header d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="page-title mb-1">
            <span>👥</span> Gestión de Usuarios
          </h1>
          <p className="text-secondary mb-0">Administrá quién puede acceder al sistema</p>
        </div>
        <button id="create-user-btn" className="btn btn-primary d-flex align-items-center gap-2" onClick={openCreate}>
          <span>➕</span> Nuevo Usuario
        </button>
      </div>

      {error && (
        <div className="alert alert-danger">⚠️ {error}</div>
      )}

      {/* Users table */}
      <div className="card">
        <div className="card-body p-0">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status" />
            </div>
          ) : users.length === 0 ? (
            <div className="text-center py-5 text-secondary">
              <div style={{ fontSize: '3rem' }}>👤</div>
              <p className="mt-2">No hay usuarios registrados.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover mb-0" id="users-table">
                <thead>
                  <tr>
                    <th className="px-4 py-3">Usuario</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Rol</th>
                    <th className="px-4 py-3">Estado</th>
                    <th className="px-4 py-3">Creado</th>
                    <th className="px-4 py-3 text-end">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} className={!u.active ? 'opacity-50' : ''}>
                      <td className="px-4 py-3">
                        <div className="d-flex align-items-center gap-2">
                          <div className="user-avatar">
                            {u.username.charAt(0).toUpperCase()}
                          </div>
                          <span className="fw-semibold">
                            {u.username}
                            {currentUser?.id === u.id && (
                              <span className="badge bg-primary ms-2" style={{ fontSize: '0.65rem' }}>Tú</span>
                            )}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-secondary">{u.email}</td>
                      <td className="px-4 py-3">
                        <span className={`badge rounded-pill ${u.role === 'admin' ? 'bg-warning text-dark' : 'bg-secondary'}`}>
                          {u.role === 'admin' ? '⭐ Admin' : '👁️ Viewer'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`badge rounded-pill ${u.active ? 'bg-success' : 'bg-danger'}`}>
                          {u.active ? '● Activo' : '● Inactivo'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-secondary" style={{ fontSize: '0.875rem' }}>
                        {formatDate(u.created_at)}
                      </td>
                      <td className="px-4 py-3 text-end">
                        <div className="d-flex justify-content-end gap-2">
                          <button
                            className="btn btn-sm btn-outline-secondary"
                            title="Editar"
                            onClick={() => openEdit(u)}
                            id={`edit-user-${u.id}`}
                          >
                            ✏️
                          </button>
                          <button
                            className={`btn btn-sm ${u.active ? 'btn-outline-warning' : 'btn-outline-success'}`}
                            title={u.active ? 'Desactivar' : 'Activar'}
                            onClick={() => toggleActive(u)}
                            disabled={currentUser?.id === u.id}
                            id={`toggle-user-${u.id}`}
                          >
                            {u.active ? '⏸️' : '▶️'}
                          </button>
                          {deleteConfirm === u.id ? (
                            <>
                              <button
                                className="btn btn-sm btn-danger"
                                onClick={() => handleDelete(u.id)}
                                id={`confirm-delete-user-${u.id}`}
                              >
                                ✓ Confirmar
                              </button>
                              <button
                                className="btn btn-sm btn-outline-secondary"
                                onClick={() => setDeleteConfirm(null)}
                              >
                                ✕
                              </button>
                            </>
                          ) : (
                            <button
                              className="btn btn-sm btn-outline-danger"
                              title="Eliminar"
                              onClick={() => setDeleteConfirm(u.id)}
                              disabled={currentUser?.id === u.id}
                              id={`delete-user-${u.id}`}
                            >
                              🗑️
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal create/edit */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content-custom" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-custom">
              <h5 className="mb-0">{editingUser ? '✏️ Editar Usuario' : '➕ Nuevo Usuario'}</h5>
              <button className="btn-close-custom" onClick={closeModal}>✕</button>
            </div>
            <form onSubmit={handleSave} id="user-form">
              <div className="modal-body-custom">
                {formError && (
                  <div className="alert alert-danger py-2">⚠️ {formError}</div>
                )}

                <div className="mb-3">
                  <label htmlFor="form-username" className="form-label">Usuario</label>
                  <input
                    id="form-username"
                    type="text"
                    className="form-control bg-dark text-white border-secondary"
                    value={form.username}
                    onChange={(e) => setForm({ ...form, username: e.target.value })}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="form-email" className="form-label">Email</label>
                  <input
                    id="form-email"
                    type="email"
                    className="form-control bg-dark text-white border-secondary"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="form-password" className="form-label">
                    Contraseña {editingUser && <span className="text-secondary">(dejar vacío para no cambiar)</span>}
                  </label>
                  <input
                    id="form-password"
                    type="password"
                    className="form-control bg-dark text-white border-secondary"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder={editingUser ? 'Sin cambios' : 'Mínimo 6 caracteres'}
                    required={!editingUser}
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="form-role" className="form-label">Rol</label>
                  <select
                    id="form-role"
                    className="form-select bg-dark text-white border-secondary"
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value as 'admin' | 'viewer' })}
                  >
                    <option value="viewer">👁️ Viewer – Solo lectura</option>
                    <option value="admin">⭐ Admin – Acceso completo</option>
                  </select>
                </div>
              </div>

              <div className="modal-footer-custom">
                <button type="button" className="btn btn-outline-secondary" onClick={closeModal}>
                  Cancelar
                </button>
                <button
                  id="save-user-btn"
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving ? (
                    <><span className="spinner-border spinner-border-sm me-2" />Guardando...</>
                  ) : (
                    editingUser ? 'Guardar cambios' : 'Crear usuario'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
