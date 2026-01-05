/**
 * ConfirmDialog Component
 * Confirmation dialog for delete operations with animated transitions.
 * Displays warning message and action buttons (cancel/delete).
 * Uses custom avatar icon and popup transition effects.
 */

import React from "react";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import { DeleteFilled } from "@ant-design/icons";
import { PopupTransition } from "./Transitions";
import Avatar from "./avatar";

const ConfirmDialog = ({ title = "", open, onClose, onDelete }) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      keepMounted
      TransitionComponent={PopupTransition}
      maxWidth="xs"
      aria-labelledby="column-delete-title"
      aria-describedby="column-delete-description"
    >
      <DialogContent>
        <Stack alignItems="center" spacing={3.5}>
          <Avatar
            color="error"
            sx={{ width: 72, height: 72, fontSize: "1.75rem" }}
          >
            <DeleteFilled />
          </Avatar>
          <Stack spacing={2}>
            <Typography variant="h4" align="center">
              Are you sure you want to delete?
            </Typography>
            <Typography align="center">
              By deleting
              <Typography variant="subtitle1" component="span">
                {' "'}
                {title}
                {'" '}
              </Typography>
              , all data related to {title} will also be deleted.
            </Typography>
          </Stack>
        </Stack>
      </DialogContent>

      {/* Action Buttons: Cancel and Delete */}
      <DialogActions>
        <Stack direction="row" spacing={2} sx={{ width: 1 }}>
          <Button
            fullWidth
            onClick={onClose}
            color="secondary"
            variant="outlined"
          >
            Cancel
          </Button>
          <Button
            fullWidth
            color="error"
            variant="contained"
            onClick={onDelete}
            autoFocus
          >
            Delete
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmDialog;
