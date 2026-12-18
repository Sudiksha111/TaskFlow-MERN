import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import Avatar from '../components/Avatar.jsx';
import Input from '../components/Input.jsx';
import Button from '../components/Button.jsx';
import {
  AlertTriangleIcon,
  CheckIcon,
  LockIcon,
  LogOutIcon,
  MailIcon,
  ShieldIcon,
  UserIcon,
} from '../components/Icons.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { userService } from '../services/userService.js';
import { getApiError } from '../services/api.js';
import { formatDate } from '../utils/format.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const INITIAL_PASSWORDS = { currentPassword: '', newPassword: '', confirmPassword: '' };

function FormAlert({ message }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
    >
      <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0" />
      <p>{message}</p>
    </div>
  );
}

export default function Profile() {
  const { user, updateUser, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [profileAlert, setProfileAlert] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwords, setPasswords] = useState(INITIAL_PASSWORDS);
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordAlert, setPasswordAlert] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const handleProfileChange = (field) => (event) => {
    const { value } = event.target;
    setProfileForm((current) => ({ ...current, [field]: value }));
    setProfileErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
    setProfileAlert('');
  };

  const handleProfileSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = {};
    const name = profileForm.name.trim();
    const email = profileForm.email.trim();

    if (!name) nextErrors.name = 'Name is required';
    else if (name.length < 2) nextErrors.name = 'Name must be at least 2 characters';
    else if (name.length > 60) nextErrors.name = 'Name cannot exceed 60 characters';

    if (!email) nextErrors.email = 'Email is required';
    else if (!EMAIL_PATTERN.test(email)) nextErrors.email = 'Enter a valid email address';

    if (Object.keys(nextErrors).length > 0) {
      setProfileErrors(nextErrors);
      return;
    }

    // Only send the fields that actually changed.
    const payload = {};
    if (name !== user.name) payload.name = name;
    if (email.toLowerCase() !== user.email) payload.email = email.toLowerCase();

    if (Object.keys(payload).length === 0) {
      toast.info('You have no unsaved profile changes');
      return;
    }

    setSavingProfile(true);
    setProfileAlert('');

    try {
      const updatedUser = await userService.updateProfile(payload);
      updateUser(updatedUser);
      setProfileForm({ name: updatedUser.name, email: updatedUser.email });
      toast.success('Profile updated successfully');
    } catch (error) {
      const apiError = getApiError(error);

      if (apiError.details) {
        setProfileErrors(
          apiError.details.reduce((acc, detail) => {
            acc[detail.field] = detail.message;
            return acc;
          }, {})
        );
      }
      setProfileAlert(apiError.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = (field) => (event) => {
    const { value } = event.target;
    setPasswords((current) => ({ ...current, [field]: value }));
    setPasswordErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
    setPasswordAlert('');
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = {};
    if (!passwords.currentPassword) {
      nextErrors.currentPassword = 'Current password is required';
    }
    if (!passwords.newPassword) {
      nextErrors.newPassword = 'New password is required';
    } else if (passwords.newPassword.length < 6) {
      nextErrors.newPassword = 'New password must be at least 6 characters';
    } else if (passwords.newPassword.length > 72) {
      nextErrors.newPassword = 'New password cannot exceed 72 characters';
    } else if (passwords.newPassword === passwords.currentPassword) {
      nextErrors.newPassword = 'New password must be different from the current one';
    }
    if (!passwords.confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your new password';
    } else if (passwords.confirmPassword !== passwords.newPassword) {
      nextErrors.confirmPassword = 'Passwords do not match';
    }

    if (Object.keys(nextErrors).length > 0) {
      setPasswordErrors(nextErrors);
      return;
    }

    setSavingPassword(true);
    setPasswordAlert('');

    try {
      await userService.changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      toast.success('Password changed successfully');
      setPasswords(INITIAL_PASSWORDS);
      setPasswordErrors({});
    } catch (error) {
      const apiError = getApiError(error);

      if (apiError.details) {
        setPasswordErrors(
          apiError.details.reduce((acc, detail) => {
            acc[detail.field] = detail.message;
            return acc;
          }, {})
        );
      }
      setPasswordAlert(apiError.message);
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('You have been logged out');
    navigate('/login', { replace: true });
  };

  return (
    <>
      <PageHeader
        title="Profile & Settings"
        subtitle="Manage your personal information and account security."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Profile information */}
        <div className="lg:col-span-2">
          <section className="card overflow-hidden">
            <div className="flex flex-col gap-4 border-b border-slate-100 bg-gradient-to-r from-indigo-50/80 via-white to-white px-6 py-6 sm:flex-row sm:items-center">
              <Avatar name={user?.name} size="lg" />
              <div className="min-w-0">
                <h2 className="truncate text-lg font-semibold text-slate-900">{user?.name}</h2>
                <p className="truncate text-sm text-slate-500">{user?.email}</p>
                <p className="mt-1 text-xs text-slate-400">
                  Member since {formatDate(user?.createdAt)}
                </p>
              </div>
            </div>

            <form onSubmit={handleProfileSubmit} noValidate className="space-y-5 px-6 py-6">
              <FormAlert message={profileAlert} />

              <div className="grid gap-5 sm:grid-cols-2">
                <Input
                  label="Full name"
                  name="name"
                  icon={UserIcon}
                  value={profileForm.name}
                  onChange={handleProfileChange('name')}
                  error={profileErrors.name}
                  autoComplete="name"
                  maxLength={60}
                />
                <Input
                  label="Email address"
                  name="email"
                  type="email"
                  icon={MailIcon}
                  value={profileForm.email}
                  onChange={handleProfileChange('email')}
                  error={profileErrors.email}
                  autoComplete="email"
                  maxLength={120}
                />
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-5">
                <p className="hidden text-xs text-slate-500 sm:block">
                  Your email is used to sign in to TaskFlow.
                </p>
                <Button
                  type="submit"
                  loading={savingProfile}
                  icon={CheckIcon}
                  className="ml-auto"
                >
                  Save changes
                </Button>
              </div>
            </form>
          </section>
        </div>

        {/* Security + session */}
        <div className="space-y-6">
          <section className="card p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <ShieldIcon className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Change password</h2>
                <p className="text-xs text-slate-500">Use at least 6 characters.</p>
              </div>
            </div>

            <form onSubmit={handlePasswordSubmit} noValidate className="mt-5 space-y-4">
              <FormAlert message={passwordAlert} />

              <Input
                label="Current password"
                name="currentPassword"
                type="password"
                icon={LockIcon}
                placeholder="Enter current password"
                autoComplete="current-password"
                value={passwords.currentPassword}
                onChange={handlePasswordChange('currentPassword')}
                error={passwordErrors.currentPassword}
              />
              <Input
                label="New password"
                name="newPassword"
                type="password"
                icon={LockIcon}
                placeholder="Enter new password"
                autoComplete="new-password"
                value={passwords.newPassword}
                onChange={handlePasswordChange('newPassword')}
                error={passwordErrors.newPassword}
              />
              <Input
                label="Confirm new password"
                name="confirmPassword"
                type="password"
                icon={LockIcon}
                placeholder="Re-enter new password"
                autoComplete="new-password"
                value={passwords.confirmPassword}
                onChange={handlePasswordChange('confirmPassword')}
                error={passwordErrors.confirmPassword}
              />

              <Button type="submit" loading={savingPassword} className="w-full">
                Update password
              </Button>
            </form>
          </section>

          <section className="card p-6">
            <h2 className="text-sm font-semibold text-slate-900">Session</h2>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              Signed in as <span className="font-medium text-slate-700">{user?.email}</span>. Logging
              out clears the session on this device.
            </p>
            <Button
              variant="secondary"
              icon={LogOutIcon}
              onClick={handleLogout}
              className="mt-4 w-full border-rose-100 text-rose-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
            >
              Log out
            </Button>
          </section>
        </div>
      </div>
    </>
  );
}
