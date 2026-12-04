import { useState } from "react";
import { Link } from "react-router-dom";
import { post } from "../api";

const input =
  "w-full px-4 py-3 rounded-lg border border-sand bg-cream focus:outline-none focus:ring-2 focus:ring-taupe";

export default function Login() {
  const [form, setForm] = useState({ identifier: "", password: "" });
  const [msg, setMsg] = useState(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    try {
      const { ok, data } = await post("/auth/login", form);
      setMsg({ ok, text: data.message });
    } catch {
      setMsg({ ok: false, text: "Cannot reach the server." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white/70 border border-sand rounded-2xl shadow-md p-8">
        <h2 className="text-2xl font-bold text-mocha mb-6">Login</h2>
        <form onSubmit={submit} className="space-y-4">
          <input className={input} placeholder="Email or phone" value={form.identifier}
                 onChange={(e) => setForm({ ...form, identifier: e.target.value })} required />
          <input className={input} type="password" placeholder="Password" value={form.password}
                 onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          <button disabled={loading} className="w-full py-3 rounded-lg bg-mocha text-cream hover:bg-bark transition disabled:opacity-60">
            {loading ? "Please wait..." : "Login"}
          </button>
        </form>
        <Link to="/forgot-password" className="block mt-4 text-sm text-mocha underline">
          Forgot your password?
        </Link>
        {msg && <p className={`mt-4 text-sm ${msg.ok ? "text-green-700" : "text-red-700"}`}>{msg.text}</p>}
      </div>
    </section>
  );
}