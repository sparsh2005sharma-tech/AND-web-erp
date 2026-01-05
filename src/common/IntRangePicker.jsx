/**
 * IntRangePicker Component
 * Dual input for selecting integer ranges (min-max values).
 * Displays validation errors for both start and end values.
 * Responsive layout with customizable spacing.
 */

import React from 'react';
import Grid  from '@mui/material/Grid';
import Input from './input';

const IntRangePicker = (props) => {
    const {
        firstLabel = "",
        secondLabel = "",
        firstValue = "",
        secondValue = "",
        firstError="",
        secondError="",
        firstOnChange = () => {},
        secondOnChange = () => {},
        sx={}
      } = props;

    return (
        <Grid container spacing={2} sx={sx}>
        <Grid size={{xs:6}}>
          <Input
          type="number"
            label={firstLabel}
            value={firstValue}
            onChange={firstOnChange}
            error={firstError}
            inputStyle={{marginTop:0}}
          />
        </Grid>
        <Grid size={{xs:6}}>
          <Input
          type="number"
            label={secondLabel}
            value={secondValue}
            onChange={secondOnChange}
            error={secondError}
            inputStyle={{marginTop:0}}
          />
        </Grid>
      </Grid>
  );
};

export default IntRangePicker;
