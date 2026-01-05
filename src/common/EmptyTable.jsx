/**
 * EmptyTable Component
 * Placeholder displayed when table data is empty.
 * Shows animated Lottie illustration with "No Data" message.
 * Theme-aware styling for both light and dark modes.
 */

import { styled } from "@mui/material/styles";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { THEME_MODE } from "../utilities/constant";
import LottieAnimation from "./LottieAnimation";
import EmptyTableLottie from "../assets/dot-lottie/json/emty-table.json";

// ==============================|| EMPTY TABLE - NO DATA ||============================== //

const StyledGridOverlay = styled(Stack)(({ theme }) => ({
  height: "400px",
  "& .ant-empty-img-1": {
    fill:
      theme.palette.mode === THEME_MODE.DARK
        ? theme.palette.secondary[200]
        : theme.palette.secondary[400],
  },
  "& .ant-empty-img-2": {
    fill: theme.palette.secondary.light,
  },
  "& .ant-empty-img-3": {
    fill:
      theme.palette.mode === THEME_MODE.DARK
        ? theme.palette.secondary.A200
        : theme.palette.secondary[200],
  },
  "& .ant-empty-img-4": {
    fill:
      theme.palette.mode === THEME_MODE.DARK
        ? theme.palette.secondary.A300
        : theme.palette.secondary.A100,
  },
  "& .ant-empty-img-5": {
    fillOpacity: 0.95,
    fill: theme.palette.secondary.light,
  },
}));

export default function EmptyTable({ msg }) {
  return (
    <StyledGridOverlay alignItems="center" justifyContent="center" spacing={1}>
      <LottieAnimation
        src={EmptyTableLottie}
        width={220}
        height={200}
      />
      <Typography align="center" color="secondary">
        {msg}
      </Typography>
    </StyledGridOverlay>
  );
}
