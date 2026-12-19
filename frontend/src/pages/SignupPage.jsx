import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import { useAuth } from "../context/AuthContext";
import { parseApiError } from "../services/taskService";

export default function SignupPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [terms, setTerms] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const clearFieldError = (field) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const errors = {};
    if (!name.trim()) {
      errors.name = "Full name is required.";
    }
    if (!email.trim()) {
      errors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = "Please enter a valid email address.";
    }
    if (!password) {
      errors.password = "Password is required.";
    } else if (password.length < 8) {
      errors.password = "Password must be at least 8 characters.";
    }
    if (password !== passwordConfirmation) {
      errors.password_confirmation = "Passwords do not match.";
    }
    if (!terms) {
      errors.terms = "You must accept the Terms and Conditions.";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setFormError("");
    setSubmitting(true);

    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        password_confirmation: passwordConfirmation,
        terms,
      });
      navigate("/dashboard", { replace: true });
    } catch (err) {
      const parsed = parseApiError(err, "Unable to create your account.");
      setFieldErrors(parsed.fieldErrors || {});
      if (!Object.keys(parsed.fieldErrors || {}).length || parsed.isNetworkError) {
        setFormError(parsed.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start organizing your tasks in a private workspace"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {formError && (
          <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/25 bg-rose-500/10 p-3 text-xs text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{formError}</span>
          </div>
        )}

        {/* Full Name */}
        <div>
          <label
            htmlFor="signup-name"
            className="mb-1.5 block text-xs font-medium text-zinc-300"
          >
            Full Name
          </label>
          <input
            id="signup-name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              clearFieldError("name");
            }}
            placeholder="Jane Doe"
            disabled={submitting}
            className={`h-10 w-full rounded-xl border bg-white/[0.03] px-3.5 text-sm text-zinc-100 placeholder-zinc-500 transition outline-none focus:bg-white/[0.05] focus:ring-2 disabled:opacity-60 ${
              fieldErrors.name
                ? "border-rose-500/50 focus:border-rose-500 focus:ring-rose-500/20"
                : "border-white/[0.09] focus:border-indigo-500/60 focus:ring-indigo-500/20"
            }`}
          />
          {fieldErrors.name && (
            <p className="mt-1.5 text-xs text-rose-400">{fieldErrors.name}</p>
          )}
        </div>

        {/* Email */}
        <div>
          <label
            htmlFor="signup-email"
            className="mb-1.5 block text-xs font-medium text-zinc-300"
          >
            Email Address
          </label>
          <input
            id="signup-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              clearFieldError("email");
            }}
            placeholder="you@company.com"
            disabled={submitting}
            className={`h-10 w-full rounded-xl border bg-white/[0.03] px-3.5 text-sm text-zinc-100 placeholder-zinc-500 transition outline-none focus:bg-white/[0.05] focus:ring-2 disabled:opacity-60 ${
              fieldErrors.email
                ? "border-rose-500/50 focus:border-rose-500 focus:ring-rose-500/20"
                : "border-white/[0.09] focus:border-indigo-500/60 focus:ring-indigo-500/20"
            }`}
          />
          {fieldErrors.email && (
            <p className="mt-1.5 text-xs text-rose-400">{fieldErrors.email}</p>
          )}
        </div>

        {/* Password */}
        <div>
          <label
            htmlFor="signup-password"
            className="mb-1.5 block text-xs font-medium text-zinc-300"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="signup-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                clearFieldError("password");
              }}
              placeholder="Minimum 8 characters"
              disabled={submitting}
              className={`h-10 w-full rounded-xl border bg-white/[0.03] pr-10 pl-3.5 text-sm text-zinc-100 placeholder-zinc-500 transition outline-none focus:bg-white/[0.05] focus:ring-2 disabled:opacity-60 ${
                fieldErrors.password
                  ? "border-rose-500/50 focus:border-rose-500 focus:ring-rose-500/20"
                  : "border-white/[0.09] focus:border-indigo-500/60 focus:ring-indigo-500/20"
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-zinc-400 transition hover:text-zinc-200"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          {fieldErrors.password && (
            <p className="mt-1.5 text-xs text-rose-400">
              {fieldErrors.password}
            </p>
          )}
        </div>

        {/* Confirm Password */}
        <div>
          <label
            htmlFor="signup-confirm-password"
            className="mb-1.5 block text-xs font-medium text-zinc-300"
          >
            Confirm Password
          </label>
          <div className="relative">
            <input
              id="signup-confirm-password"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              value={passwordConfirmation}
              onChange={(e) => {
                setPasswordConfirmation(e.target.value);
                clearFieldError("password_confirmation");
              }}
              placeholder="Re-enter your password"
              disabled={submitting}
              className={`h-10 w-full rounded-xl border bg-white/[0.03] pr-10 pl-3.5 text-sm text-zinc-100 placeholder-zinc-500 transition outline-none focus:bg-white/[0.05] focus:ring-2 disabled:opacity-60 ${
                fieldErrors.password_confirmation
                  ? "border-rose-500/50 focus:border-rose-500 focus:ring-rose-500/20"
                  : "border-white/[0.09] focus:border-indigo-500/60 focus:ring-indigo-500/20"
              }`}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((s) => !s)}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-zinc-400 transition hover:text-zinc-200"
              aria-label={
                showConfirmPassword
                  ? "Hide confirm password"
                  : "Show confirm password"
              }
            >
              {showConfirmPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          {fieldErrors.password_confirmation && (
            <p className="mt-1.5 text-xs text-rose-400">
              {fieldErrors.password_confirmation}
            </p>
          )}
        </div>

        {/* Terms and Conditions */}
        <div>
          <label className="flex cursor-pointer items-start gap-2.5 select-none">
            <input
              type="checkbox"
              checked={terms}
              onChange={(e) => {
                setTerms(e.target.checked);
                clearFieldError("terms");
              }}
              disabled={submitting}
              className="mt-0.5 h-4 w-4 rounded border-white/20 bg-white/[0.04] text-indigo-500 accent-indigo-500 focus:ring-indigo-500/30"
            />
            <span className="text-xs leading-relaxed text-zinc-400">
              I agree to the{" "}
              <span className="text-zinc-200">Terms and Conditions</span> and{" "}
              <span className="text-zinc-200">Privacy Policy</span>.
            </span>
          </label>
          {fieldErrors.terms && (
            <p className="mt-1.5 text-xs text-rose-400">{fieldErrors.terms}</p>
          )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={submitting}
          className="mt-2 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Creating account...</span>
            </>
          ) : (
            <>
              <span>Create Account</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      <div className="mt-6 border-t border-white/[0.07] pt-5 text-center">
        <p className="text-xs text-zinc-400">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-medium text-indigo-400 transition hover:text-indigo-300"
          >
            Sign in
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}

