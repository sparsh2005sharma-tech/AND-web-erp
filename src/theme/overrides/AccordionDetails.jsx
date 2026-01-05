// ==============================|| OVERRIDES - ALERT TITLE ||============================== //

const AccordionDetails=(theme)=>{
  return {
    MuiAccordionDetails: {
      styleOverrides: {
        root: {
          padding: theme.spacing(2),
          borderTop: '1px solid',
          borderTopColor: theme.palette.secondary.light
        }
      }
    }
  };
}

export default AccordionDetails;