import { useState,useEffect } from "react";
import {debounce} from "@mui/material";

/**
 * Debounces a value by the specified delay.
 * @param {any} value - The value to debounce
 * @param {number} delay - Delay in ms
 * @returns {any} - Debounced value
 */
const useDebounce= (value, delay = 300) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const debounced = debounce((val) => setDebouncedValue(val), delay);
    debounced(value);

    return () => debounced.clear(); // clean up
  }, [value, delay]);

  return debouncedValue;
};

export default useDebounce

