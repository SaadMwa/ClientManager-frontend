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
import { getApiErrorMessage } from "../utils/apiError";
import Button from "./ui/Button";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  agree: z.boolean().refine((val) => val, "Please accept the terms"),
});

type RegisterForm = z.infer<typeof schema>;

const Register = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isValid },
  } = useForm<RegisterForm>({
    mode: "onChange",
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", password: "", agree: false },
  });

  const onSubmit = async (values: RegisterForm) => {
    setServerError("");
    setSuccess("");
    try {
      await API.post("/auth/register", {
        name: values.name,
        email: values.email,
        password: values.password,
      });
      setSuccess("Registration successful! Redirecting to login...");
      setTimeout(() => navigate("/login", { replace: true }), 1500);
    } catch (error: unknown) {
      setServerError(getApiErrorMessage(error, "Registration failed. Please try again."));
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[rgb(var(--surface-0))] text-[rgb(var(--text-1))]">
      <div className="absolute inset-0">
        <div className="absolute -left-16 top-16 h-72 w-72 rounded-full bg-[rgba(56,116,255,0.2)] blur-3xl" />
        <div className="absolute bottom-0 right-10 h-96 w-96 rounded-full bg-[rgba(131,187,255,0.3)] blur-3xl" />
        <div className="absolute inset-0 bg-[rgb(var(--surface-0))]/35" />
      </div>

      <div className="relative z-10 flex min-h-screen items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="w-full max-w-md rounded-3xl border border-[rgb(var(--stroke-1))] bg-[rgb(var(--surface-1))]/95 p-8 text-[rgb(var(--text-1))] shadow-2xl backdrop-blur"
        >
          <div className="mb-8 text-center">
            <p className="text-xs uppercase tracking-[0.3em] text-[rgb(var(--text-2))]">Start here</p>
            <h1 className="mt-3 text-3xl font-semibold text-[rgb(var(--text-1))]">Create your workspace</h1>
            <p className="mt-2 text-sm text-[rgb(var(--text-2))]">
              Build a crisp portfolio dashboard in minutes.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="relative">
              <input
                type="text"
                id="register-name"
                className="h-12 w-full rounded-2xl border border-[rgb(var(--stroke-1))] bg-[rgb(var(--surface-1))] pl-11 pr-3 text-sm text-[rgb(var(--text-1))] placeholder:text-[rgb(var(--text-2))] shadow-sm outline-none transition focus:border-[rgb(var(--brand-2))] focus:ring-2 focus:ring-[rgba(56,116,255,0.2)]"
                placeholder="Full name"
                {...register("name")}
              />
              <UserIcon className="absolute left-3 top-3.5 h-5 w-5 text-[rgb(var(--text-2))]" />
              {errors.name && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.name.message}</p>}
            </div>

            <div className="relative">
              <input
                type="email"
                id="register-email"
                className="h-12 w-full rounded-2xl border border-[rgb(var(--stroke-1))] bg-[rgb(var(--surface-1))] pl-11 pr-3 text-sm text-[rgb(var(--text-1))] placeholder:text-[rgb(var(--text-2))] shadow-sm outline-none transition focus:border-[rgb(var(--brand-2))] focus:ring-2 focus:ring-[rgba(56,116,255,0.2)]"
                placeholder="Email address"
                {...register("email")}
              />
              <UserIcon className="absolute left-3 top-3.5 h-5 w-5 text-[rgb(var(--text-2))]" />
              {errors.email && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.email.message}</p>}
            </div>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                id="register-password"
                className="h-12 w-full rounded-2xl border border-[rgb(var(--stroke-1))] bg-[rgb(var(--surface-1))] pl-11 pr-11 text-sm text-[rgb(var(--text-1))] placeholder:text-[rgb(var(--text-2))] shadow-sm outline-none transition focus:border-[rgb(var(--brand-2))] focus:ring-2 focus:ring-[rgba(56,116,255,0.2)]"
                placeholder="Password"
                {...register("password")}
              />
              <LockClosedIcon className="absolute left-3 top-3.5 h-5 w-5 text-[rgb(var(--text-2))]" />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-3.5 rounded text-[rgb(var(--text-2))] hover:text-[rgb(var(--text-1))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--brand-2))]"
              >
                {showPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
              </button>
              {errors.password && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.password.message}</p>
              )}
            </div>

            <label className="flex items-start gap-2 text-sm text-[rgb(var(--text-2))]">
              <input
                type="checkbox"
                className="mt-1 h-4 w-4 rounded border-[rgb(var(--stroke-1))] bg-[rgb(var(--surface-1))] text-[rgb(var(--brand-2))] focus-visible:ring-2 focus-visible:ring-[rgb(var(--brand-2))]"
                {...register("agree")}
              />
              I agree to the Terms of Service and Privacy Policy.
            </label>
            {errors.agree && <p className="text-xs text-red-600 dark:text-red-400">{errors.agree.message}</p>}

            {serverError && (
              <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
                {serverError}
              </div>
            )}
            {success && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
                {success}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={!isValid || isSubmitting}>
              {isSubmitting ? "Creating account..." : "Create account"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-[rgb(var(--text-2))]">
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-[rgb(var(--brand-2))]">
              Sign in
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Register;
