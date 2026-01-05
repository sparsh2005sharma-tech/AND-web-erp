/**
 * MainCard Component
 * Versatile card container with header, content, and footer sections.
 * Supports: borders, shadows, dividers, secondary actions, and custom styling.
 * Used as primary content wrapper throughout the application.
 */

import { forwardRef } from "react";
import { useTheme } from "@mui/material/styles";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardHeader from "@mui/material/CardHeader";
import Divider from "@mui/material/Divider";
import Typography from "@mui/material/Typography";


const headerStyle = {
  pl: 2.5,
  pb: 0,
  "& .MuiCardHeader-action": { m: "0px auto", alignSelf: "center" },
};

const MainCard = (
  {
    border = false,
    boxShadow,
    children,
    subheader,
    content = true,
    contentSX = {},
    headerSX = {},
    darkTitle,
    divider = true,
    elevation,
    secondary,
    shadow,
    sx = {},
    title,
    titleVariant= "subtitle1",
    codeHighlight = false,
    codeString,
    modal = false,
    ...others
  },
  ref
) => {
  const theme = useTheme();

  return (
    <Card
      elevation={elevation || 0}
      sx={{
        position: "relative",
        border: border ? "1px solid" : "none",
        borderRadius: 2,
        borderColor: "grey.A800",
        boxShadow:
          boxShadow && !border ? shadow || theme.customShadows.z1 : "inherit",
        ":hover": {
          boxShadow: boxShadow ? shadow || theme.customShadows.z1 : "inherit",
        },
        ...(modal && {
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: { xs: `calc( 100% - 50px)`, sm: "auto" },
          "& .MuiCardContent-root": {
            overflowY: "auto",
            minHeight: "auto",
            maxHeight: `calc(100vh - 200px)`,
          },
        }),
        ...sx,
      }}
      ref={ref}
      {...others}
    >
      {/* card header and action */}
      {!darkTitle && title && (
        <CardHeader
          sx={headerSX}
          title={title}
          action={secondary}
          subheader={subheader}
          slotProps={{ title: { variant: titleVariant } }}
        />
      )}
      {darkTitle && title && (
        <CardHeader
          sx={{ ...headerSX, ...headerStyle }}
          title={<Typography variant="h4">{title}</Typography>}
          action={secondary}
        />
      )}

      {/* content & header divider */}
      {title && divider && <Divider />}

      {/* card content */}
      {content && <CardContent sx={contentSX}>{children}</CardContent>}
      {!content && children}
    </Card>
  );
};

export default forwardRef(MainCard);
