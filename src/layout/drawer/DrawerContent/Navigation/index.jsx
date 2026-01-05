/**
 * Navigation Component
 * Main navigation menu builder rendering menu items from configuration.
 * Supports both vertical and horizontal menu orientations.
 * Filters menu items based on user type/permissions.
 * Dynamically renders NavGroup and NavItem components.
 * Handles horizontal menu with "More" items overflow.
 */

import { React, useState,useLayoutEffect } from "react";
import { useSelector } from "react-redux";
import useMediaQuery from "@mui/material/useMediaQuery";
import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import List from "@mui/material/List";
import Typography from "@mui/material/Typography";

import NavItem from "./NavItem";
import NavGroup from "./NavGroup";
import menuItem from "../../../../menu-items";
import {
  MENU_ORIENTATION,
  HORIZONTAL_MAX_ITEM,
} from "../../../../utilities/constant";

// ==============================|| DRAWER CONTENT - NAVIGATION ||============================== //

const Navigation = () => {
  const { menuOrientation } = useSelector((state) => state.config);
  const { isOpen } = useSelector((state) => state.drawer);
  const {user_type=""}= useSelector(state=>state.auth);
  const downLG = useMediaQuery((theme) => theme.breakpoints.down("lg"));

  const [selectedID, setSelectedID] = useState("");
  const [selectedItems, setSelectedItems] = useState("");
  const [selectedLevel, setSelectedLevel] = useState(0);
  const [menuItems, setMenuItems] = useState({ items: [...menuItem.items] });
  // const [menuItems, setMenuItems] = useState({ items: [] });

//   useLayoutEffect(() => {
// console.log('type', user_type);
//     const filteredItems = menuItem.items.map(group => {
//       if (group.children) {
//         const filteredChildren = group.children.map(item => {
//           if (item.children) {
//             return {
//               ...item,
//               children: item.children.filter(child => 
//                 Array.isArray(child.userType) ? child.userType.includes(user_type) : false
//               )
//             };
//           } else {    
//             return Array.isArray(item?.userType) && item?.userType?.includes(user_type) ? item : null ;
//           }
//         }).filter(item => item !== null && item !== undefined);
//         return {
//           ...group,
//           children: filteredChildren
//         };
//       }
//       return group;
//     }).filter(group => group?.children && group?.children?.length > 0);
//     setMenuItems({ items: filteredItems });
//     // eslint-disable-next-line
//   }, [user_type]);


  
  const isHorizontal = menuOrientation === MENU_ORIENTATION.HORIZONTAL && !downLG;

  const lastItem = isHorizontal ? HORIZONTAL_MAX_ITEM : null;
  let lastItemIndex = menuItems.items.length - 1;
  let remItems = [];
  let lastItemId;

  if (lastItem && lastItem < menuItems.items.length) {
    lastItemId = menuItems.items[lastItem - 1].id;
    lastItemIndex = lastItem - 1;
    remItems = menuItems.items
      .slice(lastItem - 1, menuItems.items.length)
      .map((item) => ({
        title: item.title,
        elements: item.children,
        icon: item.icon,
        ...(item.url && {
          url: item.url,
        }),
      }));
  }

  const navGroups = menuItems.items
  .slice(0, lastItemIndex + 1)
  .map((item, index) => {
    // console.log("Item Type:", item.type); 
    // console.log("Menu Items:", menuItems); 
    switch (item.type) {
      case "group":
        if (item.url && item.id !== lastItemId) {          
          return (
            <List key={item.id} {...(isHorizontal && { sx: { mt: 0.5 } })}>
              {!isHorizontal && index !== 0 && <Divider sx={{ my: 0.5 }} />}
              <NavItem item={item} level={1} isParents />
            </List>
          );
        }

        return (          
          <NavGroup
            key={item.id}
            setSelectedID={setSelectedID}
            setSelectedItems={setSelectedItems}
            setSelectedLevel={setSelectedLevel}
            selectedLevel={selectedLevel}
            selectedID={selectedID}
            selectedItems={selectedItems}
            lastItem={lastItem}
            remItems={remItems}
            lastItemId={lastItemId}
            item={item}
          />
        );
      default:
        return (
          <Typography key={item.id} variant="h6" color="error" align="center">
            Fix - Navigation Group
          </Typography>
        );
    }
  });


  return (
    <Box
      sx={{
        pt: isOpen ? (isHorizontal ? 0 : 2) : 0,
        ...(!isHorizontal && { "& > ul:first-of-type": { mt: 0 } }),
        display: isHorizontal ? { xs: "block", lg: "flex" } : "block",
      }}
    >
      {navGroups}
    </Box>
  );
}

export default Navigation;
