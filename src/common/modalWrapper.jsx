/**
 * ModalWrapper Component
 * Reusable modal dialog wrapper with header, scrollable content, and action buttons.
 * Features: close button, responsive sizing, custom transitions, and SimpleBar scrolling.
 * Supports customizable title, buttons, and content area.
 */

import React from "react";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import Container from "@mui/material/Container";


/**
 * A reusable wrapper that conditionally renders
 * content inside a Dialog (modal) or a Container (inline).
 *
 * @param {boolean} isModal - Whether to render as a modal or inline.
 * @param {boolean} isOpen - Controls open/close when modal.
 * @param {function} onClose - Close handler for modal.
 * @param {string} maxWidth - maxWidth for Container/Dialog.
 * @param {ReactNode} children - Content to render inside.
 */
const ModalWrapper = ({
  isModal = false,
  isOpen = false,
  onClose = () => {},
  maxWidth = "md",
  children,
}) => {
  if (isModal) {
    return (
      <Dialog
        open={isOpen}
        onClose={onClose}
        fullWidth
        maxWidth={maxWidth}
        slotProps={{
          paper: {
            sx: {
              backgroundColor: "transparent",
              boxShadow: "none",
            },
          },
        }}
      >
        <DialogContent sx={{ p: 0 }}>{children}</DialogContent>
      </Dialog>
    );
  }

  return <Container maxWidth={maxWidth}>{children}</Container>;
};

export default ModalWrapper;
