/**
 * NavItem Component
 * Individual navigation menu item with link, icon, and badge support.
 * Handles route matching for active state highlighting.
 * Supports external links, internal routing, and disabled states.
 * Displays chips for new/beta features and icons for visual identification.
 * Responsive behavior for horizontal and vertical menu orientations.
 * Auto-closes mobile drawer on navigation.
 */

import React from "react";
import { Link, useLocation, matchPath } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Typography from "@mui/material/Typography";
import Dot from "@/common/Dot";
import IconButton from "@/common/IconButton";
import {
  THEME_MODE,
  MENU_ORIENTATION,
  NAV_ACTION_TYPE,
} from "@/utilities/constant";
import { setDrawer } from "@/redux/slices/drawerSlice";

const NavItem = ({ item, level, isParents = false }) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const { isOpen } = useSelector((state) => state.drawer);
  const { mode, menuOrientation } = useSelector((state) => state.config);
  const downLG = useMediaQuery(theme.breakpoints.down("lg"));


// console.log('item', item)

  const toggleSidebar = (state) => {
    dispatch(setDrawer(state));
  };

  let itemTarget = "_self";
  if (item.target) {
    itemTarget = "_blank";
  }

  const Icon = item.icon;
  const itemIcon = item.icon ? (
    <Icon
      style={{
        fontSize: isOpen ? "1rem" : "1.25rem",
        ...(menuOrientation === MENU_ORIENTATION.HORIZONTAL &&
          isParents && { fontSize: 20, stroke: "1.5" }),
      }}
    />
  ) : (
    false
  );

  const { pathname } = useLocation();
  const isSelected = !!matchPath(
    { path: item?.link ? item.link : item.url, end: true },
    pathname
  );
  // console.log("dfjksdf", pathname, isSelected,item.url);
  const textColor = mode === THEME_MODE.DARK ? "grey.400" : "text.primary";
  const iconSelectedColor =
    mode === THEME_MODE.DARK && isOpen ? "text.primary" : "primary.main";

  return (
    <>
      {menuOrientation === MENU_ORIENTATION.VERTICAL || downLG ? (
        <Box sx={{ position: "relative" }}>
          <ListItemButton
            component={Link}
            to={item.url}
            state={{ mode: item.id, title:item.title }}
            target={itemTarget}
            disabled={item.disabled}
            selected={isSelected}
            sx={{
              zIndex: 1201,
              pl: isOpen ? `${level * 20}px` : 1.5,
              py: !isOpen && level === 1 ? 1.25 : 1,
              ...(isOpen && {
                "&:hover": {
                  bgcolor:
                    mode === THEME_MODE.DARK ? "divider" : "primary.lighter",
                },
                "&.Mui-selected": {
                  bgcolor:
                    mode === THEME_MODE.DARK ? "divider" : "primary.lighter",
                  borderRight: "2px solid",
                  borderColor: "primary.main",
                  color: iconSelectedColor,
                  "&:hover": {
                    color: iconSelectedColor,
                    bgcolor:
                      mode === THEME_MODE.DARK ? "divider" : "primary.lighter",
                  },
                },
              }),
              ...(!isOpen && {
                "&:hover": { bgcolor: "transparent" },
                "&.Mui-selected": {
                  "&:hover": { bgcolor: "transparent" },
                  bgcolor: "transparent",
                },
              }),
            }}
            {...(downLG && {
              onClick: () => toggleSidebar(false),
            })}
          >
            {itemIcon && (
              <ListItemIcon
                sx={{
                  minWidth: 28,
                  color: isSelected ? iconSelectedColor : textColor,
                  ...(!isOpen && {
                    borderRadius: 1.5,
                    width: 36,
                    height: 36,
                    alignItems: "center",
                    justifyContent: "center",
                    "&:hover": {
                      bgcolor:
                        mode === THEME_MODE.DARK
                          ? "secondary.light"
                          : "secondary.lighter",
                    },
                  }),
                  ...(!isOpen &&
                    isSelected && {
                      bgcolor:
                        mode === THEME_MODE.DARK
                          ? "primary.900"
                          : "primary.lighter",
                      "&:hover": {
                        bgcolor:
                          mode === THEME_MODE.DARK
                            ? "primary.darker"
                            : "primary.lighter",
                      },
                    }),
                }}
              >
                {itemIcon}
              </ListItemIcon>
            )}
            {(isOpen || (!isOpen && level !== 1)) && (
              <ListItemText
                primary={
                  <Typography
                    variant="h6"
                    sx={{
                      color: isSelected ? iconSelectedColor : textColor,
                      // whiteSpace: "normal",
                      // wordWrap: "break-word",
                    }}
                  >
                    {item.title}
                  </Typography>
                }
              />
            )}
            {(isOpen || (!isOpen && level !== 1)) && item.chip && (
              <Chip
                color={item.chip.color}
                variant={item.chip.variant}
                size={item.chip.size}
                label={item.chip.label}
                avatar={item.chip.avatar && <Avatar>{item.chip.avatar}</Avatar>}
              />
            )}
          </ListItemButton>
          {(isOpen || (!isOpen && level !== 1)) &&
            item?.actions &&
            item?.actions.map((action, index) => {
              const ActionIcon = action.icon;
              const callAction = action?.function;
              return (
                <IconButton
                  key={index}
                  {...(action.type === NAV_ACTION_TYPE.FUNCTION && {
                    onClick: (event) => {
                      event.stopPropagation();
                      callAction();
                    },
                  })}
                  {...(action.type === NAV_ACTION_TYPE.LINK && {
                    component: Link,
                    to: action.url,
                    state: { mode: item.id, title:item.title }, 
                    target: action.target ? "_blank" : "_self",
                  })}
                  color="secondary"
                  variant="outlined"
                  sx={{
                    position: "absolute",
                    top: 12,
                    right: 20,
                    zIndex: 1202,
                    width: 20,
                    height: 20,
                    mr: -1,
                    ml: 1,
                    color: "secondary.dark",
                    borderColor: isSelected
                      ? "primary.light"
                      : "secondary.light",
                    "&:hover": {
                      borderColor: isSelected
                        ? "primary.main"
                        : "secondary.main",
                    },
                  }}
                >
                  <ActionIcon style={{ fontSize: "0.625rem" }} />
                </IconButton>
              );
            })}
        </Box>
      ) : (
        <ListItemButton
          component={Link}
          to={item.url}
          state={{ mode: item.id, title:item.title }}
          target={itemTarget}
          disabled={item.disabled}
          selected={isSelected}
          sx={{
            zIndex: 1201,
            "&:hover": { bgcolor: "transparent" },
            ...(isParents && { p: 1, mr: 1 }),
            "&.Mui-selected": {
              bgcolor: "transparent",
              "&:hover": { bgcolor: "transparent" },
            },
          }}
        >
          {itemIcon && (
            <ListItemIcon
              sx={{
                minWidth: 28,
                ...(!isOpen && {
                  borderRadius: 1.5,
                  width: 28,
                  height: 28,
                  alignItems: "center",
                  justifyContent: "flex-start",
                  "&:hover": { bgcolor: "transparent" },
                }),
                ...(!isOpen &&
                  isSelected && {
                    bgcolor: "transparent",
                    "&:hover": { bgcolor: "transparent" },
                  }),
              }}
            >
              {itemIcon}
            </ListItemIcon>
          )}

          {!itemIcon && (
            <ListItemIcon
              sx={{
                color: isSelected ? "primary.main" : "secondary.dark",
                ...(!isOpen && {
                  borderRadius: 1.5,
                  alignItems: "center",
                  justifyContent: "flex-start",
                  "&:hover": { bgcolor: "transparent" },
                }),
                ...(!isOpen &&
                  isSelected && {
                    bgcolor: "transparent",
                    "&:hover": { bgcolor: "transparent" },
                  }),
              }}
            >
              <Dot size={4} color={isSelected ? "primary" : "secondary"} />
            </ListItemIcon>
          )}
          <ListItemText
            primary={
              <Typography
                variant="h6"
                color={isSelected ? "primary.main" : "secondary.dark"}
                // sx={{
                //   whiteSpace: "normal",
                //   wordWrap: "break-word",
                // }}
              >
                {item.title}
              </Typography>
            }
          />
          {(isOpen || (!isOpen && level !== 1)) && item.chip && (
            <Chip
              color={item.chip.color}
              variant={item.chip.variant}
              size={item.chip.size}
              label={item.chip.label}
              avatar={item.chip.avatar && <Avatar>{item.chip.avatar}</Avatar>}
            />
          )}
        </ListItemButton>
      )}
    </>
  );
};

export default NavItem;
