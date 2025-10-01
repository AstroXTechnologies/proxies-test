import React, { useState } from "react";
import {
  Box,
  Button,
  Divider,
  Grid,
  InputAdornment,
  TextField,
  Typography,
  Alert,
} from "@mui/material";
import SectionPadding from "../subComponents/SectionPadding";

import LockPersonIcon from "@mui/icons-material/LockPerson";
import MailRoundedIcon from "@mui/icons-material/MailRounded";
import PersonIcon from "@mui/icons-material/Person";
import PhoneIcon from "@mui/icons-material/Phone";
import GoogleIcon from "../../../assets/icons/google.svg?react";
import { Link, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";

const SignUp = () => {
  const [userData, setUserData] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    psw: "",
  });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const { authWithGoogle } = useAuth();
  const navigate = useNavigate();

  // Function to create user using the specific endpoint
  const createUser = async (fullName, email, phoneNumber, password) => {
    try {
      const response = await fetch('https://sure-proxies-server.onrender.com/user/createUser', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fullName: fullName,
          email: email,
          phoneNumber: phoneNumber,
          password: password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to create user');
      }

      return { success: true, data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const signUpUserWithGoogle = async () => {
    setIsLoading(true);
    setError("");
    
    try {
      const isSuccessful = await authWithGoogle();

      if (isSuccessful) {
        navigate("/account");
      } else {
        setError("Google sign-up failed. Please try again.");
      }
    } catch (err) {
      setError("Something went wrong with Google sign-up.");
      console.error("Google sign-up error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box component={SectionPadding} pt={8} height={"100vh"}>
      <Box sx={{ width: "100%", height: "100%", position: "relative" }}>
        <Grid container justifyContent={"center"}>
          <Typography variant="h5">Create your Sure Proxies account</Typography>
        </Grid>
        
        {error && (
          <Grid container pt={2} justifyContent={"center"}>
            <Alert severity="error" sx={{ width: "100%" }}>
              {error}
            </Alert>
          </Grid>
        )}

        <Grid container pt={6} spacing={5} direction={"column"}>
          <SignUpForm
            userData={userData}
            setUserData={setUserData}
            isLoading={isLoading}
            setIsLoading={setIsLoading}
            createUser={createUser}
            navigate={navigate}
            setError={setError}
          />
          <Grid container>
            <Divider sx={{ px: 1, color: "#3C3C3C", width: "100%" }}>
              <Typography variant="h5" px={2}>
                OR
              </Typography>
            </Divider>
          </Grid>
          <Grid container justifyContent={"center"}>
            <Button 
              variant="outlined" 
              fullWidth 
              onClick={signUpUserWithGoogle}
              disabled={isLoading}
            >
              <GoogleIcon style={{ width: 30, height: 30, paddingRight: 8 }} />
              <Typography
                variant="caption"
                fontWeight={700}
                textTransform={"uppercase"}
                textAlign={"center"}
              >
                {isLoading ? "Signing Up..." : "Sign Up With Google"}
              </Typography>
            </Button>
          </Grid>
          <Grid container justifyContent={"center"}>
            <Typography
              variant="caption"
              fontWeight={700}
              sx={{ color: "#3C3C3C" }}
            >
              Already Have An Account?
              <Button
                to={"/login"}
                component={Link}
                sx={{ color: "text.primary", textTransform: "uppercase" }}
              >
                 SIGN IN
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
      </Box>
    </Box>
  );
};

export default SignUp;

const SignUpForm = ({
  userData,
  setUserData,
  isLoading,
  setIsLoading,
  createUser,
  navigate,
  setError,
}) => {
  const [formErrors, setFormErrors] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    psw: "",
  });

  const handleDataChange = (el, ev) => {
    setUserData((prev) => ({ ...prev, [el]: ev.target.value }));
    // Clear error when user starts typing
    if (formErrors[el]) {
      setFormErrors(prev => ({ ...prev, [el]: "" }));
    }
  };

  const validateForm = () => {
    const errors = {};
    
    // Full Name validation
    if (!userData.fullName.trim()) {
      errors.fullName = "Full name is required";
    } else if (userData.fullName.trim().length < 2) {
      errors.fullName = "Full name must be at least 2 characters";
    }
    
    // Email validation
    if (!userData.email.trim()) {
      errors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(userData.email)) {
      errors.email = "Email is invalid";
    }

    // Phone Number validation
    if (!userData.phoneNumber.trim()) {
      errors.phoneNumber = "Phone number is required";
    } else if (!/^\+?[\d\s\-\(\)]{10,}$/.test(userData.phoneNumber.replace(/\s/g, ''))) {
      errors.phoneNumber = "Please enter a valid phone number";
    }

    // Password validation
    if (!userData.psw.trim()) {
      errors.psw = "Password is required";
    } else if (userData.psw.length < 6) {
      errors.psw = "Password must be at least 6 characters";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const signUpUser = async () => {
    setError("");
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const result = await createUser(userData.fullName, userData.email, userData.phoneNumber, userData.psw);

      if (result.success) {
        // Successfully created user
        console.log("User created successfully:", result.data);
        
        // You might want to store user data in localStorage or context
        // localStorage.setItem('user', JSON.stringify(result.data.user));
        
        navigate("/account");
      } else {
        setError(result.error || "Failed to create account. Please try again.");
      }
    } catch (err) {
      setError("Network error. Please check your connection and try again.");
      console.error("Sign-up error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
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
          name="fullName"
          error={!!formErrors.fullName}
          value={userData.fullName}
          onChange={(ev) => handleDataChange("fullName", ev)}
          helperText={formErrors.fullName || "Enter your full name"}
          variant="filled"
          label="Full Name"
          type="text"
          placeholder="Full Name"
          sx={{ width: "100%" }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <PersonIcon color="adornment" />
                </InputAdornment>
              ),
            },
          }}
        />
      </Grid>
      <Grid>
        <TextField
          name="email"
          error={!!formErrors.email}
          value={userData.email}
          onChange={(ev) => handleDataChange("email", ev)}
          helperText={formErrors.email || "Enter your Email"}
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
          name="phoneNumber"
          error={!!formErrors.phoneNumber}
          value={userData.phoneNumber}
          onChange={(ev) => handleDataChange("phoneNumber", ev)}
          helperText={formErrors.phoneNumber || "Enter your phone number"}
          variant="filled"
          label="Phone Number"
          type="tel"
          placeholder="Phone Number"
          sx={{ width: "100%" }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <PhoneIcon color="adornment" />
                </InputAdornment>
              ),
            },
          }}
        />
      </Grid>
      <Grid>
        <TextField
          name="Password"
          error={!!formErrors.psw}
          value={userData.psw}
          onChange={(ev) => handleDataChange("psw", ev)}
          helperText={formErrors.psw || "Enter your Password (min 6 characters)"}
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
          onClick={signUpUser}
          disabled={isLoading}
          sx={{ py: 2, color: "text.secondary" }}
        >
          {isLoading ? "Creating Account..." : "Sign Up"}
        </Button>
      </Grid>
    </Grid>
  );
};