export function FormSuccess({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="status" className="rounded-photo bg-green px-4 py-3 text-sm font-semibold text-cream">
      {message}
    </p>
  );
}
