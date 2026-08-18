import { useEffect, useState } from "react";
import { FaUserPlus, FaUserShield, FaTimes } from "react-icons/fa";

import { getUsers, createUser, updateUser } from "../../api/users";

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const [editForm, setEditForm] = useState({
    email: "",
    role: "staff",
    is_active: true,
  });

  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    role: "staff",
  });

  const openEditModal = (user) => {
    setEditingUser(user);

    setEditForm({
      email: user.email || "",
      role: user.role,
      is_active: user.is_active,
    });

    setShowModal(true);
  };

  const handleEditUser = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      await updateUser(editingUser.id, editForm);

      setShowModal(false);
      setEditingUser(null);

      await loadUsers();
    } catch (err) {
      const data = err.response?.data;

      if (data && typeof data === "object") {
        const firstError = Object.values(data).flat().join(" ");

        setError(firstError || "Failed to update user.");
      } else {
        setError("Failed to update user.");
      }
    } finally {
      setSaving(false);
    }
  };

  const [creating, setCreating] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleCreateUser = async (event) => {
    event.preventDefault();

    try {
      setCreating(true);
      setError("");

      await createUser(formData);

      setFormData({
        username: "",
        email: "",
        password: "",
        role: "staff",
      });

      setShowModal(false);

      await loadUsers();
    } catch (err) {
      const data = err.response?.data;

      if (data && typeof data === "object") {
        const firstError = Object.values(data).flat().join(" ");

        setError(firstError || "Failed to create user.");
      } else {
        setError("Failed to create user.");
      }
    } finally {
      setCreating(false);
    }
  };

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getUsers();

      setUsers(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to load users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const toggleUserStatus = async (user) => {
    try {
      await updateUser(user.id, {
        email: user.email,
        role: user.role,
        is_active: !user.is_active,
      });

      await loadUsers();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to update user.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-100 flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-medium text-slate-500">Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Users
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage your business users and staff.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingUser(null);
            setFormData({
              username: "",
              email: "",
              password: "",
              role: "staff",
            });
            setShowModal(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 active:bg-blue-800 transition duration-150 shadow-sm shadow-blue-500/20"
        >
          <FaUserPlus className="text-base" />
          <span>Add User</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200/80 text-rose-700 text-sm font-medium flex items-center gap-2">
          <span>{error}</span>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
        <div className="overflow-x-auto min-w-full">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/80">
                <th className="px-6 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Role
                </th>
                <th className="px-6 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">
                  Action
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {users.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-12 text-center text-slate-500 text-sm"
                  >
                    No users found.
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr
                    key={user.id}
                    className="hover:bg-slate-50/60 transition duration-150"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                          <FaUserShield className="text-lg" />
                        </div>

                        <div>
                          <p className="font-semibold text-slate-900 leading-tight text-sm">
                            {user.username}
                          </p>
                          <p className="text-xs text-slate-400 mt-0.5">
                            ID #{user.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                      {user.email || (
                        <span className="text-slate-400 italic">No email</span>
                      )}
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-700 capitalize border border-slate-200/60">
                        {user.role}
                      </span>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                          user.is_active
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                            : "bg-rose-50 text-rose-700 border border-rose-200/60"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            user.is_active ? "bg-emerald-500" : "bg-rose-500"
                          }`}
                        />
                        {user.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-3">
                        <button
                          onClick={() => openEditModal(user)}
                          className="text-sm font-semibold text-blue-600 hover:text-blue-700 transition duration-150"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => toggleUserStatus(user)}
                          className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition duration-150"
                        >
                          {user.is_active ? "Deactivate" : "Activate"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">

          <div
            onClick={() => setShowModal(false)}
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm transition-opacity"
          />

          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl z-10 my-8 overflow-hidden border border-slate-100">

            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingUser ? "Edit User" : "Add New User"}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {editingUser
                    ? "Update this user's account details."
                    : "Create a new staff or owner account."}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
              >
                <FaTimes className="text-sm" />
              </button>
            </div>


            <form
              onSubmit={editingUser ? handleEditUser : handleCreateUser}
              className="p-6 space-y-4"
            >

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Username
                </label>
                <input
                  type="text"
                  name="username"
                  value={editingUser ? editingUser.username : formData.username}
                  onChange={editingUser ? undefined : handleChange}
                  disabled={!!editingUser}
                  required
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50 text-slate-800 disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
                  placeholder="Enter username"
                />
              </div>


              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={editingUser ? editForm.email : formData.email}
                  onChange={(event) => {
                    if (editingUser) {
                      setEditForm({
                        ...editForm,
                        email: event.target.value,
                      });
                    } else {
                      handleChange(event);
                    }
                  }}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
                  placeholder="Enter email"
                />
              </div>


              {!editingUser && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Password
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    minLength={8}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
                    placeholder="Minimum 8 characters"
                  />
                </div>
              )}


              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Role
                </label>
                <select
                  name="role"
                  value={editingUser ? editForm.role : formData.role}
                  onChange={(event) => {
                    if (editingUser) {
                      setEditForm({
                        ...editForm,
                        role: event.target.value,
                      });
                    } else {
                      handleChange(event);
                    }
                  }}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
                >
                  <option value="staff">Staff</option>
                  <option value="owner">Owner</option>
                </select>
              </div>


              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition duration-150"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={editingUser ? saving : creating}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition duration-150 shadow-sm shadow-blue-500/20"
                >
                  {editingUser
                    ? saving
                      ? "Saving..."
                      : "Save Changes"
                    : creating
                      ? "Creating..."
                      : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;
