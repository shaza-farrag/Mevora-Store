import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  Camera,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Phone,
  Plus,
  Trash2,
  User,
} from "lucide-react";
import { useAuth } from "../context/useAuth";
import api from "../api/axios";

const EMPTY_ADDR = { country: "", city: "", street: "", building: "", postalCode: "" };

const cardCls =
  "rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900";
const inputCls =
  "h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white";
const primaryBtn =
  "rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 inline-flex items-center justify-center gap-2";
const outlineBtn =
  "rounded-xl border border-indigo-200 px-5 py-2 text-sm font-semibold text-indigo-600 hover:bg-indigo-50 dark:border-indigo-800 dark:text-indigo-400 dark:hover:bg-indigo-950/50";
const cancelBtn =
  "rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300";

function Profile() {
  const navigate = useNavigate();
  const { user, loading: authLoading, LogoutUser, refreshSession } = useAuth();
  const fileInputRef = useRef(null);

  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [editing, setEditing] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [addrForm, setAddrForm] = useState(EMPTY_ADDR);
  const [addingAddr, setAddingAddr] = useState(false);
  const [deletingAddrId, setDeletingAddrId] = useState(null);

  const [passOpen, setPassOpen] = useState(false);
  const [changingPass, setChangingPass] = useState(false);
  const [passForm, setPassForm] = useState({ current: "", next: "", confirm: "" });

  // رفع وتحديث صورة البروفايل
  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      return toast.error("Please select a valid image file");
    }

    if (file.size > 5 * 1024 * 1024) {
      return toast.error("Image size must be less than 5MB");
    }

    const formData = new FormData();
    // تأكدي من اسم الحقل في الباك إند (غالباً avatar أو image)
    formData.append("avatar", file);

    setUploadingAvatar(true);
    try {
      await api.put("/users/profile/avatar", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      await refreshSession();
      toast.success("Profile picture updated");
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Failed to upload profile picture"
      );
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await api.put("/users/profile", {
        name: editForm.name.trim() || user?.name,
        email: editForm.email.trim() || user?.email,
        phone: editForm.phone.trim(),
      });
      await refreshSession();
      setEditing(false);
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update profile");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!addrForm.country.trim() || !addrForm.city.trim() || !addrForm.street.trim()) {
      return toast.error("Country, City, and Street are required");
    }

    setAddingAddr(true);
    try {
      await api.post("/users/addresses", addrForm);
      await refreshSession();
      setAddrForm(EMPTY_ADDR);
      toast.success("Address added");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to add address");
    } finally {
      setAddingAddr(false);
    }
  };

  const handleDeleteAddress = async (id) => {
    setDeletingAddrId(id);
    try {
      await api.delete(`/users/addresses/${id}`);
      await refreshSession();
      toast.success("Address deleted");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to delete address");
    } finally {
      setDeletingAddrId(null);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passForm.next.length < 6) {
      return toast.error("Password must be at least 6 characters");
    }
    if (passForm.next !== passForm.confirm) {
      return toast.error("Passwords do not match");
    }

    setChangingPass(true);
    try {
      await api.put("/auth/change-password", {
        currentPassword: passForm.current,
        newPassword: passForm.next,
      });
      setPassForm({ current: "", next: "", confirm: "" });
      setPassOpen(false);
      toast.success("Password changed successfully");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to change password");
    } finally {
      setChangingPass(false);
    }
  };

  const handleLogout = async () => {
    try {
      await LogoutUser();
      toast.info("Logged out");
      navigate("/login");
    } catch {
      toast.error("Failed to logout");
    }
  };

  if (authLoading || !user) {
    return (
      <div className="mx-auto w-full max-w-2xl animate-pulse space-y-6 px-4 py-8">
        <div className={`${cardCls} space-y-4`}>
          <div className="h-20 w-20 rounded-full bg-slate-200 dark:bg-slate-800" />
          <div className="h-6 w-40 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 w-56 rounded bg-slate-100 dark:bg-slate-800/60" />
          <div className="h-10 w-32 rounded-xl bg-slate-200 dark:bg-slate-800" />
        </div>
        <div className={`${cardCls} h-64`} />
      </div>
    );
  }

  const addresses = user.addresses || [];
  const avatarUrl =
    typeof user.avatar === "string"
      ? user.avatar
      : user.avatar?.url || user.image || user.profilePicture;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6 px-4 py-8">
      {/* User Card */}
      <section className={cardCls}>
        {!editing ? (
          <div>
            {/* Avatar + Upload Button */}
            <div className="relative mb-4 inline-block">
              <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-indigo-100 bg-indigo-50 text-indigo-600 dark:border-indigo-900/60 dark:bg-indigo-950/60 dark:text-indigo-400">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={user.name || "User"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User size={36} />
                )}
              </div>

              <button
                type="button"
                disabled={uploadingAvatar}
                onClick={() => fileInputRef.current?.click()}
                title="Change profile picture"
                aria-label="Change profile picture"
                className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full bg-indigo-600 text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:opacity-60"
              >
                {uploadingAvatar ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Camera className="h-3.5 w-3.5" />
                )}
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </div>

            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              {user.name || "User"}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">{user.email}</p>
            <p className="mt-1 text-xs font-semibold capitalize text-indigo-600 dark:text-indigo-400">
              {user.role || "Customer"}
            </p>
            <div className="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-2.5">
                <Mail size={16} className="text-slate-400" />
                <span>{user.email}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone size={16} className="text-slate-400" />
                <span>{user.phone || "Not provided"}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditForm({
                  name: user.name || "",
                  email: user.email || "",
                  phone: user.phone || "",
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
              <button type="submit" disabled={savingProfile} className={primaryBtn}>
                {savingProfile && <Loader2 className="h-4 w-4 animate-spin" />}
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

        {addresses.length === 0 ? (
          <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">No addresses yet.</p>
        ) : (
          <div className="mb-4 space-y-2.5">
            {addresses.map((addr) => {
              const addrId = addr._id || addr.id;
              return (
                <div
                  key={addrId}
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
                    disabled={deletingAddrId === addrId}
                    onClick={() => handleDeleteAddress(addrId)}
                    className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:opacity-50 dark:hover:bg-red-950/40"
                  >
                    {deletingAddrId === addrId ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Trash2 size={16} />
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <form onSubmit={handleAddAddress} className="space-y-3">
          {["country", "city", "street", "building", "postalCode"].map((field) => (
            <input
              key={field}
              type="text"
              placeholder={
                field === "postalCode" ? "Postal code" : field[0].toUpperCase() + field.slice(1)
              }
              value={addrForm[field]}
              onChange={(e) => setAddrForm({ ...addrForm, [field]: e.target.value })}
              className={inputCls}
            />
          ))}
          <button type="submit" disabled={addingAddr} className={`py-2.5 ${primaryBtn}`}>
            {addingAddr ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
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
              <button type="submit" disabled={changingPass} className={primaryBtn}>
                {changingPass && <Loader2 className="h-4 w-4 animate-spin" />}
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