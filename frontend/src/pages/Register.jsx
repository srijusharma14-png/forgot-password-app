import { useState } from "react";
import { post } from "../api";

const input =
  "w-full px-4 py-3 rounded-lg border border-sand bg-cream focus:outline-none focus:ring-2 focus:ring-taupe";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [msg, setMsg] = useState(null);
  const [loading, setLoading] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    try {
      const { ok, data } = await post("/auth/register", form);
      setMsg({ ok, text: data.message });
      if (ok) setForm({ name: "", email: "", phone: "", password: "" });
    } catch {
      setMsg({ ok: false, text: "Cannot reach the server." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white/70 border border-sand rounded-2xl shadow-md p-8">
        <h2 className="text-2xl font-bold text-mocha mb-6">Create Account</h2>
        <form onSubmit={submit} className="space-y-4">
          <input className={input} name="name" placeholder="Full name" value={form.name} onChange={change} required />
          <input className={input} type="email" name="email" placeholder="Email" value={form.email} onChange={change} required />
          <input className={input} name="phone" placeholder="Phone (e.g. +919876543210)" value={form.phone} onChange={change} required />
          <input className={input} type="password" name="password" placeholder="Password (min 6)" value={form.password} onChange={change} required />
          <button disabled={loading} className="w-full py-3 rounded-lg bg-mocha text-cream hover:bg-bark transition disabled:opacity-60">
            {loading ? "Please wait..." : "Register"}
          </button>
        </form>
        {msg && (
          <p className={`mt-4 text-sm ${msg.ok ? "text-green-700" : "text-red-700"}`}>{msg.text}</p>
        )}
      </div>
    </section>
  );
}