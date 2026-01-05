/**
 * Dropdown Component
 * Standard select dropdown with error handling and responsive sizing.
 * Memoized for performance optimization in large forms.
 * Displays helper text for validation errors.
 */

import React,{memo,useRef} from "react";
import { FormControl, InputLabel, Select, MenuItem,FormHelperText } from "@mui/material";

const Dropdown = memo(({ label, value, data = [], onChange,error="",sx }) => {
  return (
    <FormControl
      fullWidth
      error={!!error}
      sx={{
        "& .MuiOutlinedInput-root": {
          height: { xs: "40px", sm: "45px" },
        },
        "& .MuiSelect-select": {
          display: "flex",
          alignItems: "center",
          py: 0, // remove vertical padding
          fontSize: { xs: "0.875rem", sm: "1rem" },
        },
        ...sx
      }}
    >
      <InputLabel>{label}</InputLabel>
      <Select
        value={value}
        label={label}
        onChange={(e) => onChange(e.target.value)}
      >
        {data.map((opt) => (
          <MenuItem key={opt.value} value={opt.value}>
            {opt.label}
          </MenuItem>
        ))}
      </Select>
      {error && <FormHelperText sx={{whiteSpace:"nowrap", color:"red"}}>{error}</FormHelperText>}
    </FormControl>
  );
});

export default Dropdown;
