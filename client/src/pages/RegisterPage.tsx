import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { Select } from "../components/Select";
import { useRegisterMutation } from "../features/auth/auth.api";

const RegisterPage = () => {
  const navigate = useNavigate();
  const registerMutation = useRegisterMutation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"user" | "owner">("user");
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    try {
      await registerMutation.mutateAsync({ name, email, password, role });
      navigate("/login");
    } catch {
      setError("Could not register. Please check your details.");
    }
  };

  return (
    <div className="container-app flex min-h-[70vh] items-center justify-center py-10">
      <form onSubmit={onSubmit} className="glass w-full max-w-lg space-y-4 rounded-2xl p-6">
        <h1 className="text-2xl font-semibold text-white">Create your account</h1>
        <p className="text-sm text-fog/70">Join as a diner or a restaurant owner and start booking instantly.</p>
        <Input label="Name" value={name} onChange={(event) => setName(event.target.value)} required />
        <Input label="Email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        <Input
          label="Password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
        <Select label="Account Type" value={role} onChange={(event) => setRole(event.target.value as "user" | "owner")}>
          <option value="user">User</option>
          <option value="owner">Restaurant Owner</option>
        </Select>
        {error ? <p className="text-sm text-red-300">{error}</p> : null}
        <Button type="submit" className="w-full" disabled={registerMutation.isPending}>
          {registerMutation.isPending ? "Creating..." : "Register"}
        </Button>
        <p className="text-sm text-fog/70">
          Already have an account?{" "}
          <Link to="/login" className="text-mint">
            Sign in
          </Link>
        </p>
      </form>
    </div>
  );
};

export default RegisterPage;

