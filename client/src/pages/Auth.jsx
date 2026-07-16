import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import toast from "react-hot-toast";
import { Compass, MailCheck } from "lucide-react";
import { authApi } from "../api/endpoints";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { Input } from "../components/Input";
import { useAuth } from "../context/AuthContext";

const loginSchema = z.object({ email: z.string().email(), password: z.string().min(8) });
const registerSchema = loginSchema.extend({ name: z.string().min(2) });
const forgotPasswordSchema = z.object({ email: z.string().email() });
const verifyEmailSchema = z.object({
  email: z.string().email(),
  otp: z.string().regex(/^\d{6}$/, "Enter the 6 digit code")
});
const resetPasswordSchema = z.object({
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string().min(8, "Confirm your password")
}).refine((values) => values.password === values.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"]
});

export const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(loginSchema) });
  const onSubmit = async (payload) => {
    try {
      await login(payload);
      navigate(location.state?.from?.pathname || "/dashboard");
    } catch (error) {
      toast.error(error.message);
    }
  };
  return <AuthCard title="Welcome back" submit="Login" footer={<span>New here? <Link className="font-bold text-primary" to="/register">Create account</Link></span>} onSubmit={handleSubmit(onSubmit)} loading={isSubmitting} register={register} errors={errors} />;
};

export const Register = () => {
  const { register: createAccount } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(registerSchema) });
  const onSubmit = async (payload) => {
    try {
      const data = await createAccount(payload);
      navigate("/verify-email", { state: { email: data.email || payload.email, otp: data.otp } });
    } catch (error) {
      toast.error(error.message);
    }
  };
  return <AuthCard title="Create your founder account" submit="Register" showName footer={<span>Already registered? <Link className="font-bold text-primary" to="/login">Login</Link></span>} onSubmit={handleSubmit(onSubmit)} loading={isSubmitting} register={register} errors={errors} />;
};

export const VerifyEmail = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [devOtp, setDevOtp] = useState(location.state?.otp || "");
  const { register, handleSubmit, setValue, getValues, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(verifyEmailSchema),
    defaultValues: {
      email: location.state?.email || "",
      otp: ""
    }
  });

  const onSubmit = async (payload) => {
    try {
      const data = await authApi.verifyEmail(payload);
      localStorage.setItem("sn_token", data.token);
      setUser(data.user);
      toast.success("Account verified");
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.message);
    }
  };

  const resend = async () => {
    const email = getValues("email");
    if (!email) {
      toast.error("Enter your email first");
      return;
    }

    try {
      const data = await authApi.resendVerification({ email });
      toast.success(data.message || "Verification code sent");
      setDevOtp(data.otp || "");
      setValue("otp", "");
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <section className="mx-auto grid min-h-[calc(100vh-70px)] max-w-7xl items-center px-4 py-10 lg:grid-cols-2">
      <div className="hidden pr-12 lg:block">
        <MailCheck className="h-12 w-12 text-primary" />
        <h1 className="mt-6 text-5xl font-black leading-tight">Confirm your account.</h1>
        <p className="mt-4 text-lg leading-8 text-slate-600 dark:text-slate-300">Enter the 6 digit code sent to your email to activate your user dashboard.</p>
      </div>
      <Card>
        <h2 className="text-3xl font-black">Verify email</h2>
        <p className="mt-3 text-sm leading-6 text-slate-500">This confirmation is required for user accounts before login.</p>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 grid gap-4">
          <Input label="Email" type="email" error={errors.email?.message} {...register("email")} />
          <Input label="Verification code" inputMode="numeric" maxLength={6} error={errors.otp?.message} {...register("otp")} />
          <Button type="submit" loading={isSubmitting}>Verify account</Button>
        </form>
        {devOtp && (
          <div className="mt-5 rounded-md border border-teal-200 bg-teal-50 p-3 text-sm dark:border-teal-900 dark:bg-teal-950">
            <p className="font-bold text-primary">Development verification code</p>
            <p className="mt-1 text-2xl font-black tracking-[0.3em] text-zinc-800 dark:text-zinc-100">{devOtp}</p>
          </div>
        )}
        <div className="mt-5 flex flex-wrap items-center gap-3 text-sm text-slate-500">
          <button type="button" onClick={resend} className="font-bold text-primary">Resend code</button>
          <span>or</span>
          <Link className="font-bold text-primary" to="/login">Back to login</Link>
        </div>
      </Card>
    </section>
  );
};

