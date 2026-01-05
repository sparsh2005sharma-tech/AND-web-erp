/**
 * Header Component
 * Application top header with drawer toggle button and content area.
 * Responsive width adjustment based on drawer state.
 * Theme-aware AppBar with smooth transitions.
 * Contains menu toggle icon and HeaderContent with actions.
 */

import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { styled, useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";

import {
  DRAWER_WIDTH,
  MINI_DRAWER_WIDTH,
  MENU_ORIENTATION,
  THEME_MODE,
} from "@/utilities/constant";
import IconButton from "@/common/IconButton";
import MenuFoldOutlined from "@ant-design/icons/MenuFoldOutlined";
import MenuUnfoldOutlined from "@ant-design/icons/MenuUnfoldOutlined";
import { toggleDrawer } from "@/redux/slices/drawerSlice";
import HeaderContent from "./HeaderContent";

const AppBarStyled = styled(AppBar, {
  shouldForwardProp: (prop) => prop !== "open",
})(({ theme, open }) => ({
  zIndex: theme.zIndex.drawer + 1,
  transition: theme.transitions.create(["width", "margin"], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  ...(!open && {
    width: `calc(100% - ${theme.spacing(7.5)})`,
  }),
  ...(open && {
    marginLeft: DRAWER_WIDTH,
    width: `calc(100% - ${DRAWER_WIDTH}px)`,
    transition: theme.transitions.create(["width", "margin"], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
  }),
}));

const Header = () => {
  const { isOpen } = useSelector((state) => state.drawer) || {};
  const { menuOrientation, mode } = useSelector((state) => state.config) || {};
  const theme = useTheme();
  const downLG = useMediaQuery(theme.breakpoints.down("lg"));
  const isHorizontal =
    menuOrientation === MENU_ORIENTATION.HORIZONTAL && !downLG;
  const iconBackColor =
    mode === THEME_MODE.DARK ? "background.default" : "grey.100";
  const dispatch = useDispatch();

  const toggleSidebar = () => {
    dispatch(toggleDrawer());
  };

  // common header
  const mainHeader = (
    <Toolbar>
      {!isHorizontal ? (
        <IconButton
          aria-label="open drawer"
          onClick={() => toggleSidebar()}
          edge="start"
          color="secondary"
          variant="light"
          sx={{
            color: "text.primary",
            bgcolor: isOpen ? "transparent" : iconBackColor,
            ml: { xs: 0, lg: -2 },
          }}
        >
          {!isOpen ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
        </IconButton>
      ) : null}
      <HeaderContent />
    </Toolbar>
  );

  // app-bar params
  const appBar = {
    position: "fixed",
    color: "inherit",
    elevation: 0,
    sx: {
      borderBottom: "1px solid",
      borderBottomColor: "divider",
      zIndex: 1300,
      width: isHorizontal
        ? "100%"
        : {
            xs: "100%",
            lg: isOpen
              ? `calc(100% - ${DRAWER_WIDTH}px)`
              : `calc(100% - ${MINI_DRAWER_WIDTH}px)`,
          },
    },
  };

  return (
    <>
      {!downLG ? (
        <AppBarStyled open={isOpen} {...appBar}>
          {mainHeader}
        </AppBarStyled>
      ) : (
        <AppBar {...appBar}>{mainHeader}</AppBar>
      )}
    </>
  );
};

export default Header;
