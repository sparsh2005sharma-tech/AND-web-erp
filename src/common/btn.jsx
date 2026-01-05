/**
 * Btn Component
 * Reusable button wrapper with MUI Button styling.
 * Supports variants (contained, outlined, text), icons, and disabled states.
 * Customizable with container and button styles.
 */

// import React from "react";
// import Button from "@mui/material/Button";
// import Container from "@mui/material/Container";

// const Btn = (props) => {
//   const {
//     title = "",
//     disabled = false,
//     variant = "contained",
//     startIcon = null,
//     onClick = () => {},
//     containerSx = {},
//     btnStyle = {},
//     ...others
//   } = props;
//   return (
//     // <Container sx={containerSx}>
//     <Button
//       fullWidth
//       variant={variant}
//       size="large"
//       startIcon={startIcon && startIcon}
//       disabled={disabled}
//       onClick={onClick}
//       sx={[buttonStyles(variant), btnStyle]}
//       {...others}
//     >
//       {title}
//     </Button>
//     // </Container>
//   );
// };

// export default Btn;

// const buttonStyles = (variant) => {
//   const varInc = ["text", "outlined"].includes(variant);
//   return {
//     transition: "all 0.3s ease",
//     "&:hover": {
//       transform: "scale(1.1)",
//       backgroundColor: !varInc && "#6007dc",
//       color: varInc && "#6200ea",
//     },
//     fontSize: "15px",
//     fontWeight: "bold",
//     backgroundColor: varInc ? "transparent" : "#6200ea",
//     color: varInc ? "#6200ea" : "white",
//     borderRadius: "4px",
//     cursor: "pointer",
//     py: 1.1,
//   };
// };

import Button from "@mui/material/Button";
import { styled } from "@mui/system";

const commonStyles = {
  fontSize: "1rem",
  fontWeight: "bold",
  borderRadius: "8px",
  cursor: "pointer",
  py: 1.2,
  minWidth: {xs:"auto",sm:120},
  transition: "all 0.3s ease-in-out",
  "&:disabled": {
    cursor: "not-allowed",
    transform: "none",
  },
};

const StyledButton = styled(Button, {
  shouldForwardProp: (prop) => prop !== "btnStyle",
})(({ theme, variant, btnStyle }) => {
  const baseStyles = { ...commonStyles, ...btnStyle };

  switch (variant) {
    case "contained":
      return {
        ...baseStyles,
        bgcolor: theme.palette.primary.main,
        color: "white",
        boxShadow: "0 4px 10px rgba(0, 0, 0, 0.2)",
        "&:hover": {
          bgcolor: theme.palette.primary.dark,
          transform: "scale(1.1)",
          boxShadow: "0 6px 15px rgba(0, 0, 0, 0.3)",
        },
        "&:disabled": {
          bgcolor: theme.palette.grey[300],
          color: theme.palette.grey[500],
          boxShadow: "none",
        },
      };
    case "outlined":
      return {
        ...baseStyles,
        background: "transparent",
        color: theme.palette.primary.main,
        border: `2px solid ${theme.palette.primary.main}`,
        boxShadow: "none",
        "&:hover": {
          background: theme.palette.grey[100],
          borderColor: theme.palette.primary.dark,
          color: theme.palette.primary.dark,
          transform: "scale(1.1)",
          boxShadow: "0 2px 5px rgba(0, 0, 0, 0.1)",
        },
        "&:disabled": {
          borderColor: theme.palette.grey[300],
          color: theme.palette.grey[500],
          background: "transparent",
        },
      };
    case "text":
      return {
        ...baseStyles,
        background: "transparent",
        color: theme.palette.primary.main,
        boxShadow: "none",
        "&:hover": {
          color: theme.palette.primary.dark,
          transform: "scale(1.1)",
        },
        "&:disabled": {
          color: theme.palette.grey[500],
          background: "transparent",
        },
      };
    default:
      return baseStyles;
  }
});

const Btn = ({
  title = "",
  disabled = false,
  variant = "contained",
  startIcon = null,
  endIcon = null,
  onClick = () => {},
  btnStyle = {},
  ...others
}) => {
  return (
    <StyledButton
      fullWidth
      variant={variant}
      size="large"
      startIcon={startIcon}
      endIcon={endIcon}
      disabled={disabled}
      onClick={onClick}
      btnStyle={btnStyle}
      {...others}
    >
      {title}
    </StyledButton>
  );
};

export default Btn;
