import { ChevronLeftIcon, ChevronRightIcon } from './Icons.jsx';

function getPageNumbers(currentPage, totalPages) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = [...new Set([1, currentPage - 1, currentPage, currentPage + 1, totalPages])]
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((a, b) => a - b);

  const result = [];
  let previous = 0;

  for (const page of pages) {
    if (previous && page - previous > 1) result.push(`gap-${previous}`);
    result.push(page);
    previous = page;
  }

  return result;
}

export default function Pagination({ page, totalPages, total, limit, onPageChange, itemLabel = 'tasks' }) {
  if (total === 0) return null;

  const safeTotalPages = Math.max(1, totalPages);
  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);
  const pageNumbers = getPageNumbers(page, safeTotalPages);

  const navButton =
    'inline-flex h-9 min-w-9 items-center justify-center gap-1 rounded-lg px-2 text-sm font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-40';

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-4 py-4 sm:flex-row sm:px-6">
      <p className="text-xs text-slate-500 sm:text-sm">
        Showing <span className="font-semibold text-slate-700">{start}</span>–
        <span className="font-semibold text-slate-700">{end}</span> of{' '}
        <span className="font-semibold text-slate-700">{total}</span> {itemLabel}
      </p>

      <nav className="flex items-center gap-1" aria-label="Pagination">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className={`${navButton} text-slate-600 hover:bg-slate-100`}
          aria-label="Previous page"
        >
          <ChevronLeftIcon className="h-4 w-4" />
          <span className="hidden sm:inline">Previous</span>
        </button>

        {pageNumbers.map((item) =>
          typeof item === 'number' ? (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              aria-current={item === page ? 'page' : undefined}
              aria-label={`Page ${item}`}
              className={`${navButton} w-9 px-0 ${
                item === page
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/20'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {item}
            </button>
          ) : (
            <span key={item} className="px-1.5 text-sm text-slate-400" aria-hidden="true">
              …
            </span>
          )
        )}

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= safeTotalPages}
          className={`${navButton} text-slate-600 hover:bg-slate-100`}
          aria-label="Next page"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRightIcon className="h-4 w-4" />
        </button>
      </nav>
    </div>
  );
}
