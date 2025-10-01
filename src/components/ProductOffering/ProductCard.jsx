import React from "react";
import { Box, Button, Grid, Paper, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";

import ArrowForwardIosRoundedIcon from "@mui/icons-material/ArrowForwardIosRounded";

const ProductCard = ({ heading, caption, Icon, pricing, onPurchaseClick }) => {
  const navigate = useNavigate();

  // Function to check if user is logged in
  const isUserLoggedIn = () => {
    const token = localStorage.getItem('idToken');
    const user = localStorage.getItem('user');
    return token && user;
  };

  const handlePurchaseClick = () => {
    // If a custom onPurchaseClick is provided, use it
    if (onPurchaseClick) {
      onPurchaseClick();
      return;
    }

    // Otherwise, use the default authentication logic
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
    <Paper
      component={Grid}
      container
      spacing={3}
      direction={"column"}
      elevation={0}
      sx={{
        width: "100%",
        maxWidth: 360,
        px: 3,
        py: 4,
        borderRadius: 2,
      }}
    >
      <Icon style={{ width: 40, height: 40 }} />
      <Grid container direction={"column"} spacing={1} width={"100%"}>
        <Typography variant="h4">{heading}</Typography>
        <Typography variant="caption" color="#3c3c3c">
          {caption}
        </Typography>
      </Grid>
      <Grid container alignItems={"center"} spacing={0}>
        <Grid container direction={"column"} spacing={0.5} flexGrow={1}>
          <Grid>
            <Typography variant="caption" color="#3c3c3c">
              Starts From
            </Typography>
          </Grid>
          <Grid>{pricing}</Grid>
        </Grid>
        <Grid>
          <Button
            variant="contained"
            endIcon={<ArrowForwardIosRoundedIcon />}
            sx={{ color: "text.secondary" }}
            onClick={handlePurchaseClick}
          >
            Purchase
          </Button>
        </Grid>
      </Grid>
    </Paper>
  );
};

export default ProductCard;