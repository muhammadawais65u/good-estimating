"use client";

import { useActionState, useState } from "react";
import { ArrowRight, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { MagneticButton } from "@/components/animation";
import { login } from "@/app/actions/auth";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  const [show, setShow] = useState(false);

  return (
    <form action={action} className="adm-login-form" noValidate>
      <label className="adm-field">
        <span className="adm-label">Email</span>
        <input
          name="email"
          type="email"
          autoComplete="username"
          required
          maxLength={200}
          defaultValue={state?.email}
          placeholder="name@goodestimatings.com"
        />
      </label>
      <label className="adm-field">
        <span className="adm-label">Password</span>
        <span className="adm-pass">
          <input
            name="password"
            type={show ? "text" : "password"}
            autoComplete="current-password"
            required
            maxLength={200}
            placeholder="••••••••••"
          />
          <button
            type="button"
            className="adm-pass-toggle"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? "Hide password" : "Show password"}
          >
            {show ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </span>
      </label>

      {state?.error && (
        <p className="adm-alert" role="alert">
          {state.error}
        </p>
      )}

      <MagneticButton fill="dark" fullWidth strength={6}>
        <button className="adm-btn adm-btn-block" type="submit" disabled={pending}>
          {pending ? (
            <>
              <LoaderCircle size={17} className="adm-spin" aria-hidden="true" /> Signing in…
            </>
          ) : (
            <>
              Sign in <ArrowRight size={17} strokeWidth={2.4} aria-hidden="true" />
            </>
          )}
        </button>
      </MagneticButton>
    </form>
  );
}
