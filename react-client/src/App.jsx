import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

const API = "http://127.0.0.1:8000/api";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || null);
  const [user, setUser] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [form, setForm] = useState({ description: "", amount: "", date: "" });
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  const [authForm, setAuthForm] = useState({ name: "", email: "", password: "" });
  const [authMode, setAuthMode] = useState("login");
  const [loading, setLoading] = useState(false);

  // ============================
  // 🔐 REGISTER
  // ============================
  const handleRegister = async () => {
    if (!authForm.name || !authForm.email || !authForm.password) {
      return alert("Semua field wajib diisi!");
    }
    setLoading(true);
    try {
      const res = await fetch(`${API}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: authForm.name,
          email: authForm.email,
          password: authForm.password,
          password_confirmation: authForm.password, // wajib untuk Laravel
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Register gagal!");
      alert("✅ Registrasi berhasil! Silakan login.");
      setAuthMode("login");
      setAuthForm({ name: "", email: "", password: "" });
    } catch (err) {
      alert("❌ " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // ============================
  // 🔐 LOGIN
  // ============================
  const handleLogin = async () => {
    if (!authForm.email || !authForm.password) {
      return alert("Email dan password wajib diisi!");
    }
    setLoading(true);
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: authForm.email,
          password: authForm.password,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Login gagal!");
      const token = data.data?.token;
      if (token) {
        localStorage.setItem("token", token);
        setToken(token);
        fetchUser(token);
        fetchExpenses(token);
        alert("✅ Login berhasil!");
      }
    } catch (err) {
      alert("❌ " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // ============================
  // 🚪 LOGOUT
  // ============================
  const handleLogout = async () => {
    if (!token) return;
    try {
      await fetch(`${API}/auth/logout`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch {}
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    setExpenses([]);
  };

  // ============================
  // 👤 FETCH USER
  // ============================
  const fetchUser = async (tkn = token) => {
    if (!tkn) return;
    try {
      const res = await fetch(`${API}/auth/me`, {
        headers: { Authorization: `Bearer ${tkn}` },
      });
      const data = await res.json();
      if (res.ok) setUser(data.data || data.user || data);
    } catch (err) {
      console.error("Fetch user error:", err);
    }
  };

  // ============================
  // 💰 CRUD EXPENSES
  // ============================
  const fetchExpenses = async (tkn = token) => {
    if (!tkn) return;
    try {
      const res = await fetch(`${API}/expenses`, {
        headers: { Authorization: `Bearer ${tkn}` },
      });
      const data = await res.json();
      if (res.ok) setExpenses(data.data || data || []);
    } catch (err) {
      console.error("Fetch expenses error:", err);
    }
  };

  const handleAdd = async () => {
    if (!form.description || !form.amount || !form.date) {
      return alert("Isi semua field!");
    }
    try {
      const res = await fetch(`${API}/expenses`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Gagal menambahkan data!");
      alert("✅ Data berhasil ditambahkan!");
      setForm({ description: "", amount: "", date: "" });
      fetchExpenses();
    } catch (err) {
      alert("❌ " + err.message);
    }
  };

  const handleEdit = (exp) => {
    setIsEditing(true);
    setEditId(exp.id);
    setForm({ description: exp.description, amount: exp.amount, date: exp.date });
  };

  const handleUpdate = async () => {
    try {
      const res = await fetch(`${API}/expenses/${editId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Gagal update data!");
      alert("✅ Data berhasil diperbarui!");
      setIsEditing(false);
      setForm({ description: "", amount: "", date: "" });
      fetchExpenses();
    } catch (err) {
      alert("❌ " + err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Yakin mau hapus data ini?")) return;
    try {
      const res = await fetch(`${API}/expenses/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Gagal hapus data!");
      alert("🗑️ Data dihapus!");
      fetchExpenses();
    } catch (err) {
      alert("❌ " + err.message);
    }
  };

  // ============================
  // 🧠 useEffect
  // ============================
  useEffect(() => {
    if (token) {
      fetchUser();
      fetchExpenses();
    }
  }, [token]);

  // ============================
  // 🧩 UI
  // ============================
  return (
    <div className="container mt-5">
      <div className="card shadow p-4">
        <h2 className="text-center mb-4">💸 Aplikasi Pengeluaran</h2>

        {!token ? (
          <div>
            <h5 className="text-center mb-3">
              {authMode === "login" ? "Login" : "Register"}
            </h5>

            {authMode === "register" && (
              <input
                className="form-control mb-2"
                placeholder="Nama"
                value={authForm.name}
                onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
              />
            )}
            <input
              className="form-control mb-2"
              placeholder="Email"
              value={authForm.email}
              onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
            />
            <input
              className="form-control mb-3"
              type="password"
              placeholder="Password"
              value={authForm.password}
              onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
            />

            {authMode === "login" ? (
              <button className="btn btn-primary w-100" onClick={handleLogin} disabled={loading}>
                {loading ? "..." : "Login"}
              </button>
            ) : (
              <button className="btn btn-success w-100" onClick={handleRegister} disabled={loading}>
                {loading ? "..." : "Register"}
              </button>
            )}

            <p className="text-center mt-3">
              {authMode === "login" ? (
                <>
                  Belum punya akun?{" "}
                  <button className="btn btn-link p-0" onClick={() => setAuthMode("register")}>
                    Register
                  </button>
                </>
              ) : (
                <>
                  Sudah punya akun?{" "}
                  <button className="btn btn-link p-0" onClick={() => setAuthMode("login")}>
                    Login
                  </button>
                </>
              )}
            </p>
          </div>
        ) : (
          <>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h5>Halo, {user?.name || "User"} 👋</h5>
                <p className="text-muted mb-0">{user?.email}</p>
              </div>
              <button className="btn btn-danger" onClick={handleLogout}>
                Logout
              </button>
            </div>

            <div className="card p-3 mb-3">
              <h5>{isEditing ? "✏️ Edit" : "➕ Tambah"} Pengeluaran</h5>
              <input
                className="form-control my-2"
                placeholder="Deskripsi"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
              <input
                className="form-control my-2"
                placeholder="Jumlah"
                type="number"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
              />
              <input
                className="form-control my-2"
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />

              {isEditing ? (
                <>
                  <button className="btn btn-warning me-2" onClick={handleUpdate}>
                    Update
                  </button>
                  <button className="btn btn-secondary" onClick={() => { setIsEditing(false); setForm({ description: "", amount: "", date: "" }); }}>
                    Batal
                  </button>
                </>
              ) : (
                <button className="btn btn-success" onClick={handleAdd}>
                  Simpan
                </button>
              )}
            </div>

            <table className="table table-bordered table-striped">
              <thead className="table-dark">
                <tr>
                  <th>ID</th>
                  <th>Deskripsi</th>
                  <th>Jumlah</th>
                  <th>Tanggal</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {expenses.length > 0 ? (
                  expenses.map((exp) => (
                    <tr key={exp.id}>
                      <td>{exp.id}</td>
                      <td>{exp.description}</td>
                      <td>Rp {parseInt(exp.amount).toLocaleString()}</td>
                      <td>{exp.date}</td>
                      <td>
                        <button className="btn btn-sm btn-warning me-2" onClick={() => handleEdit(exp)}>
                          Edit
                        </button>
                        <button className="btn btn-sm btn-danger" onClick={() => handleDelete(exp.id)}>
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="text-center">
                      Belum ada data.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </>
        )}
      </div>
    </div>
  );
}
