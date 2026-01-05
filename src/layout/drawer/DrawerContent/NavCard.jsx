/**
 * NavCard Component
 * Help/support card displayed at the bottom of navigation drawer.
 * Shows contact information (phone and email) with support image.
 * Includes link to documentation or help resources.
 * Only visible in open drawer state on desktop.
 */

import React from "react";
import Link from "@mui/material/Link";
import CardMedia from "@mui/material/CardMedia";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import MainCard from "@/common/MainCard";
import Btn from "@/common/btn";
import imagePaths from "@/utilities/imagePaths";
import  MailOutlined  from "@ant-design/icons/MailOutlined";
import  MobileOutlined  from "@ant-design/icons/MobileOutlined";

// ==============================|| DRAWER CONTENT - NAVIGATION CARD ||============================== //

const NavCard = () => {
  return (
    <MainCard sx={{ bgcolor: "grey.50", m: 2, mt: 2 }}>
      <Stack alignItems="center" spacing={1.0}>
        <CardMedia component="img" image={imagePaths.AvatarGroup} />
        <Stack alignItems="center">
          <Typography variant="h5">Help?</Typography>
          <Stack alignItems="center" direction="row">
            <MobileOutlined style={{fontSize:"0.825rem", color:"secondary"}} />
            <Typography variant="h6" color="secondary" whiteSpace="balance">
              +91-7275003880
            </Typography>
          </Stack>
          <Stack alignItems="center" direction="row">
            <MailOutlined style={{fontSize:"0.825rem", color:"secondary"}} />
            <Typography variant="h6" color="secondary" whiteSpace="balance">
              support@andsoftwares.com
            </Typography>
          </Stack>
        </Stack>

        <Btn
          title="Go To Site"
          variant="shadow"
          size="small"
          component={Link}
          href="https://andsoftwares.com/"
          target="_blank"
        />
      </Stack>
    </MainCard>
  );
};

export default NavCard;
