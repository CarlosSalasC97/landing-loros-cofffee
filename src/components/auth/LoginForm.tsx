"use client";

import { useActionState } from "react";
import { login, type LoginState } from "@/controllers/authController";

const initialState: LoginState = {};

const inputClasses =
  "w-full rounded-photo border-2 border-cream-dark bg-white px-4 py-3 text-[15px] text-black transition-colors duration-200 placeholder:text-muted/60 focus:border-orange focus:outline-none";

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(login, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <div className="flex flex-col gap-2">
        <label htmlFor="username" className="text-[13px] font-bold uppercase tracking-[1px] text-brown">
          Usuario
        </label>
        <input
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          defaultValue={state.username}
          required
          className={inputClasses}
          aria-invalid={Boolean(state.error)}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="password" className="text-[13px] font-bold uppercase tracking-[1px] text-brown">
          Contraseña
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={inputClasses}
          aria-invalid={Boolean(state.error)}
        />
      </div>

      {state.error && (
        <p role="alert" className="rounded-photo border-2 border-red/30 bg-red/10 px-4 py-3 text-sm font-semibold text-red">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="mt-1 inline-flex min-h-12 items-center justify-center rounded-full border-2 border-transparent bg-orange px-[26px] py-3 text-[15px] font-bold text-black transition duration-200 hover:-translate-y-0.5 hover:bg-orange-light disabled:pointer-events-none disabled:opacity-60"
      >
        {isPending ? "Ingresando…" : "Ingresar"}
      </button>
    </form>
  );
}
