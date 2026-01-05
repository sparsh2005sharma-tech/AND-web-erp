/**
 * AuthFooter Component
 * Footer for authentication pages with copyright and privacy policy links.
 * Responsive layout that adapts between mobile and desktop views.
 */

import {Container, Link,Typography,Stack} from "@mui/material";

const AuthFooter = () => {
  return (
    <Container maxWidth="xl">
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent={{ xs: "center", sm: "space-between" }}
        spacing={2}
        textAlign={{ xs: "center", sm: "inherit" }}
      >
        <Typography variant="subtitle2" color="secondary">
          This site is protected by{" "}
          <Typography
            component={Link}
            variant="subtitle2"
            href="#"
            target="_blank"
            underline="hover"
          >
            Privacy Policy
          </Typography>
        </Typography>

        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={{ xs: 1, sm: 3 }}
          textAlign={{ xs: "center", sm: "inherit" }}
        >
          <Typography
            variant="subtitle2"
            color="secondary"
            component={Link}
            href="#"
            target="_blank"
            underline="hover"
          >
            Terms and Conditions
          </Typography>
          <Typography
            variant="subtitle2"
            color="secondary"
            component={Link}
            href="#"
            target="_blank"
            underline="hover"
          >
            Privacy Policy
          </Typography>
          <Typography
            variant="subtitle2"
            color="secondary"
            component={Link}
            href="#"
            target="_blank"
            underline="hover"
          >
            CA Privacy Notice
          </Typography>
        </Stack>
      </Stack>
    </Container>
  );
};

export default AuthFooter;
