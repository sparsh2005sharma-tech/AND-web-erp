/**
 * Loadable Component
 * Higher-order component for lazy loading with suspense boundary.
 * Shows loader while components are being dynamically imported.
 * Used for code-splitting and performance optimization.
 */

import { Suspense } from 'react';
import Loader from './loader';



const Loadable = (Component) => (props) => {
  return (
    <Suspense fallback={<Loader />}>
      <Component {...props} />
    </Suspense>
  );
};

export default Loadable;
