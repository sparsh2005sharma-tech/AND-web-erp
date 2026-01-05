/**
 * HeaderContent Component
 * Content area of the header displaying app title and action buttons.
 * Shows fullscreen toggle and user profile on desktop.
 * Responsive layout with title emphasis on mobile devices.
 */

import React from "react";
import useMediaQuery from "@mui/material/useMediaQuery";
import Box from "@mui/material/Box";
import Profile from "../../common/profile";
import FullScreen from "../../common/FullScreen";
import Title from "../../common/title";

const HeaderContent = () => {
  const downLG = useMediaQuery((theme) => theme.breakpoints.down("lg"));

  return (
    <>
    <Title title="SB International" type="title" containerStyle={{ width: "100%", ml: 1}} titleStyle={{fontSize:{xs:18,sm:20},fontWeight:"bold"}}/>
      {downLG && <Box sx={{ width: "100%", ml: 1 }} />}
      {!downLG && <FullScreen />}
      {!downLG && <Profile />}
    </>
  );
};

export default HeaderContent;
