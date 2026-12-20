export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-photo border-2 border-red/30 bg-red/10 px-4 py-3 text-sm font-semibold text-red">
      {message}
    </p>
  );
}
