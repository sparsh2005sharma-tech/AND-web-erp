/**
 * Input Component
 * Versatile text input with validation, password visibility toggle, and formatting.
 * Supports various types: text, number, password, email, date, tel.
 * Features: required validation, custom adornments, error states, and number constraints.
 */

// import React, { useState } from "react";
// import TextField from "@mui/material/TextField";
// import InputAdornment from "@mui/material/InputAdornment";
// import IconButton from "@mui/material/IconButton";
// import Stack from "@mui/material/Stack";
// import { useTheme } from "@mui/material/styles";
// import {
//   EyeOutlined,
//   EyeInvisibleOutlined,
//   CheckCircleOutlined,
//   CheckCircleFilled,
// } from "@ant-design/icons";
// import Title from "./title";

// const Input = (props) => {
//   const {
//     disable = false,
//     required = false,
//     label = "",
//     placeholder = "",
//     value = "",
//     disabled = false,
//     onChange = () => {},
//     onDoubleClick = () => {},
//     onBlur = () => {},
//     onVerify = () => {},
//     inputStyle = {},
//     type = "text",
//     lang = "en",
//     rows = null,
//     multiline = false,
//     maxLength = null,
//     error = "",
//     msg = "",
//     msgColor = "green",
//     alignRight = false,
//     endAdornment = null,
//     readOnly=false,
//     sx = {},
//     ...others
//   } = props;

//   const theme = useTheme(); // 👈 get MUI theme for breakpoints

//   const [showPassword, setShowPassword] = useState(false);
//   const [verified, setVerified] = useState(false);
//   const [iconColor, setIconColor] = useState("inherit");

//   const handleTogglePasswordVisibility = () => {
//     setShowPassword((prev) => !prev);
//   };

//   const handleVerifyClick = async () => {
//     try {
//       const verificationResult = await onVerify();
//       setVerified(verificationResult);

//       if (verificationResult) {
//         setIconColor("primary");
//       } else {
//         setIconColor("error");
//       }
//     } catch (error) {
//       console.error("Error during verification:", error);
//     }
//   };

//   return (
//     <Stack width="100%">
//       {!error && msg && (
//         <Title
//           title={msg}
//           titleStyle={{
//             fontSize: "12px",
//             color: msgColor,
//           }}
//           containerStyle={{ mt: -2.5 }}
//         />
//       )}
//       <TextField
//         disabled={disable}
//         required={required}
//         label={label}
//         placeholder={required ? `Enter ${label} *` : `Enter ${label}`}
//         variant="outlined"
//         rows={rows}
//         multiline={multiline}
//         fullWidth
//         value={type === "number" ? (value > 0 ? value : "") : value}
//         onKeyDown={(e) => {
//           if (type === "number") {
//             const allowedKeys = [
//               "Backspace",
//               "Tab",
//               "ArrowLeft",
//               "ArrowRight",
//               "Delete",
//             ];
//             if (e.ctrlKey || e.metaKey || allowedKeys.includes(e.key)) return;
//             if (!/^[0-9]$/.test(e.key)) e.preventDefault();
//           }
//         }}
//         onPaste={(e) => {
//           if (type === "number") {
//             const paste = e.clipboardData.getData("text");
//             if (!/^\d+$/.test(paste)) e.preventDefault();
//           }
//         }}
//         onBlur={(e) => {
//           if (type === "number") {
//             const onlyDigits = e.target.value.replace(/\D/g, "");
//             onChange?.({ target: { name: e.target.name, value: onlyDigits } });
//           }
//           onBlur?.(e);
//         }}
//         onChange={onChange}
//         onDoubleClick={onDoubleClick}
//         style={inputStyle}
//         sx={{
//           mt: msg && 1,
//           input: { textAlign: alignRight ? "right" : "left" },
//           "& .MuiInputBase-root": {
//             // responsive height
//             height: multiline
//               ? `calc(1.5em * ${rows} + 16px)`
//               : {
//                   xs: "40px", // small screens
//                   sm: "45px", // tablets
//                 },
//             alignItems: multiline ? "flex-start" : "center",
//           },
//           "& .MuiOutlinedInput-input": {
//             fontSize: {
//               xs: "0.85rem", // mobile
//               sm: "0.9rem",
//               md: "1rem", // desktop
//             },
//           },
//           "& .MuiOutlinedInput-input::placeholder": {
//             color: error ? "red" : "inherit",
//             fontSize: {
//               xs: "0.8rem",
//               sm: "0.9rem",
//               md: "1rem",
//             },
//           },
//           ...sx,
//         }}
//         inputProps={{ maxLength: maxLength }}
//         type={type === "number" ? "text" : showPassword ? "text" : type}
//         error={Boolean(error)}
//         helperText={error}
//         slotProps={{
//           input: {
//             autoComplete: "off",
//             lang: lang,
//             disabled: disabled,
//             readOnly:readOnly,
//             endAdornment: (
//               <InputAdornment position="end">
//                 {endAdornment && endAdornment}
//                 {type === "password" && (
//                   <IconButton onClick={handleTogglePasswordVisibility}>
//                     {showPassword ? (
//                       <EyeOutlined style={styles.icon()} />
//                     ) : (
//                       <EyeInvisibleOutlined style={styles.icon()} />
//                     )}
//                   </IconButton>
//                 )}
//                 {type === "verify" && (
//                   <IconButton onClick={handleVerifyClick} disabled={!value}>
//                     {verified ? (
//                       <CheckCircleFilled style={styles.icon("success")} />
//                     ) : (
//                       <CheckCircleOutlined style={styles.icon(iconColor)} />
//                     )}
//                   </IconButton>
//                 )}
//               </InputAdornment>
//             ),
//           },
//           inputLabel: {
//             style: { color: error ? "red" : "#7f7d7dc7" },
//           },
//         }}
//         {...others}
//       />
//     </Stack>
//   );
// };

