import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-3 px-4 text-center">
      <h1 className="font-display text-6xl text-green-700">404</h1>
      <p className="text-slate-500">This page does not exist.</p>
      <Link
        to="/"
        className="bg-green-600 text-white rounded-xl px-5 py-2 font-medium"
      >
        Go home
      </Link>
    </div>
  );
};

export default NotFound;