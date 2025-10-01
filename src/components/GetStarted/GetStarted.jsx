import React from "react";
import { Box, Button, Grid, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import SectionPadding from "../subComponents/SectionPadding";

import infoBg from "../../../assets/imgs/info-bg.png";

const GetStarted = () => {
  const navigate = useNavigate();

  // Function to check if user is logged in
  const isUserLoggedIn = () => {
    const token = localStorage.getItem('idToken');
    const user = localStorage.getItem('user');
    return token && user;
  };

  const handleGetStartedClick = () => {
    if (isUserLoggedIn()) {
      // User is logged in, check if they're admin or regular user
      const userString = localStorage.getItem('user');
      const user = userString ? JSON.parse(userString) : null;
      
      if (user?.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/account');
      }
    } else {
      // User is not logged in, redirect to login with message
      navigate('/login', { 
        state: { 
          fromOrder: true // This matches your existing logic in Login component
        } 
      });
    }
  };

  return (
    <Box
      component={SectionPadding}
      mt={10}
      pb={8}
      sx={{ bgcolor: "primary.dark", position: "relative", zIndex: 1 }}
    >
      <Grid
        container
        direction={"column"}
        width={"100%"}
        spacing={4}
        alignItems={"center"}
        sx={{
          "& > *": {
            maxWidth: 400,
          },
        }}
      >
        <Grid>
          <Typography variant="h2" textAlign={"center"} color="text.secondary">
            Ready to Experience Seamless Browsing?
          </Typography>
        </Grid>
        <Grid>
          <Typography
            variant="body2"
            textAlign={"center"}
            sx={{ color: "#BAB8B8" }}
          >
            Unlock speed, privacy, and freedom — start today with{" "}
            <Typography
              component={"span"}
              sx={{
                color: "text.secondary",
                textTransform: "uppercase",
                fontWeight: 700,
              }}
            >
              Sure Proxies
            </Typography>
          </Typography>
        </Grid>
        <Grid
          container
          direction={"column"}
          spacing={3}
          width={"100%"}
          alignItems={"center"}
          sx={{
            "& > button": {
              color: "text.secondary",
            },
          }}
        >
          <Button variant="contained" onClick={handleGetStartedClick}>
            Get Started Now
          </Button>
          <Button variant="outlined">Learn How To Use Proxy</Button>
        </Grid>
      </Grid>
      <img
        src={infoBg}
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: -1,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: 0.5,
        }}
      />
    </Box>
  );
};

export default GetStarted;