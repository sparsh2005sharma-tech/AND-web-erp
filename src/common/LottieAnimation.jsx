/**
 * LottieAnimation Component
 * Wrapper for rendering Lottie JSON animations.
 * Auto-plays looping animations with responsive sizing and drop shadow effect.
 * Maintains aspect ratio and provides configurable dimensions.
 */

import React from "react";
import Box  from "@mui/material/Box";
import Lottie from "lottie-react";

const LottieAnimation = ({ src, height,width =550}) => {
  return (
    <Box
      component={Lottie}
      animationData={src}
      autoplay
      loop
      renderConfig={{preserveAspectRatio:"xMidYMid slice" }}
      sx={{
        height: height,
        width: "100%",
        maxWidth: width,
        filter: "drop-shadow(0 2px 4px #7265E6)",
      }}
    />
  );
};

export default LottieAnimation;
