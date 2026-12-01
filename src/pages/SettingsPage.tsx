import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import API from "../api/axios";
import { useAuth } from "../Context/useAuth";
import type { ThemePreference } from "../Context/themeCore";
import { useTheme } from "../Context/useTheme";
import { getApiErrorMessage } from "../utils/apiError";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Layout from "../components/Layout";

const SettingsPage = () => {
  const { user, refreshUser, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name ?? "");
  const [profileError, setProfileError] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);

  useEffect(() => setName(user?.name ?? ""), [user?.name]);

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedName = name.trim();
    if (normalizedName.length < 2 || normalizedName.length > 80) {
      setProfileError("Name must be between 2 and 80 characters.");
      return;
    }

    setProfileError("");
    setProfileSaving(true);
    try {
      await API.patch("/auth/profile", { name: normalizedName });
      await refreshUser();
      toast.success("Profile updated");
    } catch (error: unknown) {
      setProfileError(getApiErrorMessage(error, "Could not update profile."));
    } finally {
      setProfileSaving(false);
    }
  };

  const savePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordError("");
    if (!currentPassword) {
      setPasswordError("Enter your current password.");
      return;
    }
    if (newPassword.length < 6 || new TextEncoder().encode(newPassword).length > 72) {
      setPasswordError("New password must be at least 6 characters and no more than 72 bytes.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("The new passwords do not match.");
      return;
    }

    setPasswordSaving(true);
    try {
      await API.patch("/auth/password", { currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success("Password changed");
    } catch (error: unknown) {
      setPasswordError(getApiErrorMessage(error, "Could not change password."));
    } finally {
      setPasswordSaving(false);
    }
  };

  const signOutThisDevice = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <Layout>
      <div className="mx-auto max-w-4xl space-y-8">
        <header>
          <p className="text-xs uppercase tracking-[0.3em] text-[rgb(var(--text-2))]">Your account</p>
          <h1 className="mt-2 text-3xl font-semibold text-[rgb(var(--text-1))]">Settings</h1>
          <p className="mt-2 text-sm text-[rgb(var(--text-2))]">Manage your profile, password, and appearance.</p>
        </header>

        <Card className="p-6">
          <h2 className="text-lg font-semibold text-[rgb(var(--text-1))]">Profile</h2>
          <p className="mt-1 text-sm text-[rgb(var(--text-2))]">Update the name shown on your account.</p>
          <form onSubmit={saveProfile} className="mt-5 max-w-xl space-y-4">
            <label className="block space-y-1 text-sm font-medium text-[rgb(var(--text-2))]">
              Name
              <Input value={name} onChange={(event) => setName(event.target.value)} maxLength={80} autoComplete="name" required />
            </label>
            <label className="block space-y-1 text-sm font-medium text-[rgb(var(--text-2))]">
              Email
              <Input value={user?.email ?? ""} readOnly aria-readonly="true" />
              <span className="block text-xs font-normal">Email changes are not available.</span>
            </label>
            {profileError && <p role="alert" className="text-sm text-[rgb(var(--danger))]">{profileError}</p>}
            <Button type="submit" disabled={profileSaving || !name.trim()}>
              {profileSaving ? "Saving..." : "Save profile"}
            </Button>
          </form>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-semibold text-[rgb(var(--text-1))]">Password</h2>
          <p className="mt-1 text-sm text-[rgb(var(--text-2))]">Confirm your current password before choosing a new one.</p>
          <form onSubmit={savePassword} className="mt-5 max-w-xl space-y-4">
            <label className="block space-y-1 text-sm font-medium text-[rgb(var(--text-2))]">
              Current password
              <Input type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} autoComplete="current-password" required />
            </label>
            <label className="block space-y-1 text-sm font-medium text-[rgb(var(--text-2))]">
              New password
              <Input type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} autoComplete="new-password" minLength={6} maxLength={72} required />
            </label>
            <label className="block space-y-1 text-sm font-medium text-[rgb(var(--text-2))]">
              Confirm new password
              <Input type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} autoComplete="new-password" minLength={6} maxLength={72} required />
            </label>
            {passwordError && <p role="alert" className="text-sm text-[rgb(var(--danger))]">{passwordError}</p>}
            <Button type="submit" disabled={passwordSaving || !currentPassword || !newPassword || !confirmPassword}>
              {passwordSaving ? "Changing..." : "Change password"}
            </Button>
          </form>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-semibold text-[rgb(var(--text-1))]">Appearance</h2>
          <p className="mt-1 text-sm text-[rgb(var(--text-2))]">Choose a theme for the entire application.</p>
          <label className="mt-5 block max-w-sm space-y-1 text-sm font-medium text-[rgb(var(--text-2))]">
            Theme
            <select
              value={theme}
              onChange={(event) => setTheme(event.target.value as ThemePreference)}
              className="h-11 w-full rounded-xl border border-[rgb(var(--stroke-1))] bg-[rgb(var(--surface-1))] px-4 text-sm text-[rgb(var(--text-1))] outline-none focus:border-[rgb(var(--brand-2))] focus:ring-2 focus:ring-[rgba(56,116,255,0.2)]"
            >
              <option value="system">Use device setting</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </label>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-semibold text-[rgb(var(--text-1))]">Account security</h2>
          <p className="mt-1 max-w-2xl text-sm text-[rgb(var(--text-2))]">
            Your sign-in uses an HttpOnly cookie in this browser. You can end this browser session here; other-device session management is not available.
          </p>
          <Button type="button" variant="outline" className="mt-5" onClick={signOutThisDevice}>
            Sign out this device
          </Button>
        </Card>
      </div>
    </Layout>
  );
};

export default SettingsPage;
