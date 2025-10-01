import React, { useState } from "react";
import {
  Box,
  Button,
  Divider,
  Grid,
  InputAdornment,
  TextField,
  Typography,
} from "@mui/material";
import SectionPadding from "../subComponents/SectionPadding";
import LockPersonIcon from "@mui/icons-material/LockPerson";
import MailRoundedIcon from "@mui/icons-material/MailRounded";
import GoogleIcon from "../../..//assets/icons/google.svg?react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import useAuth from "../../hooks/useAuth";

const Login = () => {
  const [userData, setUserData] = useState({
    email: "alipraise1000@gmail.com",
    psw: "StrongPass123",
  });

  const { isLoading, authSignInWithEmail, authSignInWithGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const signInUserWithGoogle = async () => {
    const isSuccessful = await authSignInWithGoogle();

    if (isSuccessful) {
      navigate("/account");
    } else {
      console.error("Something Went Wrong!");
    }
  };

  const signInUser = async () => {
    try {
      const response = await fetch(
        "https://sure-proxies-server.onrender.com/auth/login",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: userData.email,
            password: userData.psw,
          }),
        }
      );
      const data = await response.json();

      if (response.ok && data.idToken) {
        // Save token to localStorage
        localStorage.setItem("idToken", data.idToken);

        // Build user object including admin role if applicable
        let userObject = data.user || {};
        
        if (userObject.isAdmin || userObject.email === "alipraise1000@gmail.com") {
          userObject = { ...userObject, role: "admin" };
        } else {
          userObject = { ...userObject, role: "user" };
        }

        // Save user object
        localStorage.setItem("user", JSON.stringify(userObject));

  
        if (userObject.role === "admin") {
          navigate("/admin");
        } else {
          navigate("/account");
        }
      } else {
        console.error(data.message || "Something Went Wrong!");
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleDataChange = (field, event) => {
    setUserData((prev) => ({
      ...prev,
      [field]: event.target.value,
    }));
  };

  return (
    <Box component={SectionPadding} pt={8} height={"100vh"}>
      <Box sx={{ width: "100%", height: "100%", position: "relative" }}>
        <Grid container justifyContent={"center"}>
          <Typography variant="h5">Sign in to your account</Typography>
        </Grid>
        <Grid container pt={6} spacing={5} direction={"column"}>
          <Grid
            container
            spacing={5}
            direction={"column"}
            sx={{
              width: "100%",
              "& > *": {
                width: "100%",
                color: "text.primary",
              },
            }}
          >
            <Grid>
              <TextField
                name="email"
                value={userData.email}
                onChange={(ev) => handleDataChange("email", ev)}
                helperText="Enter your Email"
                variant="filled"
                label="Email"
                type="email"
                placeholder="Email"
                sx={{ width: "100%" }}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <MailRoundedIcon color="adornment" />
                      </InputAdornment>
                    ),
                  },
                }}
              />
            </Grid>
            <Grid>
              <TextField
                name="Password"
                value={userData.psw}
                onChange={(ev) => handleDataChange("psw", ev)}
                helperText="Enter your Password"
                variant="filled"
                label="Password"
                type="password"
                placeholder="Password"
                sx={{ width: "100%" }}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockPersonIcon color="adornment" />
                      </InputAdornment>
                    ),
                  },
                }}
              />
            </Grid>
            <Grid>
              <Button
                variant="contained"
                fullWidth
                onClick={signInUser}
                loading={isLoading}
                loadingPosition="start"
                sx={{ py: 2, color: "text.secondary" }}
              >
                Sign In
              </Button>
            </Grid>
          </Grid>
          <Grid container>
            <Divider sx={{ px: 1, color: "#3C3C3C", width: "100%" }}>
              <Typography variant="h5" px={2}>
                OR
              </Typography>
            </Divider>
          </Grid>
          <Grid container justifyContent={"center"}>
            <Button variant="outlined" fullWidth onClick={signInUserWithGoogle}>
              <GoogleIcon style={{ width: 30, height: 30, paddingRight: 8 }} />
              <Typography
                variant="caption"
                fontWeight={700}
                textTransform={"uppercase"}
                textAlign={"center"}
              >
                Sign In With Google
              </Typography>
            </Button>
          </Grid>
          <Grid container justifyContent={"center"}>
            <Typography
              variant="caption"
              fontWeight={700}
              sx={{ color: "#3C3C3C" }}
            >
              New to Sure Proxies?
              <Button
                to={"/signup"}
                component={Link}
                sx={{ color: "text.primary", textTransform: "capitalize" }}
              >
                Create Account
              </Button>
            </Typography>
          </Grid>
        </Grid>
        <Grid
          container
          justifyContent={"center"}
          sx={{ position: "absolute", bottom: 0, width: "100%" }}
        >
          <Typography variant="body2">@ Astro X Technologies 2025</Typography>
        </Grid>
        {location.state?.fromOrder && (
          <div style={{ color: "red", marginBottom: "1rem" }}>
            You need to be logged in to purchase a proxy.
          </div>
        )}
      </Box>
    </Box>
  );
};

export default Login;
