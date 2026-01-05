/**
 * AutocompleteWithInt Component
 * Simplified autocomplete for multiple integer-based selections.
 * Displays selected options as chips with configurable ID and label keys.
 */

import React from "react";
import {Autocomplete,TextField, Grid} from "@mui/material";

const AutocompleteWithInt = (props) => {
  const {
    label = "",
    data = [],
    idKey = "id",
    labelKey = "name",
    selectedOptions = [],
    onChange = () => {},
  } = props;

  return (
    <Grid container size={{xs:12}}>
      <Autocomplete
        multiple
        options={data}
        value={selectedOptions}
        getOptionLabel={(option) => option[labelKey]}
        isOptionEqualToValue={(option, value) => option[idKey] === value[idKey]}
        onChange={(event, newValue) => {
          onChange(newValue);
        }}
        renderInput={(params) => (
          <TextField
            {...params}
            label={label}
            variant="outlined"
            fullWidth
            InputLabelProps={{
              style: { color: "#7f7d7dc7" },
            }}
          />
        )}
      />
    </Grid>
  );
};

export default AutocompleteWithInt;
