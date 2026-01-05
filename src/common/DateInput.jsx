/**
 * DateInput Component
 * Date picker with financial year constraints and validation.
 * Automatically sets max date to current financial year end (March 31).
 * Uses Day.js adapter for date handling and MUI X DatePicker.
 */

import React from "react";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";

const getFyEndDate = () => {
  const today = dayjs();
  const year = today.year();
  const month = today.month();
  return month < 3 ? `${year}-03-31` : `${year + 1}-03-31`;
};

const DateInput = (props) => {
  const {
    label = "",
    placeholder = "",
    value = "",
    onChange = () => {},
    sx = {},
    error = "",
    required = false,
    clearable = true,
    minDate = "2020-04-01",
    maxDate = getFyEndDate(),
    ...others
  } = props;
  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <DatePicker
        label={label}
        value={value ? dayjs(value) : null}
        onChange={onChange}
        format="DD/MM/YYYY"
        minDate={dayjs(minDate)}
        maxDate={dayjs(maxDate)}
        sx={{ ...styles.main, ...sx }}
        closeOnSelect={true}
        slotProps={{
          actionBar: { actions: ["today"] },
          field: { clearable: clearable },
          textField: {
            required: required,
            placeholder: placeholder,
            error: Boolean(error),
            helperText: Boolean(error) ? error : "",
            InputLabelProps: {
              style: { color: Boolean(error) ? "red" : "#7f7d7dc7" },
            },
            FormHelperTextProps: {
              style: { color: Boolean(error) ? "red" : "" },
            },
          },
        }}
        {...others}
      />
    </LocalizationProvider>
  );
};

export default DateInput;

const styles = {
  main: {
    width: "100%",
    ".MuiPickersOutlinedInput-root": {
      height: { xs: "40px", sm: "45px" },
    },
    ".MuiSvgIcon-root": { fill: "#5c5cf0", fontSize: "20px" },
  },
};
