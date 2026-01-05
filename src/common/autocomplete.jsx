/**
 * Autocomplete Component
 * Enhanced MUI Autocomplete with support for single/multiple selections.
 * Features: loading states, custom option rendering, financial year formatting,
 * disabled options, and refresh functionality. Supports both solo and grouped modes.
 */

import React, { forwardRef } from "react";
import TextField from "@mui/material/TextField";
import MUIAutocomplete from "@mui/material/Autocomplete";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import ListItem from "@mui/material/ListItem";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";

import { formatFinancialYear } from "../utilities/utils";
import { RefreshOutlined } from "@mui/icons-material";

const Autocomplete = forwardRef((props, ref) => {
  const {
    required = false,
    label = "",
    data = [],
    value = "",
    solo = false,
    onChange = () => {},
    onRefresh = () => {},
    idKey = "id",
    labelKey = "name",
    error = "",
    placeholder = "",
    type = "",
    sx = {},
    textFieldSX = {},
    onBlur = () => {},
    onFocus = () => {},
    tagLimit = null,
    multiple = false,
    returnObj = false,
    readOnly = false,
    opDisable = () => {},
    closeOnSelect = false,
    isLoading = false,
    ...others
  } = props;

  const [open, setOpen] = React.useState(false);
  const refreshOption = { id: "__refresh__", name: "Refresh Data" };
  const optionsWithRefresh =
    typeof props.onRefresh === "function" ? [refreshOption, ...data] : data;

  const handleChange = (event, nv) => {
    // Handle refresh click
    if (!nv) {
      onChange(returnObj ? {} : multiple ? [] : "");
      return;
    }
    if (typeof props.onRefresh === "function") {
      if (multiple) {
        if (nv.find((item) => item.id === "__refresh__")) {
          onRefresh();
          return;
        }
      } else if (nv.id === "__refresh__") {
        onRefresh();
        return;
      }
    }

    let fv;
    if (multiple) {
      fv = nv
        .filter((item) => item.id !== "__refresh__")
        .map((item) => item[idKey]);
    } else {
      fv = nv ? nv[idKey] : "";
    }

    onChange(returnObj ? nv : fv);
  };

  // const handleChange = (event, nv) => {
  //   let fv;

  //   if (multiple) {
  //     // Format each value with double quotes if multiple
  //     fv = nv.map((item) => item?.[idKey]);
  //     // fv = nv.map((item) => {
  //     //   return `"${item[idKey]}"`;
  //     // });
  //   } else {
  //     // No double quotes for single value
  //     const value = nv ? nv[idKey] : "";
  //     fv = value;
  //   }

  //   // onChange(returnObj ? nv : multiple ? fv.join(", ") : fv);
  //   onChange(returnObj ? nv : fv);

  //   // console.log('Selected value:', multiple ? fv.join(", ") : fv);
  // };

  return (
    <MUIAutocomplete
      sx={sx}
      fullWidth
      multiple={multiple}
      openOnFocus
      disableCloseOnSelect={closeOnSelect}
      limitTags={tagLimit || (multiple ? 3 : 1)}
      open={open}
      freeSolo={solo}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
      readOnly={readOnly}
      onFocus={onFocus}
      loading={isLoading}
      options={optionsWithRefresh}
      value={
        multiple
          ? data.filter((option) => value.includes(option[idKey]))
          : data.find((option) => option[idKey] === value) ?? null
      }
      onBlur={onBlur}
      // onChange={(event, newValue) =>
      //   onChange(returnObj ? newValue || {} : newValue?.[idKey] || "")
      // }
      onChange={handleChange}
      onInputChange={(event, newInputValue, reason) => {
        if (solo && reason === "input") {
          onChange(newInputValue);
        }
      }}
      isOptionEqualToValue={(option, val) => {
        if (multiple) {
          return value.includes(option[idKey]);
        }
        return option === val;
      }}
      // getOptionLabel={(option) => {
      //   let label = option[labelKey];
      //   if (type === "finYear") {
      //     label = formatFinancialYear(option[labelKey]);
      //   }
      //   return label || "";
      // }}
      getOptionLabel={(option) => {
        if (option.id === "__refresh__") return "Refresh Data";
        let label = option[labelKey];
        if (type === "finYear") label = formatFinancialYear(option[labelKey]);
        return label || "";
      }}
      getOptionDisabled={(op) => opDisable(op)}
      renderOption={(props, option) => {
        if (option.id === "__refresh__") {
          return (
            <ListItem
              {...props}
              button
              onClick={() => alert("test")}
              sx={{ cursor: "pointer" }}
            >
              <ListItemIcon onClick={onRefresh} sx={{ minWidth: "40px" }}>
                <RefreshOutlined fontSize="small" />
              </ListItemIcon>
              <ListItemText primary="Refresh Data" />
            </ListItem>
          );
        }
        const { key, ...restProps } = props;
        return (
          <li key={option[idKey]} {...restProps}>
            {option[labelKey]}
          </li>
        );
      }}
      {...(multiple && {
        renderTags: (v, getTagProps) =>
          v.map((option, index) => {
            let label = option[labelKey];
            if (type === "finYear") {
              label = formatFinancialYear(option[labelKey]);
            }
            return (
              <Chip
                variant="light"
                label={label}
                {...getTagProps({ index })}
                key={option[idKey]}
                color="primary"
              />
            );
          }),
      })}
      renderInput={(params) => (
        <TextField
          {...params}
          inputRef={ref}
          required={required}
          label={label}
          placeholder={`${placeholder || `Select ${label}`}${
            required ? " *" : ""
          }`}
          error={!!error}
          helperText={error}
          fullWidth
          onBlur={onBlur}
          sx={{
            ...(!multiple && {
              "& .MuiInputBase-root": {
                height: { xs: "40px", sm: "45px" },
              },
            }),
            ...textFieldSX,
          }}
          slotProps={{
            input: {
              ...params.InputProps,
              endAdornment: (
                <React.Fragment>
                  {isLoading ? (
                    <CircularProgress color="inherit" size={20} />
                  ) : null}
                  {params.InputProps.endAdornment}
                </React.Fragment>
              ),
            },
            inputLabel: {
              style: { color: error ? "red" : "#7f7d7dc7" },
            },
          }}
        />
      )}
      {...others}
    />
  );
});

export default Autocomplete;
