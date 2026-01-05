import { Fragment, React, useState } from "react";
import { useNavigate } from "react-router-dom";
import Grid from "@mui/material/Grid";
import { MainCard, Title } from "../../common";

import menuItem from "../../menu-items";

const Menu = () => {
  const navigate = useNavigate();
  const [menuItems, setMenuItems] = useState({ items: [...menuItem.items] });
  const [selectedItem, setSelectedItem] = useState({});

  const handleClick = (item) => {
    console.log("fgfg", item);
    if (item.type === "item") {
      navigate(item.url);
    } else {
      if (item.children) {
        setMenuItems({ items: [...item.children] });
      }
    }
    setSelectedItem(item);
  };

  const CardView = ({ title = "", onClick = () => {},  Icon,...others }) => (
    <MainCard

    sx={{
      display: "flex",
      flexDirection: "column",  // Stack the icon and title vertically
      alignItems: "center",  // Center them horizontally
      justifyContent: "center",  // Center them vertically
      textAlign: "center",  // Ensure text is centered
      background: "linear-gradient(135deg, #F4F6FF 0%, #E0E5FF 35%, #B9B2F3  70%, #6A5DE3  100%)",
      borderRadius: "16px",  // More pronounced rounded corners
      boxShadow: "0 10px 40px rgba(0, 0, 0, 0.1), 0 6px 16px rgba(0, 0, 0, 0.05)",  // Layered shadow for depth
      backgroundSize: "cover",  // Ensures the gradient fills the entire space
      transition: "transform 0.3s ease, box-shadow 0.3s ease, background 0.4s ease-in-out, filter 0.2s ease",
      filter: "brightness(0.98)",  // Adds a slight brightness adjustment for richness
      position: "relative",
      width: "100%",  // Ensure it takes up the full width of the container
      height: "100%",  // Ensure it takes up the full height of the container
  
      // Adding a subtle texture for a more luxurious feel
      "::before": {
        content: '""',
        position: "absolute",
        top: "0",
        left: "0",
        right: "0",
        bottom: "0",
        background: "url('https://www.transparenttextures.com/patterns/soft-mosaic.png')",
        opacity: "0.1",  // Very subtle texture overlay for depth
        borderRadius: "16px",
        pointerEvents: "none",  // Ensures it doesn’t interfere with interactions
      },
      
      // Hover Effects
      "&:hover": {
        transform: "scale(1.05)",
        boxShadow: "0 16px 50px rgba(0, 0, 0, 0.15), 0 10px 30px rgba(0, 0, 0, 0.05)",
        background: "linear-gradient(135deg, #B9B2F3 0%, #877CEA 30%, #E6F0FF 70%, #6A5DE3 100%)",
        filter: "brightness(1.02)",  // Brightens up a bit on hover for focus
      },
      "&::after": {
        content: '""',
        position: "absolute",
        bottom: "0",  // Place the line at the bottom of the card
        left: "0",  // Start from the left
        width: "0%",  // Initially, the line has 0 width
        height: "4px",  // Line thickness
        backgroundColor: "#f06400",  // Color of the line
        transition: "width 0.4s ease",  // Smooth transition for the line effect
      },
      "&::after": {
        width: "100%", // Expand the line to full width
      },
    }}
    onClick={onClick}
        {...others}
  >
    <Icon style={{ fontSize: 24, mb: 2 }} /> {/* Adjusted font size and margin-bottom */}
    <Title  type="title" title={title}  /> {/* Ensure title is centered */}
  </MainCard>
  
  );

  return (
    <>
      {selectedItem.type === "collapse" && (
        <Title type="title" title={selectedItem.title} />
      )}
      <Grid container spacing={2} display="flex" flexDirection="row">
        {menuItems.items.map((item, i) => (
          <Fragment key={i}>
            {item.type === "group" ? (
              // <Grid container spacing={2} >

              <Grid item xs={12} sm={6} md={3}>
                {item.children?.map((gItem, gI) => (
                  <CardView
                    key={gI}
                    Icon={gItem.icon}
                    onClick={() => handleClick(gItem)}
                    title={gItem.title}
                  />
                ))}
              </Grid>
            ) : (
              // </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <CardView
                     Icon={item.icon}
                  onClick={() => handleClick(item)}
                  title={item.title}
                />
              </Grid>
            )}
          </Fragment>
        ))}
      </Grid>
    </>
  );
};

export default Menu;
