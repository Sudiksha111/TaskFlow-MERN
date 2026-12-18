import { forwardRef, useId, useState } from 'react';

const fieldBase =
  'w-full rounded-xl border bg-white text-sm text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:outline-none focus:ring-2 focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500';

const stateClasses = (error) =>
  error
    ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'
    : 'border-slate-200 hover:border-slate-300 focus:border-indigo-400 focus:ring-indigo-100';

function FieldFooter({ id, error, hint }) {
  if (error) {
    return (
      <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-rose-600">
        {error}
      </p>
    );
  }
  if (hint) {
    return (
      <p id={`${id}-hint`} className="mt-1.5 text-xs text-slate-500">
        {hint}
      </p>
    );
  }
  return null;
}

const Input = forwardRef(function Input(
  { label, error, hint, icon: Icon, id, name, type = 'text', className = '', ...rest },
  ref
) {
  const generatedId = useId();
  const inputId = id || name || generatedId;
  const isPassword = type === 'password';
  const [visible, setVisible] = useState(false);

  return (
    <div className={className}>
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-slate-700">
          {label}
        </label>
      )}

      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
        )}
        <input
          ref={ref}
          id={inputId}
          name={name}
          type={isPassword && visible ? 'text' : type}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
          className={`${fieldBase} ${stateClasses(error)} py-2.5 ${Icon ? 'pl-10' : 'pl-3.5'} ${
            isPassword ? 'pr-16' : 'pr-3.5'
          }`}
          {...rest}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((current) => !current)}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md px-1.5 py-1 text-xs font-semibold text-slate-500 transition-colors hover:text-indigo-600"
            aria-label={visible ? 'Hide password' : 'Show password'}
            aria-pressed={visible}
          >
            {visible ? 'Hide' : 'Show'}
          </button>
        )}
      </div>

      <FieldFooter id={inputId} error={error} hint={hint} />
    </div>
  );
});

export default Input;
