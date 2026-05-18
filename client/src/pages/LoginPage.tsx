import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { useLoginMutation } from "../features/auth/auth.api";

const LoginPage = () => {
  const navigate = useNavigate();
  const loginMutation = useLoginMutation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    try {
      await loginMutation.mutateAsync({ email, password });
      navigate("/dashboard");
    } catch {
      setError("Invalid credentials");
    }
  };

  return (
    <div className="container-app flex min-h-[70vh] items-center justify-center py-10">
      <form onSubmit={onSubmit} className="glass w-full max-w-md space-y-4 rounded-2xl p-6">
        <h1 className="text-2xl font-semibold text-white">Welcome back</h1>
        <p className="text-sm text-fog/70">Sign in to manage bookings, payments, and reviews.</p>
        <Input label="Email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        <Input
          label="Password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
        {error ? <p className="text-sm text-red-300">{error}</p> : null}
        <Button type="submit" className="w-full" disabled={loginMutation.isPending}>
          {loginMutation.isPending ? "Signing in..." : "Login"}
        </Button>
        <p className="text-sm text-fog/70">
          New here?{" "}
          <Link to="/register" className="text-mint">
            Create account
          </Link>
        </p>
      </form>
    </div>
  );
};

export default LoginPage;

