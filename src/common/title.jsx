/**
 * Title Component
 * Typography wrapper for consistent title and subtitle rendering.
 * Supports two types: 'title' (larger) and 'subtitle' (default).
 * Customizable with inline styles and container styling.
 */

import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";



const Title = (props) => {
  const {
    title = "",
    type = "subtitle",
    titleStyle = {},
    containerStyle = {},
    className=""
  } = props;
  return (
    <Grid container sx={[styles.container, containerStyle]}>
      <Typography
      className={className}
        sx={[type === "title" ? styles.title : styles.subTitle, titleStyle]}
      >
        {title}
      </Typography>
    </Grid>
  );
};

export default Title;


const styles = {
  container: {
    display: "flex",
    alignItems: "center",
    padding: 0,
    margin: 0,
  },
  title: {
    fontFamily: 'Poppins',
    fontSize: "28px",
    color: "text.primary",
    fontWeight:400
  },
  subTitle: {
    fontFamily: '"Poppins", sans-serif',
    fontSize: {xs:"14px",sm:"16px"},
    // color: "text.secondary",
  },
};
