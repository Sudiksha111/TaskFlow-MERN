import { Link } from 'react-router-dom';
import { buttonClasses } from '../utils/buttonStyles.js';
import { ArrowLeftIcon } from '../components/Icons.jsx';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6 text-center">
      <span className="bg-gradient-to-br from-indigo-600 to-violet-600 bg-clip-text text-7xl font-extrabold tracking-tight text-transparent sm:text-8xl">
        404
      </span>
      <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">Page not found</h1>
      <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
        The page you&apos;re looking for doesn&apos;t exist or may have been moved. Let&apos;s get
        you back to your tasks.
      </p>
      <Link to="/dashboard" className={buttonClasses({ className: 'mt-7' })}>
        <ArrowLeftIcon className="h-4 w-4" />
        Back to dashboard
      </Link>
    </div>
  );
}
