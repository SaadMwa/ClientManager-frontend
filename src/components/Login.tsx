import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  EyeIcon,
  EyeSlashIcon,
  LockClosedIcon,
  UserIcon,
} from "@heroicons/react/24/outline";
import API from "../api/axios";
import { useAuth } from "../Context/useAuth";
import { getApiErrorMessage } from "../utils/apiError";
import Button from "./ui/Button";

const schema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  remember: z.boolean().optional(),
});

type LoginForm = z.infer<typeof schema>;

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");
  const [redirecting, setRedirecting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isValid },
  } = useForm<LoginForm>({
    mode: "onChange",
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "", remember: true },
  });

  if (redirecting) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[rgb(var(--surface-0))] text-[rgb(var(--text-1))]">
        <div className="space-y-4 text-center">
          <div className="mx-auto h-14 w-14 animate-spin rounded-full border-4 border-[rgb(var(--stroke-1))] border-t-[rgb(var(--brand-2))]" />
          <p className="text-sm text-[rgb(var(--text-2))]">Opening your workspace...</p>
        </div>
      </div>
    );
  }

  const onSubmit = async (values: LoginForm) => {
    setServerError("");
    setRedirecting(true);

    try {
      const response = await API.post("/auth/login", {
        email: values.email,
        password: values.password,
      });

      login(response.data.user);
      navigate("/dashboard", { replace: true });
    } catch (error: unknown) {
      setServerError(getApiErrorMessage(error, "Login failed"));
      setRedirecting(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[rgb(var(--surface-0))] text-[rgb(var(--text-1))]">
      <div className="absolute inset-0">
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-[rgba(56,116,255,0.25)] blur-3xl" />
        <div className="absolute bottom-10 right-0 h-80 w-80 rounded-full bg-[rgba(131,187,255,0.35)] blur-3xl" />
        <div className="absolute inset-0 bg-[rgb(var(--surface-0))]/35" />
      </div>

      <div className="relative z-10 flex min-h-screen items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="w-full max-w-md rounded-3xl border border-[rgb(var(--stroke-1))] bg-[rgb(var(--surface-1))]/95 p-8 text-[rgb(var(--text-1))] shadow-2xl backdrop-blur"
        >
          <div className="mb-8 text-center">
            <p className="text-xs uppercase tracking-[0.3em] text-[rgb(var(--text-2))]">
              Welcome back
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-[rgb(var(--text-1))]">Sign in to your workspace</h1>
            <p className="mt-2 text-sm text-[rgb(var(--text-2))]">
              Track clients, projects, and revenue from one polished hub.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="relative">
              <input
                type="email"
                id="login-email"
                className="peer h-12 w-full rounded-2xl border border-[rgb(var(--stroke-1))] bg-[rgb(var(--surface-1))] px-11 text-sm text-[rgb(var(--text-1))] placeholder:text-[rgb(var(--text-2))] shadow-sm outline-none transition focus:border-[rgb(var(--brand-2))] focus:ring-2 focus:ring-[rgba(56,116,255,0.2)]"
                placeholder="Email Address"
                {...register("email")}
              />
              <UserIcon className="absolute left-3 top-3.5 h-5 w-5 text-[rgb(var(--text-2))]" />
              {errors.email && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.email.message}</p>
              )}
            </div>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                id="login-password"
                className="peer h-12 w-full rounded-2xl border border-[rgb(var(--stroke-1))] bg-[rgb(var(--surface-1))] px-11 text-sm text-[rgb(var(--text-1))] placeholder:text-[rgb(var(--text-2))] shadow-sm outline-none transition focus:border-[rgb(var(--brand-2))] focus:ring-2 focus:ring-[rgba(56,116,255,0.2)]"
                placeholder="Password"
                {...register("password")}
              />

              <LockClosedIcon className="absolute left-3 top-3.5 h-5 w-5 text-[rgb(var(--text-2))]" />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-3.5 rounded text-[rgb(var(--text-2))] hover:text-[rgb(var(--text-1))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--brand-2))]"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeSlashIcon className="h-5 w-5" />
                ) : (
                  <EyeIcon className="h-5 w-5" />
                )}
              </button>
              {errors.password && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.password.message}</p>
              )}
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-[rgb(var(--text-2))]">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-[rgb(var(--stroke-1))] bg-[rgb(var(--surface-1))] text-[rgb(var(--brand-2))] focus-visible:ring-2 focus-visible:ring-[rgb(var(--brand-2))]"
                  {...register("remember")}
                />
                Remember me
              </label>
              <span className="text-[rgb(var(--brand-2))]">Secure cookie session</span>
            </div>

            {serverError && (
                <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
                {serverError}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={!isValid || isSubmitting}>
              {isSubmitting ? "Signing in..." : "Sign in"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-[rgb(var(--text-2))]">
            New here?{" "}
            <Link to="/register" className="font-semibold text-[rgb(var(--brand-2))]">
              Create an account
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}

export default Login;
