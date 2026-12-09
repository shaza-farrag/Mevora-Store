import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Lock, LogOut, Mail, MapPin, Phone, Plus, Trash2, User } from "lucide-react";

const EMPTY_ADDR = { country: "", city: "", street: "", building: "", postalCode: "" };
const DEFAULT_USER = {
  name: "User",
  email: "user@example.com",
  phone: "Not provided",
  role: "Customer",
  addresses: [],
};

const cardCls =
  "rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900";
const inputCls =
  "h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white";
const primaryBtn =
  "rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700";
const outlineBtn =
  "rounded-xl border border-indigo-200 px-5 py-2 text-sm font-semibold text-indigo-600 hover:bg-indigo-50 dark:border-indigo-800 dark:text-indigo-400 dark:hover:bg-indigo-950/50";
const cancelBtn =
  "rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300";

function Profile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(
    () => JSON.parse(localStorage.getItem("currentUser") || "null") || DEFAULT_USER
  );
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: profile.name,
    email: profile.email,
    phone: profile.phone,
  });
  const [addrForm, setAddrForm] = useState(EMPTY_ADDR);
  const [passOpen, setPassOpen] = useState(false);
  const [passForm, setPassForm] = useState({ current: "", next: "", confirm: "" });

  const saveProfile = (updated) => {
    setProfile(updated);
    localStorage.setItem("currentUser", JSON.stringify(updated));
    const users = JSON.parse(localStorage.getItem("users") || "[]");
    localStorage.setItem(
      "users",
      JSON.stringify(
        users.map((u) =>
          u.email.toLowerCase() === updated.email.toLowerCase() ? { ...u, ...updated } : u
        )
      )
    );
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    saveProfile({
      ...profile,
      name: editForm.name.trim() || profile.name,
      email: editForm.email.trim() || profile.email,
      phone: editForm.phone.trim() || "Not provided",
    });
    setEditing(false);
    toast.success("Profile updated");
  };

  const handleAddAddress = (e) => {
    e.preventDefault();
    if (!addrForm.country.trim() || !addrForm.city.trim() || !addrForm.street.trim()) {
      return toast.error("Country, City, and Street are required");
    }
    saveProfile({
      ...profile,
      addresses: [...(profile.addresses || []), { id: Date.now().toString(), ...addrForm }],
    });
    setAddrForm(EMPTY_ADDR);
    toast.success("Address added");
  };

  const handleDeleteAddress = (id) => {
    saveProfile({
      ...profile,
      addresses: (profile.addresses || []).filter((a) => a.id !== id),
    });
    toast.success("Address deleted");
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    if (profile.password && passForm.current !== profile.password) {
      return toast.error("Current password is incorrect");
    }
    if (passForm.next.length < 6) return toast.error("Password must be at least 6 characters");
    if (passForm.next !== passForm.confirm) return toast.error("Passwords do not match");

    saveProfile({ ...profile, password: passForm.next });
    setPassForm({ current: "", next: "", confirm: "" });
    setPassOpen(false);
    toast.success("Password changed successfully");
  };

  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    window.dispatchEvent(new Event("auth-change"));
    toast.info("Logged out");
    navigate("/login");
  };

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6 px-4 py-8">
      {/* User Card */}
      <section className={cardCls}>
        {!editing ? (
          <div>
            <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <User size={36} />
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{profile.name}</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">{profile.email}</p>
            <p className="mt-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              {profile.role}
            </p>
            <div className="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-2.5">
                <Mail size={16} className="text-slate-400" />
                <span>{profile.email}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone size={16} className="text-slate-400" />
                <span>{profile.phone}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditForm({
                  name: profile.name,
                  email: profile.email,
                  phone: profile.phone === "Not provided" ? "" : profile.phone,
                });
                setEditing(true);
              }}
              className={`mt-5 ${outlineBtn}`}
            >
              Edit Profile
            </button>
          </div>
        ) : (
          <form onSubmit={handleSaveEdit} className="space-y-3.5">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Edit Profile</h2>
            <input
              type="text"
              placeholder="Name"
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              className={inputCls}
            />
            <input
              type="email"
              placeholder="Email"
              value={editForm.email}
              onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
              className={inputCls}
            />
            <input
              type="text"
              placeholder="Phone"
              value={editForm.phone}
              onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
              className={inputCls}
            />
            <div className="flex gap-2 pt-1">
              <button type="submit" className={primaryBtn}>
                Save
              </button>
              <button type="button" onClick={() => setEditing(false)} className={cancelBtn}>
                Cancel
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Addresses Card */}
      <section className={cardCls}>
        <div className="mb-4 flex items-center gap-2">
          <MapPin size={20} className="text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Addresses</h2>
        </div>

        {(profile.addresses || []).length === 0 ? (
          <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">No addresses yet.</p>
        ) : (
          <div className="mb-4 space-y-2.5">
            {profile.addresses.map((addr) => (
              <div
                key={addr.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-800/60"
              >
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {addr.country}, {addr.city}
                  </p>
                  <p className="text-slate-600 dark:text-slate-300">
                    {addr.street} {addr.building && `- Bldg ${addr.building}`}{" "}
                    {addr.postalCode && `(${addr.postalCode})`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteAddress(addr.id)}
                  className="rounded-lg p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleAddAddress} className="space-y-3">
          {["country", "city", "street", "building", "postalCode"].map((field) => (
            <input
              key={field}
              type="text"
              placeholder={field === "postalCode" ? "Postal code" : field[0].toUpperCase() + field.slice(1)}
              value={addrForm[field]}
              onChange={(e) => setAddrForm({ ...addrForm, [field]: e.target.value })}
              className={inputCls}
            />
          ))}
          <button
            type="submit"
            className={`inline-flex items-center gap-1.5 py-2.5 ${primaryBtn}`}
          >
            <Plus size={16} />
            <span>Add Address</span>
          </button>
        </form>
      </section>

      {/* Change Password Card */}
      <section className={cardCls}>
        <div className="mb-4 flex items-center gap-2">
          <Lock size={19} className="text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Change Password</h2>
        </div>

        {!passOpen ? (
          <button type="button" onClick={() => setPassOpen(true)} className={outlineBtn}>
            Change Password
          </button>
        ) : (
          <form onSubmit={handleChangePassword} className="space-y-3">
            {[
              { key: "current", placeholder: "Current Password" },
              { key: "next", placeholder: "New Password" },
              { key: "confirm", placeholder: "Confirm Password" },
            ].map((item) => (
              <input
                key={item.key}
                type="password"
                placeholder={item.placeholder}
                required
                value={passForm[item.key]}
                onChange={(e) => setPassForm({ ...passForm, [item.key]: e.target.value })}
                className={inputCls}
              />
            ))}
            <div className="flex gap-2 pt-1">
              <button type="submit" className={primaryBtn}>
                Update
              </button>
              <button type="button" onClick={() => setPassOpen(false)} className={cancelBtn}>
                Cancel
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Logout */}
      <button
        type="button"
        onClick={handleLogout}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-red-600 text-sm font-semibold text-white hover:bg-red-700"
      >
        <LogOut size={18} />
        <span>Logout</span>
      </button>
    </div>
  );
}

export default Profile;
