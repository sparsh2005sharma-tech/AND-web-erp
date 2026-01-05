/**
 * DebouncedInput Component
 * Search input with debouncing to reduce excessive filter triggers.
 * Default 500ms delay before triggering onChange handler.
 * Includes search icon adornment for visual clarity.
 */

import React, { useEffect, useState } from 'react';
import OutlinedInput from '@mui/material/OutlinedInput';
import SearchOutlined from '@ant-design/icons/SearchOutlined';

// ==============================|| FILTER - INPUT ||============================== //

export default function DebouncedInput({
  value: initialValue,
  onFilterChange,
  debounce = 500,
  size,
  startAdornment = <SearchOutlined />,
  ...props
}) {
  const [value, setValue] = useState(initialValue);

  const handleInputChange = (event) => setValue(event.target.value);

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      onFilterChange(value);
    }, debounce);

    return () => clearTimeout(timeout);
    // eslint-disable-next-line
  }, [value]);

  return (
    <OutlinedInput
      {...props}
      value={value}
      onChange={handleInputChange}
      sx={{ minWidth: {md:100,lg:100,sm:100, xs:"100%"}}}
      {...(startAdornment && { startAdornment })}
      {...(size && { size })}
    />
  );
}

