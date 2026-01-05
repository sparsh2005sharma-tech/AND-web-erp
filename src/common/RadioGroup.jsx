import React, { useState } from "react";
import Radio from "@mui/material/Radio";
import MuiRadioGroup from "@mui/material/RadioGroup";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormControl from "@mui/material/FormControl";
import FormLabel from "@mui/material/FormLabel";

/**
 * RadioGroup Component
 *
 * A reusable radio button group that displays options horizontally and allows tooltips per option.
 *
 * @param {Object} props
 * @param {Array} props.options - Array of options { value: string, label: string, tooltip?: string, disabled?: boolean, onClick?: function }
 * @param {Object} props.sx - MUI style overrides
 * @param {string} props.title - Title for the radio group
 * @param {string} props.initialValue - Initial selected value
 * @param {function} props.onChange - Callback fired when selection changes
 */

const RadioGroup = (props) => {
  const {
    options = [],
    sx = {},
    title = "",
    initialValue = "",
    onChange = () => {},
    isRow=true
  } = props;
  const [selectedValue, setSelectedValue] = useState(initialValue);

  const handleChange = (event) => {
    setSelectedValue(event.target.value);
    if (onChange) {
      onChange(event);
    }
  };
  return (
    <FormControl
      component="fieldset"
      sx={{ border: "1px solid #a19f9fc7", borderRadius: 1, px: 2, ...sx }}
    >
      <FormLabel
        component="legend"
        sx={{ padding: "0 3px", marginLeft: "10px" }}
      >
        {title}
      </FormLabel>
      <MuiRadioGroup row={isRow} value={selectedValue} onChange={handleChange}>
        {options.map((option, index) => (
          <FormControlLabel
            key={index}
            value={option?.value ?? ""}
            control={<Radio />}
            label={option?.label ?? ""}
            disabled={option.disabled}
            onClick={option.onClick}
          />
        ))}
      </MuiRadioGroup>
    </FormControl>
  );
};

export default RadioGroup;
