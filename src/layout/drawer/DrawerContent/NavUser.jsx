/**
 * NavUser Component
 * User profile section in mobile drawer with expandable menu.
 * Displays user avatar, name, and role with logout option.
 * Expandable menu shows additional user actions.
 * Only visible on mobile/tablet (LG breakpoint and below).
 */

import { React, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { styled } from "@mui/material/styles";
import Box from "@mui/material/Box";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemAvatar from "@mui/material/ListItemAvatar";
import ListItemText from "@mui/material/ListItemText";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import { RightOutlined } from "@ant-design/icons";

import { logoutUser } from "@/redux/slices/authSlice";
import Avatar from "@/common/avatar";
import IconButton from "@/common/IconButton";
import { setLoader, showToast } from "@/redux/slices/commonSlice";

const ExpandMore = styled(IconButton, {
  shouldForwardProp: (prop) =>
    prop !== "theme" && prop !== "expand" && prop !== "isOpen",
})(({ theme, expand, isOpen }) => ({
  transform: !expand ? "rotate(0deg)" : "rotate(-90deg)",
  marginLeft: "auto",
  color: theme.palette.secondary.dark,
  transition: theme.transitions.create("transform", {
    duration: theme.transitions.duration.shortest,
  }),
  ...(!isOpen && {
    opacity: 0,
    width: 50,
    height: 50,
  }),
}));

export default function NavUser() {
  const dispatch = useDispatch();
  const { isOpen } = useSelector((state) => state.drawer);
  const { user_details = {}, user_type = "" } = useSelector(
    (state) => state.auth
  );

  const handleLogout = async () => {
    dispatch(setLoader(true));
    try {
      dispatch(logoutUser());
      dispatch(showToast({ message: "Logout Successful" }));
      dispatch(setLoader(false));
    } catch (err) {
      console.error(err);
      dispatch(setLoader(false));
    }
  };

  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  return (
    <Box
      sx={{
        p: 1.25,
        px: !isOpen ? 1.25 : 3,
        borderTop: "2px solid",
        borderTopColor: "divider",
      }}
    >
      <List disablePadding>
        <ListItem
          disablePadding
          secondaryAction={
            <ExpandMore
              expand={open}
              isOpen={isOpen}
              id="basic-button"
              aria-controls={open ? "basic-menu" : undefined}
              aria-haspopup="true"
              aria-expanded={open ? "true" : undefined}
              onClick={handleClick}
              aria-label="show more"
            >
              <RightOutlined style={{ fontSize: "0.625rem" }} />
            </ExpandMore>
          }
          sx={{
            "& .MuiListItemSecondaryAction-root": {
              right: !isOpen ? -20 : -16,
            },
          }}
        >
          <ListItemAvatar>
            <Avatar
              alt="Avatar"
              sx={{ ...(isOpen && { width: 46, height: 46 }) }}
            />
          </ListItemAvatar>
          <ListItemText
            primary={user_details?.userDisplayName?.toUpperCase() ?? ""}
            secondary={user_type}
            // sx={{whiteSpace:"wrap"}}
          />
        </ListItem>
      </List>
      <Menu
        id="basic-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        MenuListProps={{ "aria-labelledby": "basic-button" }}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        transformOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <MenuItem onClick={handleLogout}>Logout</MenuItem>
        {/* <MenuItem
          component={Link}
          to="/apps/profiles/user/personal"
          onClick={handleClose}
        >
          Profile
        </MenuItem>
        <MenuItem
          component={Link}
          to="/apps/profiles/account/basic"
          onClick={handleClose}
        >
          My account
        </MenuItem> */}
      </Menu>
    </Box>
  );
}
