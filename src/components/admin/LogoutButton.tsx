import { logout } from "@/controllers/authController";

export function LogoutButton({ className }: { className?: string }) {
  return (
    <form action={logout} className={className}>
      <button
        type="submit"
        className="inline-flex min-h-10 w-full items-center justify-center rounded-full border-2 border-current px-5 text-sm font-bold transition duration-200 hover:bg-white/10"
      >
        Cerrar sesión
      </button>
    </form>
  );
}
