import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Input from '../components/Input.jsx';
import Button from '../components/Button.jsx';
import { AlertTriangleIcon, LockIcon, MailIcon, UserIcon } from '../components/Icons.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { getApiError } from '../services/api.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const INITIAL_FORM = { name: '', email: '', password: '', confirmPassword: '' };

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field) => (event) => {
    const { value } = event.target;
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
    setSubmitError('');
  };

  const validate = () => {
    const nextErrors = {};
    const name = form.name.trim();
    const email = form.email.trim();

    if (!name) nextErrors.name = 'Name is required';
    else if (name.length < 2) nextErrors.name = 'Name must be at least 2 characters';
    else if (name.length > 60) nextErrors.name = 'Name cannot exceed 60 characters';

    if (!email) nextErrors.email = 'Email is required';
    else if (!EMAIL_PATTERN.test(email)) nextErrors.email = 'Enter a valid email address';

    if (!form.password) nextErrors.password = 'Password is required';
    else if (form.password.length < 6) nextErrors.password = 'Password must be at least 6 characters';
    else if (form.password.length > 72) nextErrors.password = 'Password cannot exceed 72 characters';

    if (!form.confirmPassword) nextErrors.confirmPassword = 'Please confirm your password';
    else if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = 'Passwords do not match';
    }

    return nextErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    setSubmitError('');

    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      toast.success('Account created. Welcome to TaskFlow!');
      navigate('/dashboard', { replace: true });
    } catch (error) {
      const apiError = getApiError(error);

      if (apiError.details) {
        setErrors(
          apiError.details.reduce((acc, detail) => {
            acc[detail.field] = detail.message;
            return acc;
          }, {})
        );
      }
      setSubmitError(apiError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
          Get started
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
          Create your account
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Start organizing your work in less than a minute. It&apos;s free.
        </p>
      </div>

      {submitError && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
        >
          <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{submitError}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          label="Full name"
          name="name"
          icon={UserIcon}
          placeholder="e.g. Alex Morgan"
          autoComplete="name"
          maxLength={60}
          value={form.name}
          onChange={handleChange('name')}
          error={errors.name}
        />

        <Input
          label="Email address"
          name="email"
          type="email"
          icon={MailIcon}
          placeholder="you@example.com"
          autoComplete="email"
          value={form.email}
          onChange={handleChange('email')}
          error={errors.email}
        />

        <Input
          label="Password"
          name="password"
          type="password"
          icon={LockIcon}
          placeholder="Create a password"
          autoComplete="new-password"
          value={form.password}
          onChange={handleChange('password')}
          error={errors.password}
          hint="Use at least 6 characters."
        />

        <Input
          label="Confirm password"
          name="confirmPassword"
          type="password"
          icon={LockIcon}
          placeholder="Re-enter your password"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={handleChange('confirmPassword')}
          error={errors.confirmPassword}
        />

        <Button type="submit" size="lg" loading={submitting} className="mt-2 w-full">
          Create account
        </Button>
      </form>

      <p className="mt-7 text-center text-sm text-slate-500">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-semibold text-indigo-600 transition-colors hover:text-indigo-700"
        >
          Sign in instead
        </Link>
      </p>
    </div>
  );
}
