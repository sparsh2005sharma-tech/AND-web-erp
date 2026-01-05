/**
 * Layout Component
 * Main application layout structure with drawer, header, footer, and content area.
 * Supports both horizontal and vertical menu orientations.
 * Responsive design with automatic drawer collapse on smaller screens.
 * Manages drawer state based on screen size and menu orientation.
 */

import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import useMediaQuery from "@mui/material/useMediaQuery";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Toolbar from "@mui/material/Toolbar";

import MainDrawer from "./drawer";
import Header from "./header";
import Footer from "./Footer";
import HorizontalBar from "./drawer/HorizontalBar";
import Breadcrumbs from "../common/breadcrumbs";
import { setDrawer } from "../redux/slices/drawerSlice";

import { MENU_ORIENTATION } from "../utilities/constant";
import ScrollTop from "../common/ScrollTop";

const Layout = () => {
  const dispatch = useDispatch();
  const { container, miniDrawer, menuOrientation } =
    useSelector((state) => state.config) || {};

  const downXL = useMediaQuery((theme) => theme.breakpoints.down("xl"));
  const downLG = useMediaQuery((theme) => theme.breakpoints.down("lg"));

  const isHorizontal =
    menuOrientation === MENU_ORIENTATION.HORIZONTAL && !downLG;

  useEffect(() => {
    if (!miniDrawer) {
      dispatch(setDrawer(!downXL));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [downXL]);

  // if (menuMasterLoading) return <LinearLoader />;

  return (
    <Box sx={{ display: "flex", width: "100%", overflowX: "hidden" }}>
      <div>
        <Header />
        {!isHorizontal ? <MainDrawer /> : <HorizontalBar />}
      </div>

      <Box
        component="main"
        sx={{
          width: { xs: "100%", md: "calc(100% - 260px)" },
          flexGrow: 1,
          px: 1,
        }}
      >
        <Toolbar sx={{ mt: isHorizontal ? 8 : "inherit" }} />
        <Container
          // maxWidth={container ? "xl" : false}
          maxWidth="calc(100vw - 110px)"
          sx={{
            ...(container && { px: { xs: 0, sm: 1 }, pt: 1 }),
            position: "relative",
            minHeight: "calc(100vh - 110px)",
            width: "100%",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Breadcrumbs />
          <ScrollTop>
            <Outlet />
          </ScrollTop>
        </Container>
        <Footer />
      </Box>
      {/* <AddCustomer /> */}
    </Box>
  );
};

export default Layout;
