import { Link } from "react-router-dom";

export default function Home() {
  return (
    <section className="max-w-3xl mx-auto px-4 py-20 text-center">
      <h1 className="text-4xl sm:text-5xl font-bold text-mocha mb-4">
        Welcome to SecureAccess
      </h1>
      <p className="text-taupe text-lg mb-8">
        A simple authentication demo with a safe, once-a-day password recovery option.
      </p>
      <div className="flex justify-center gap-3 flex-wrap">
        <Link to="/register" className="px-6 py-3 rounded-lg bg-mocha text-cream hover:bg-bark transition">
          Get Started
        </Link>
        <Link to="/forgot-password" className="px-6 py-3 rounded-lg border border-mocha text-mocha hover:bg-sand transition">
          Forgot Password?
        </Link>
      </div>
    </section>
  );
}