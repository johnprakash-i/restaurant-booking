import { Link } from "react-router-dom";
import { Button } from "../components/Button";

const NotFoundPage = () => (
  <div className="container-app flex min-h-[65vh] flex-col items-center justify-center gap-4 py-10 text-center">
    <p className="text-sm uppercase tracking-[0.2em] text-fog/60">404</p>
    <h1 className="text-4xl font-semibold text-white">Page not found</h1>
    <p className="max-w-md text-fog/70">The page you are looking for does not exist or has moved.</p>
    <Link to="/">
      <Button>Back to Home</Button>
    </Link>
  </div>
);

export default NotFoundPage;

