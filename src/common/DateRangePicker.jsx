/**
 * DateRangePicker Component
 * Dual date picker for selecting date ranges (from-to).
 * Responsive layout with configurable direction and spacing.
 * Displays validation errors for both start and end dates.
 */

import React from "react";
import Grid from "@mui/material/Grid";
import useMediaQuery from "@mui/material/useMediaQuery";
import DateInput from "./DateInput";

const DateRangePicker = (props) => {
  const {
    required = false,
    firstLabel = "",
    secondLabel = "",
    firstValue = "",
    secondValue = "",
    firstError = "",
    secondError = "",
    firstOnChange = () => {},
    secondOnChange = () => {},
    direction="row",
    space=1,
    sx = {},
  } = props;
  const xsRange = useMediaQuery("(min-width:440px) and (max-width:765px)");
  return (
    <Grid container direction={direction} spacing={space} sx={sx}>
      <Grid size={{ xs: xsRange ? 6 : 12,sm:6}}>
        <DateInput
          required={required}
          label={firstLabel}
          value={firstValue}
          onChange={firstOnChange}
          error={firstError}
        />
      </Grid>
      <Grid size={{ xs:   xsRange ? 6 : 12,sm:6 }}>
        <DateInput
          required={required}
          label={secondLabel}
          value={secondValue}
          onChange={secondOnChange}
          error={secondError}
        />
      </Grid>
    </Grid>
  );
};

export default DateRangePicker;
