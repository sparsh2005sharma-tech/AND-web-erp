/**
 * Breadcrumbs Component
 * Navigation breadcrumbs with current route path display.
 * Shows last update timestamp with formatted date/time.
 * Responsive design with truncation for mobile views.
 */

import React, { useEffect } from "react";
import { useLocation, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import MUIBreadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import { localStorageKeys } from "../utilities/constant";
import { formatFullDateTime, formatDate } from "../utilities/utils";


const Breadcrumbs = () => {
    const dispatch=useDispatch()
  const location = useLocation();
  const { lastUpdate,isInitialLoad } = useSelector((state) => state.common);

  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));
  // console.log("lastUpdate", lastUpdate,lastUpdate?.path,location.pathname.replace(/^\/+/, '') );
  useEffect(() => {
    sessionStorage.setItem(localStorageKeys.last_visited_path, location?.pathname ?? "");
  }, [location?.pathname]);

  const pathnames = location?.pathname.split("/").filter((x) => x);
  const { mode = "create",path="" } = JSON.parse(sessionStorage.getItem(localStorageKeys.edit_mode )) || {}
  const title = location?.state?.title ?? "";

  const formatBreadcrumb = (breadcrumb) => {
    let words = breadcrumb
      .split("-")
      .map(
        (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
      );
    return words.join(" ");
  };

  const getBreadcrumbText = (breadcrumb) => {
    const formattedBreadcrumb = formatBreadcrumb(breadcrumb);
    if ((location.pathname===path && mode === "edit") || mode==="create") {
      return formattedBreadcrumb.replace("Create Edit", mode==="edit" ? "Update" : "Create");
    }
    return formattedBreadcrumb;
  };

  const getPageTitle = () => {
    let text = "";
    // const match = location.pathname === pathNames.Info(gstrMode);
    // if (match) {
    //   text = pageTitle;
    // } else 
    if (!!title) {
      text = title;
    } else if (pathnames.length > 0) {
      text = getBreadcrumbText(pathnames[pathnames.length - 1]);
    } else {
      text = "";
    }
    return text;
  };

  return (
    <Box mb={1}>
      <MUIBreadcrumbs aria-label="breadcrumb">
        <Link to="/" style={{ textDecoration: "none", color: "inherit" }}>
          Home
        </Link>
        {pathnames.map((value, index) => {
          const to = `/${pathnames.slice(0, index + 1).join("/")}`;
          const formattedBreadcrumb = getBreadcrumbText(value);

          return (
            <Link
              to="/"
              style={{ textDecoration: "none", color: "inherit" }}
              key={index}
            >
              {formattedBreadcrumb}
            </Link>
          );
        })}
      </MUIBreadcrumbs>
      <Stack
        direction={isSmallScreen ? "column" : "row"}
        alignItems={isSmallScreen ? "flex-start" : "center"}
        mt={1}
        justifyContent="space-between"
        spacing={isSmallScreen ? 1 : 0}
        sx={{ width: "100%" }}
      >
        <Typography
          variant={isSmallScreen ? "h4" : "h3"}
          component="h2"
          fontWeight={500}
          sx={{ wordBreak: "break-word" }}
        >
          {getPageTitle()}
        </Typography>
        {lastUpdate?.path === location.pathname && lastUpdate?.date && !isInitialLoad &&(
          <Typography
            variant={isSmallScreen ? "body2" : "h6"}
            component="h3"
            color="textSecondary"
            sx={{ marginTop: isSmallScreen ? theme.spacing(1) : 0 }}
          >
            Last Updated:&nbsp;
            <Tooltip title={formatFullDateTime(lastUpdate?.date ?? "")}>
              <span>{formatDate(lastUpdate?.date ?? "")}</span>
            </Tooltip>
          </Typography>
        )}
      </Stack>
    </Box>
  );
};

export default Breadcrumbs;