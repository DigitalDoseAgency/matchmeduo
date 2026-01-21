import { Link } from "react-router";

const NotFound = () => {
  return (
    <div className="hero min-h-screen bg-base-200">
      <div className="hero-content text-center px-4">
        <div className="max-w-md w-full">
          <h1 className="text-6xl sm:text-8xl md:text-9xl font-bold text-primary">404</h1>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold py-4 sm:py-6">Page Not Found</h2>
          <p className="py-4 sm:py-6 text-sm sm:text-base">The page you're looking for doesn't exist.</p>
          <Link to="/" className="btn btn-primary btn-sm sm:btn-md">
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;