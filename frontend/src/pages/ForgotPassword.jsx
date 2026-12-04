import { useState } from "react";
import { Link } from "react-router-dom";
import { post } from "../api";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?\d{10,15}$/;

export default function ForgotPassword() {
  const [identifier, setIdentifier] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null); // {type: 'success'|'warning'|'error', message, password?}
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);
    setCopied(false);

    const value = identifier.trim();
    const valid = EMAIL_RE.test(value) || PHONE_RE.test(value.replace(/[\s\-()]/g, ""));
    if (!valid) {
      return setStatus({ type: "error", message: "Enter a valid email address or phone number." });
    }

    setLoading(true);
    try {
      const { ok, status: code, data } = await post("/auth/forgot-password", { identifier: value });
      if (ok) {
        setStatus({ type: "success", message: data.message, password: data.newPassword });
      } else if (code === 429) {
        setStatus({ type: "warning", message: data.message });
      } else {
        setStatus({ type: "error", message: data.message || "Something went wrong." });
      }
    } catch {
      setStatus({ type: "error", message: "Cannot reach the server. Try again later." });
    } finally {
      setLoading(false);
    }
  };

  const copy = async () => {
    await navigator.clipboard.writeText(status.password);
    setCopied(true);
  };

  const styles = {
    success: "bg-green-50 border-green-300 text-green-800",
    warning: "bg-amber-50 border-amber-300 text-amber-800",
    error: "bg-red-50 border-red-300 text-red-800",
  };

  return (
    <section className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white/70 border border-sand rounded-2xl shadow-md p-8">
        <h2 className="text-2xl font-bold text-mocha mb-1">Forgot Password</h2>
        <p className="text-taupe text-sm mb-6">
          Enter your registered email or phone number. We'll generate a new password for you.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <label className="block text-sm font-medium">Email or phone number</label>
          <input
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="you@example.com or +919876543210"
            className="w-full px-4 py-3 rounded-lg border border-sand bg-cream focus:outline-none focus:ring-2 focus:ring-taupe"
          />
          <button
            disabled={loading}
            className="w-full py-3 rounded-lg bg-mocha text-cream font-medium hover:bg-bark transition disabled:opacity-60"
          >
            {loading ? "Generating..." : "Reset Password"}
          </button>
        </form>

        {status && (
          <div className={`mt-5 border rounded-lg p-4 text-sm ${styles[status.type]}`} role="alert">
            <p className="font-medium">{status.message}</p>
            {status.password && (
              <div className="mt-3">
                <p className="mb-2">Your new password:</p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 px-3 py-2 bg-white rounded border border-sand font-mono tracking-wider text-bark">
                    {status.password}
                  </code>
                  <button onClick={copy} className="px-3 py-2 rounded bg-mocha text-cream text-xs hover:bg-bark">
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>
                <Link to="/login" className="inline-block mt-3 underline">Go to login</Link>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}