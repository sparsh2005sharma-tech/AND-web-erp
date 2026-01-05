/**
 * Toast Component
 * Global notification system using MUI Snackbar.
 * Supports multiple transition types: slide (left/up/right/down), grow, fade.
 * Manages toast state through Redux with auto-dismiss and manual close.
 * Different alert severities: success, error, warning, info.
 */

import React from "react";
import { useSelector, useDispatch } from "react-redux";
import MuiSnackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Slide from "@mui/material/Slide";
import Grow from "@mui/material/Grow";
import Fade from "@mui/material/Fade";
import IconButton from "@mui/material/IconButton";

import { hideToast } from "../redux/slices/commonSlice";
import CloseOutlined from "@ant-design/icons/CloseOutlined";

function TransitionSlideLeft(props) {
  return <Slide {...props} direction="left" />;
}

function TransitionSlideUp(props) {
  return <Slide {...props} direction="up" />;
}

function TransitionSlideRight(props) {
  return <Slide {...props} direction="right" />;
}

function TransitionSlideDown(props) {
  return <Slide {...props} direction="down" />;
}

function GrowTransition(props) {
  return <Grow {...props} />;
}

const animation = {
  SlideLeft: TransitionSlideLeft,
  SlideUp: TransitionSlideUp,
  SlideRight: TransitionSlideRight,
  SlideDown: TransitionSlideDown,
  Grow: GrowTransition,
  Fade,
};

export default function Toast() {
  const dispatch = useDispatch();
  const {
    toastMessage,
    toastVariant,
    toastAnchorOrigin,
    toastTransition,
    toastAlert,
    toastActionButton,
    toastCloseButton,
  } = useSelector((state) => state.common);

  const handleClose = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    dispatch(hideToast());
  };

  return (
    <>
      {toastVariant === "default" && (
        <MuiSnackbar
          anchorOrigin={toastAnchorOrigin}
          open={Boolean(toastMessage)}
          autoHideDuration={2000}
          onClose={handleClose}
          message={toastMessage}
          TransitionComponent={animation[toastTransition]}
          action={
            <>
              {toastActionButton && (
                <Button color="secondary" size="small" onClick={handleClose}>
                  UNDO
                </Button>
              )}
              {toastCloseButton && (
                <IconButton
                  size="small"
                  aria-label="close"
                  color="inherit"
                  onClick={handleClose}
                  sx={{ mt: 0.25 }}
                >
                  <CloseOutlined />
                </IconButton>
              )}
            </>
          }
        />
      )}
      {toastVariant === "alert" && (
        <MuiSnackbar
          TransitionComponent={animation[toastTransition]}
          anchorOrigin={toastAnchorOrigin}
          open={Boolean(toastMessage)}
          autoHideDuration={2000}
          onClose={handleClose}
        >
          <Alert
            variant={toastAlert.variant}
            color={toastAlert.color}
            action={
              <>
                {toastActionButton && (
                  <Button
                    color={toastAlert.color}
                    size="small"
                    onClick={handleClose}
                  >
                    UNDO
                  </Button>
                )}
                {toastCloseButton && (
                  <IconButton
                    sx={{ mt: 0.25 }}
                    size="small"
                    aria-label="close"
                    variant="contained"
                    color="inherit"
                    onClick={handleClose}
                  >
                    <CloseOutlined />
                  </IconButton>
                )}
              </>
            }
            sx={{
              ...(toastAlert.variant === "outlined" && {
                bgcolor: "grey.0",
              }),
            }}
          >
            {toastMessage}
          </Alert>
        </MuiSnackbar>
      )}
    </>
  );
}
