/**
 * ScrollTop Component
 * Automatically scrolls window to top when component mounts.
 * Smooth scrolling behavior for better user experience.
 * Used on route changes or page transitions.
 */

import { useEffect } from "react";



export default function ScrollTop({ children }) {
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'smooth'
    });
  }, []);

  return children || null;
}