const AuthCard = ({ title, submit, showName, footer, onSubmit, loading, register, errors }) => (
  <section className="mx-auto grid min-h-[calc(100vh-70px)] max-w-7xl items-center px-4 py-10 lg:grid-cols-2">
    <div className="hidden pr-12 lg:block">
      <Compass className="h-12 w-12 text-primary" />
      <h1 className="mt-6 text-5xl font-black leading-tight">Navigate startup decisions with confidence.</h1>
      <p className="mt-4 text-lg leading-8 text-slate-600 dark:text-slate-300">Use AI search, founder playbooks, curated resources, and personal dashboards in one workspace.</p>
    </div>
    <Card>
      <h2 className="text-3xl font-black">{title}</h2>
      <form onSubmit={onSubmit} className="mt-6 grid gap-4">
        {showName && <Input label="Name" error={errors.name?.message} {...register("name")} />}
        <Input label="Email" type="email" error={errors.email?.message} {...register("email")} />
        <Input label="Password" type="password" error={errors.password?.message} {...register("password")} />
        <Button type="submit" loading={loading}>{submit}</Button>
      </form>
      <p className="mt-5 text-sm text-slate-500">{footer}</p>
      <Link to="/forgot-password" className="mt-2 inline-block text-sm font-bold text-primary">Forgot password?</Link>
    </Card>
  </section>
);

export const ForgotPassword = () => {
  const [resetUrl, setResetUrl] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(forgotPasswordSchema) });

  const onSubmit = async (payload) => {
    try {
      const data = await authApi.forgotPassword(payload);
      toast.success(data.message || "Reset instructions sent");
      setResetUrl(data.resetUrl || "");
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <section className="mx-auto grid min-h-[calc(100vh-70px)] max-w-7xl items-center px-4 py-10 lg:grid-cols-2">
      <div className="hidden pr-12 lg:block">
        <MailCheck className="h-12 w-12 text-primary" />
        <h1 className="mt-6 text-5xl font-black leading-tight">Reset access to your workspace.</h1>
        <p className="mt-4 text-lg leading-8 text-slate-600 dark:text-slate-300">Enter your user account email and we will send a secure password reset link that expires in 10 minutes.</p>
      </div>
      <Card>
        <h2 className="text-3xl font-black">Forgot password</h2>
        <p className="mt-3 text-sm leading-6 text-slate-500">Password reset is available for user accounts only. Admin password resets should be handled outside the public form.</p>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 grid gap-4">
          <Input label="Email" type="email" error={errors.email?.message} {...register("email")} />
          <Button type="submit" loading={isSubmitting}>Send reset link</Button>
        </form>
        {resetUrl && (
          <div className="mt-5 rounded-md border border-teal-200 bg-teal-50 p-3 text-sm dark:border-teal-900 dark:bg-teal-950">
            <p className="font-bold text-primary">Development reset link</p>
            <Link className="mt-1 block break-all text-zinc-700 underline dark:text-zinc-200" to={new URL(resetUrl).pathname}>
              {resetUrl}
            </Link>
          </div>
        )}
        <p className="mt-5 text-sm text-slate-500">
          Remembered it? <Link className="font-bold text-primary" to="/login">Back to login</Link>
        </p>
      </Card>
    </section>
  );
};

export const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(resetPasswordSchema) });

  const onSubmit = async ({ password }) => {
    try {
      const data = await authApi.resetPassword(token, { password });
      localStorage.setItem("sn_token", data.token);
      setUser(data.user);
      toast.success("Password updated");
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <section className="mx-auto grid min-h-[calc(100vh-70px)] max-w-7xl items-center px-4 py-10 lg:grid-cols-2">
      <div className="hidden pr-12 lg:block">
        <Compass className="h-12 w-12 text-primary" />
        <h1 className="mt-6 text-5xl font-black leading-tight">Create a new password.</h1>
        <p className="mt-4 text-lg leading-8 text-slate-600 dark:text-slate-300">Choose a strong password and you will be signed back in automatically.</p>
      </div>
      <Card>
        <h2 className="text-3xl font-black">Reset password</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 grid gap-4">
          <Input label="New password" type="password" error={errors.password?.message} {...register("password")} />
          <Input label="Confirm password" type="password" error={errors.confirmPassword?.message} {...register("confirmPassword")} />
          <Button type="submit" loading={isSubmitting}>Update password</Button>
        </form>
        <p className="mt-5 text-sm text-slate-500">
          Need a fresh link? <Link className="font-bold text-primary" to="/forgot-password">Request another reset</Link>
        </p>
      </Card>
    </section>
  );
};
