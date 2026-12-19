import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Mail,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import { authService } from "../services/authService";
import { parseApiError } from "../services/taskService";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [statusState, setStatusState] = useState(null); // { type: 'success' | 'pending_config' | 'error', message: string }
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    if (!email.trim()) {
      setFieldError("Email address is required.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFieldError("Please enter a valid email address.");
      return;
    }

    setFieldError("");
    setStatusState(null);
    setSubmitting(true);

    try {
      const res = await authService.forgotPassword(email.trim());
      setStatusState({
        type: "success",
        message:
          res?.message || "Password reset instructions have been sent to your email.",
      });
    } catch (err) {
      const data = err?.response?.data;
      if (err?.response?.status === 503 && data?.mail_configured === false) {
        setStatusState({
          type: "pending_config",
          message: data.message,
        });
      } else {
        const parsed = parseApiError(err, "Unable to process password reset request.");
        if (parsed.fieldErrors?.email) {
          setFieldError(parsed.fieldErrors.email);
        } else {
          setStatusState({
            type: "error",
            message: parsed.message,
          });
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your email address and we'll check password reset delivery"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {statusState?.type === "success" && (
          <div className="flex items-start gap-2.5 rounded-xl border border-sky-500/25 bg-sky-500/10 p-3.5 text-xs leading-relaxed text-sky-200">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
            <span>{statusState.message}</span>
          </div>
        )}

        {statusState?.type === "pending_config" && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <div>
              <p className="font-semibold text-amber-100">
                Mail Delivery Configuration Pending
              </p>
              <p className="mt-1 text-amber-200/85">{statusState.message}</p>
            </div>
          </div>
        )}

        {statusState?.type === "error" && (
          <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/25 bg-rose-500/10 p-3 text-xs text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{statusState.message}</span>
          </div>
        )}

        <div>
          <label
            htmlFor="forgot-email"
            className="mb-1.5 block text-xs font-medium text-zinc-300"
          >
            Email Address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              id="forgot-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldError) setFieldError("");
              }}
              placeholder="you@company.com"
              disabled={submitting}
              className={`h-10 w-full rounded-xl border bg-white/[0.03] pr-3.5 pl-10 text-sm text-zinc-100 placeholder-zinc-500 transition outline-none focus:bg-white/[0.05] focus:ring-2 disabled:opacity-60 ${
                fieldError
                  ? "border-rose-500/50 focus:border-rose-500 focus:ring-rose-500/20"
                  : "border-white/[0.09] focus:border-indigo-500/60 focus:ring-indigo-500/20"
              }`}
            />
          </div>
          {fieldError && (
            <p className="mt-1.5 text-xs text-rose-400">{fieldError}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Sending request...</span>
            </>
          ) : (
            <span>Send Reset Link</span>
          )}
        </button>
      </form>

      <div className="mt-6 border-t border-white/[0.07] pt-5 text-center">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition hover:text-zinc-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to sign in
        </Link>
      </div>
    </AuthLayout>
  );
}

