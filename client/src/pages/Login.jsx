import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Input from '../components/Input.jsx';
import Button from '../components/Button.jsx';
import { AlertTriangleIcon, LockIcon, MailIcon } from '../components/Icons.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { getApiError } from '../services/api.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = location.state?.from?.pathname || '/dashboard';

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
    const email = form.email.trim();

    if (!email) nextErrors.email = 'Email is required';
    else if (!EMAIL_PATTERN.test(email)) nextErrors.email = 'Enter a valid email address';
    if (!form.password) nextErrors.password = 'Password is required';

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
      const user = await login({ email: form.email.trim(), password: form.password });
      const firstName = user.name.split(' ')[0];
      toast.success(`Welcome back, ${firstName}!`);
      navigate(redirectTo, { replace: true });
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
          Welcome back
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
          Sign in to TaskFlow
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Enter your credentials to access your dashboard and tasks.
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

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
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
          placeholder="Enter your password"
          autoComplete="current-password"
          value={form.password}
          onChange={handleChange('password')}
          error={errors.password}
        />

        <Button type="submit" size="lg" loading={submitting} className="w-full">
          Sign in
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-slate-500">
        Don&apos;t have an account?{' '}
        <Link
          to="/register"
          className="font-semibold text-indigo-600 transition-colors hover:text-indigo-700"
        >
          Create one for free
        </Link>
      </p>
    </div>
  );
}
