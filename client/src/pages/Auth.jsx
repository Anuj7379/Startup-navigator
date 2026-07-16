import { Link, useLocation, useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import toast from "react-hot-toast";
import { Compass } from "lucide-react";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { Input } from "../components/Input";
import { useAuth } from "../context/AuthContext";

const loginSchema = z.object({ email: z.string().email(), password: z.string().min(8) });
const registerSchema = loginSchema.extend({ name: z.string().min(2) });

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
      await createAccount(payload);
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.message);
    }
  };
  return <AuthCard title="Create your founder account" submit="Register" showName footer={<span>Already registered? <Link className="font-bold text-primary" to="/login">Login</Link></span>} onSubmit={handleSubmit(onSubmit)} loading={isSubmitting} register={register} errors={errors} />;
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

export const ForgotPassword = () => (
  <section className="mx-auto max-w-xl px-4 py-16">
    <Card>
      <h1 className="text-3xl font-black">Forgot Password</h1>
      <p className="mt-3 text-sm leading-6 text-slate-500">Password reset delivery is ready to connect to an email provider. For the assessment build, ask an admin to reset credentials directly.</p>
    </Card>
  </section>
);