// export default Input;

// const styles = {
//   icon: (color = "rgb(101 118 255 / 60%)") => ({
//     color,
//     fontSize: { xs: "16px", sm: "18px", lg: "20px" },
//   }),
// };

import React, { useState } from "react";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import { useTheme } from "@mui/material/styles";
import {
  EyeOutlined,
  EyeInvisibleOutlined,
  CheckCircleOutlined,
  CheckCircleFilled,
} from "@ant-design/icons";
import Title from "./title";

const Input = (props) => {
  const {
    disable = false,
    required = false,
    label = "",
    placeholder = "",
    value = "",
    disabled = false,
    onChange = () => {},
    onDoubleClick = () => {},
    onBlur = () => {},
    onVerify = () => {},
    inputStyle = {},
    type = "text",
    noOfDec = 2, // New prop: number of decimals for amt
    lang = "en",
    rows = null,
    multiline = false,
    maxLength = null,
    min = null, // new
    max = null, // new
    error = "",
    msg = "",
    msgColor = "green",
    alignRight = false,
    endAdornment = null,
    readOnly = false,
    sx = {},
    ...others
  } = props;

  const [showPassword, setShowPassword] = useState(false);
  const [verified, setVerified] = useState(false);
  const [iconColor, setIconColor] = useState("inherit");

  const handleTogglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  const handleVerifyClick = async () => {
    try {
      const verificationResult = await onVerify();
      setVerified(verificationResult);
      setIconColor(verificationResult ? "primary" : "error");
    } catch (error) {
      console.error("Error during verification:", error);
    }
  };

  const handleKeyDown = (e) => {
    if (type === "number" || type === "amt") {
      const allowedKeys = [
        "Backspace",
        "Tab",
        "ArrowLeft",
        "ArrowRight",
        "Delete",
      ];
      if (e.ctrlKey || e.metaKey || allowedKeys.includes(e.key)) return;

      if (type === "number") {
        if (!/^[0-9]$/.test(e.key)) e.preventDefault();

        // Check if next value > max or < min
        const nextValue = (e.target.value + e.key).replace(/[^0-9]/g, "");
        const num = parseInt(nextValue || "0", 10);
        if (max !== null && num > max) e.preventDefault();
        if (min !== null && num < min && nextValue.length > 0)
          e.preventDefault();
      }

      if (type === "amt") {
        // allow digits and one dot
        if (!/^[0-9.]$/.test(e.key)) e.preventDefault();
        if (e.key === "." && e.target.value.includes(".")) e.preventDefault();

        // Preview the next value as number
        const nextValue =
          e.key === "Backspace"
            ? e.target.value.slice(0, -1)
            : e.target.value + e.key;

        const num = parseFloat(nextValue);
        if (!isNaN(num)) {
          if (max !== null && num > max) e.preventDefault();
          if (min !== null && num < min && nextValue.length > 0)
            e.preventDefault();
        }
      }
    }
  };

  const handlePaste = (e) => {
    const paste = e.clipboardData.getData("text");
    if (type === "number" && !/^\d+$/.test(paste)) e.preventDefault();
    if (type === "amt" && !/^\d*\.?\d*$/.test(paste)) e.preventDefault();
  };

  const handleBlur = (e) => {
    let val = e.target.value;

    if (type === "number") {
      // integers only
      val = val.replace(/[^0-9]/g, "");
      let num = parseInt(val, 10) || 0;

      // enforce min/max if provided
      if (min !== null && num < min) num = min;
      if (max !== null && num > max) num = max;

      onChange({ target: { name: e.target.name, value: num.toString() } });
    }

    if (type === "amt") {
      // allow decimals
      let num = parseFloat(val);
      if (isNaN(num)) num = 0;

      // enforce min/max if provided
      if (min !== null && num < min) num = min;
      if (max !== null && num > max) num = max;

      const formatted = num.toFixed(noOfDec ?? 2);
      onChange({ target: { name: e.target.name, value: formatted } });
    }

    onBlur?.(e);
  };

  return (
    <Stack width="100%">
      {!error && msg && (
        <Title
          title={msg}
          titleStyle={{ fontSize: "12px", color: msgColor }}
          containerStyle={{ mt: -2.5 }}
        />
      )}
      <TextField
        disabled={disable}
        required={required}
        label={label}
        placeholder={`${placeholder || `Enter ${label}`}${
          required ? " *" : ""
        }`}
        variant="outlined"
        rows={rows}
        multiline={multiline}
        fullWidth
        // value={value}
        value={type === "number" ? (value > 0 ? value : "") : value}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        onBlur={handleBlur}
        onChange={onChange}
        onDoubleClick={onDoubleClick}
        style={inputStyle}
        sx={{
          mt: msg && 1,
          input: { textAlign: alignRight ? "right" : "left" },
          "& .MuiInputBase-root": {
            height: multiline
              ? `calc(1.5em * ${rows} + 16px)`
              : { xs: "40px", sm: "45px" },
            alignItems: multiline ? "flex-start" : "center",
          },
          "& .MuiOutlinedInput-input": {
            fontSize: { xs: "0.85rem", sm: "0.9rem", md: "1rem" },
            marginRight:endAdornment ? -2.5 : 0,
          },
          "& .MuiOutlinedInput-input::placeholder": {
            color: error ? "red" : "inherit",
            fontSize: { xs: "0.8rem", sm: "0.9rem", md: "1rem" },
          },
          "& .MuiInputAdornment-root": {
            paddingLeft: "0px",
          },
          ...sx,
        }}
        inputProps={{ maxLength: maxLength }}
        type={
          type === "number" || type === "amt"
            ? "text"
            : showPassword
            ? "text"
            : type
        }
        error={Boolean(error)}
        helperText={error}
        slotProps={{
          input: {
            autoComplete: "off",
            lang: lang,
            disabled: disabled,
            readOnly: readOnly,
            ...((endAdornment || type === "password" || type === "verify") && {
              endAdornment: (
                <InputAdornment position="end">
                  {endAdornment && endAdornment}
                  {type === "password" && (
                    <IconButton onClick={handleTogglePasswordVisibility}>
                      {showPassword ? (
                        <EyeOutlined style={styles.icon()} />
                      ) : (
                        <EyeInvisibleOutlined style={styles.icon()} />
                      )}
                    </IconButton>
                  )}
                  {type === "verify" && (
                    <IconButton onClick={handleVerifyClick} disabled={!value}>
                      {verified ? (
                        <CheckCircleFilled style={styles.icon("success")} />
                      ) : (
                        <CheckCircleOutlined style={styles.icon(iconColor)} />
                      )}
                    </IconButton>
                  )}
                </InputAdornment>
              ),
            }),
          },
          inputLabel: { style: { color: error ? "red" : "#7f7d7dc7" } },
        }}
        {...others}
      />
    </Stack>
  );
};

export default Input;

const styles = {
  icon: (color = "rgb(101 118 255 / 60%)") => ({
    color,
    fontSize: { xs: "16px", sm: "18px", lg: "20px" },
  }),
};
