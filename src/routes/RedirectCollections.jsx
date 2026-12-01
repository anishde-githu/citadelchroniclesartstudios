import { Navigate } from 'react-router-dom';

/** Legacy /collections/* URLs now live inside the unified Gallery. */
export default function RedirectCollections() {
  return <Navigate to="/gallery?view=collections" replace />;
}
