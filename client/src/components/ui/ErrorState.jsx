export default function ErrorState({ message, onRetry }) {
  return (
    <div className="rounded-2xl border border-error/30 bg-error/5 py-12 text-center">
      <h3 className="text-lg font-medium text-heading">We hit a snag loading this.</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-body">
        {message || "Something went wrong while contacting the server. Please try again."}
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-6 rounded-full border border-current px-5 py-2 text-sm font-medium text-heading hover:bg-black/5"
        >
          Try again
        </button>
      )}
    </div>
  );
}
