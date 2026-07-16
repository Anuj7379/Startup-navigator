import { Link } from "react-router-dom";
import { Button } from "../components/Button";

export const NotFound = () => (
  <section className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-4 text-center">
    <p className="text-sm font-bold uppercase tracking-wide text-primary">404</p>
    <h1 className="mt-3 text-5xl font-black">Page not found</h1>
    <p className="mt-4 text-slate-500">The page you are looking for is not available.</p>
    <Link to="/" className="mt-8"><Button>Return home</Button></Link>
  </section>
);
