/**
 * LogoSection Component
 * Clickable logo component with navigation to default app path.
 * Supports both full logo and icon-only modes.
 * Only active as link when user is logged in.
 * Customizable destination and styling through props.
 */

import React from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import ButtonBase from "@mui/material/ButtonBase";
import { APP_DEFAULT_PATH } from "../../utilities/constant";
import imagePaths from "../../utilities/imagePaths";

const LogoSection = ({ reverse, isIcon, sx, to }) => {
  const { isLoggedIn } = useSelector((state) => state.auth);

  return (
    <ButtonBase
      disableRipple
      {...(isLoggedIn && {
        component: Link,
        to: !to ? APP_DEFAULT_PATH : to,
        sx,
      })}
    >
      {
        isIcon ? (
          <img src={imagePaths.LogoIcon} alt="logo" style={sx} />
        ) : (
          <img src={imagePaths.LogoName} alt="logo" width="200" />
        )
      }
    </ButtonBase>
  );
};

export default LogoSection;
