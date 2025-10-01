import React, { useState, useEffect } from "react";
import {
  AppBar,
  Box,
  Button,
  Grid,
  IconButton,
  Toolbar,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Divider,
  Paper,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Collapse,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  DialogActions,
  Stepper,
  Step,
  StepLabel
} from "@mui/material";

import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CloseIcon from "@mui/icons-material/Close";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import RefreshIcon from "@mui/icons-material/Refresh";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import CalculateIcon from "@mui/icons-material/Calculate";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";

const AccountProfile = () => {
  // Dialog state
  const [proxySelectionDialogOpen, setProxySelectionDialogOpen] = useState(false);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [virtualAccountData, setVirtualAccountData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [copiedField, setCopiedField] = useState("");
  const [showCopySnackbar, setShowCopySnackbar] = useState(false);

  // Proxy selection state
  const [selectionStep, setSelectionStep] = useState(0);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedOption, setSelectedOption] = useState(null);
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [selectedDuration, setSelectedDuration] = useState(null);

  // Account balance state
  const [accountBalance, setAccountBalance] = useState(null);
  const [balanceLoading, setBalanceLoading] = useState(false);
  const [balanceError, setBalanceError] = useState(null);

  // Existing proxies state
  const [proxies, setProxies] = useState([]);
  const [proxiesLoading, setProxiesLoading] = useState(false);
  const [proxiesError, setProxiesError] = useState(null);
  const [showProxiesDetails, setShowProxiesDetails] = useState(false);
  const [showManageProxies, setShowManageProxies] = useState(false);

  // Proxy order services state
  const [proxyServices, setProxyServices] = useState([]);
  const [proxyServicesLoading, setProxyServicesLoading] = useState(false);
  const [proxyServicesError, setProxyServicesError] = useState(null);
  const [selectedCountry, setSelectedCountry] = useState('Usa');
  const [availableCountries] = useState([
    { code: 'Usa', name: 'United States' },
    { code: 'Uk', name: 'United Kingdom' },
    { code: 'Canada', name: 'Canada' },
    { code: 'Germany', name: 'Germany' },
    { code: 'France', name: 'France' },
    { code: 'Japan', name: 'Japan' },
    { code: 'Australia', name: 'Australia' }
  ]);

  // Service options state
  const [serviceOptions, setServiceOptions] = useState({});
  const [optionsLoading, setOptionsLoading] = useState({});
  const [optionsError, setOptionsError] = useState({});

  // Price calculation state
  const [calculatedPrices, setCalculatedPrices] = useState({});
  const [priceLoading, setPriceLoading] = useState({});
  const [priceError, setPriceError] = useState({});

  // Function to fetch account balance
  const fetchAccountBalance = async () => {
    setBalanceLoading(true);
    setBalanceError(null);

    try {
      console.log('Fetching account balance...');
      const response = await fetch('https://sure-proxies-server.onrender.com/accounts', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      console.log('Account balance response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.log('Account balance error response:', errorText);
        throw new Error(`Server error (${response.status}): ${response.statusText}`);
      }

      const data = await response.json();
      console.log('Received account balance data:', data);

      let balanceData = null;
      if (data.balance !== undefined) {
        balanceData = {
          balance: data.balance,
          currency: data.currency || 'USD',
          lastUpdated: data.lastUpdated || data.updated_at || new Date().toISOString(),
          formattedBalance: formatPrice(data.balance, data.currency || 'USD')
        };
      } else if (data.account && data.account.balance !== undefined) {
        balanceData = {
          balance: data.account.balance,
          currency: data.account.currency || 'USD',
          lastUpdated: data.account.lastUpdated || data.account.updated_at || new Date().toISOString(),
          formattedBalance: formatPrice(data.account.balance, data.account.currency || 'USD')
        };
      } else if (typeof data === 'number') {
        balanceData = {
          balance: data,
          currency: 'USD',
          lastUpdated: new Date().toISOString(),
          formattedBalance: formatPrice(data, 'USD')
        };
      } else {
        throw new Error('Invalid response format from server');
      }

      setAccountBalance(balanceData);

    } catch (err) {
      console.error('Fetch account balance error:', err);

      let errorMessage = 'Unable to load account balance: ';
      if (err.name === 'TypeError' && err.message === 'Failed to fetch') {
        errorMessage += 'Network connection failed. Please check if the server is running and allows cross-origin requests.';
      } else {
        errorMessage += err.message;
      }

      setBalanceError(errorMessage);
      setAccountBalance(null);
    } finally {
      setBalanceLoading(false);
    }
  };

  // Function to fetch proxy services for selection dialog
  const fetchProxyServicesForSelection = async (country = 'Usa') => {
    setProxyServicesLoading(true);
    setProxyServicesError(null);

    try {
      console.log(`Fetching proxy services for country: ${country}`);
      const response = await fetch(`https://sure-proxies-server.onrender.com/proxy_order`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      console.log('Proxy services response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.log('Proxy services error response:', errorText);
        throw new Error(`Server error (${response.status}): ${response.statusText}`);
      }

      const data = await response.json();
      console.log('Received proxy services data:', data);

      if (Array.isArray(data)) {
        setProxyServices(data);
      } else if (data.services && Array.isArray(data.services)) {
        setProxyServices(data.services);
      } else if (data.data && Array.isArray(data.data)) {
        setProxyServices(data.data);
      } else if (data.proxies && Array.isArray(data.proxies)) {
        setProxyServices(data.proxies);
      } else {
        setProxyServices([data]);
      }

    } catch (err) {
      console.error('Fetch proxy services error:', err);

      let errorMessage = 'Unable to load proxy services: ';
      if (err.name === 'TypeError' && err.message === 'Failed to fetch') {
        errorMessage += 'Network connection failed. Please check if the server is running and allows cross-origin requests.';
      } else {
        errorMessage += err.message;
      }

      setProxyServicesError(errorMessage);
      setProxyServices([]);
    } finally {
      setProxyServicesLoading(false);
    }
  };

  // Function to fetch service options for ALL plans of a service
  const fetchServiceOptions = async (serviceId) => {
    const service = proxyServices.find(s => 
      (s.id || s.service_id || s.serviceId) === serviceId
    );
    
    if (!service || !service.plans || !Array.isArray(service.plans)) {
      console.log('No plans found for service:', serviceId);
      const key = `${serviceId}-default`;
      setServiceOptions(prev => ({ ...prev, [key]: [] }));
      return;
    }

    for (const plan of service.plans) {
      const planId = plan.id || plan.plan_id || plan.planId;
      if (!planId) continue;

      const key = `${serviceId}-${planId}`;
      setOptionsLoading(prev => ({ ...prev, [key]: true }));
      setOptionsError(prev => ({ ...prev, [key]: null }));

      try {
        console.log(`Fetching options for service: ${serviceId}, plan: ${planId}`);
        
        const url = `https://sure-proxies-server.onrender.com/proxy_order/${serviceId}/options?planId=${planId}`;

        const response = await fetch(url, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        console.log(`Service options response status for ${planId}:`, response.status);

        if (!response.ok) {
          const errorText = await response.text();
          console.log('Service options error response:', errorText);
          throw new Error(`Server error (${response.status}): ${response.statusText}`);
        }

        const data = await response.json();
        console.log(`Received service options data for ${planId}:`, data);

        // Store the raw data with plan information
        setServiceOptions(prev => ({ 
          ...prev, 
          [key]: {
            ...data,
            planId: planId,
            planName: plan.label || plan.name || plan.plan_name
          }
        }));

      } catch (err) {
        console.error(`Fetch service options error for ${planId}:`, err);

        let errorMessage = 'Unable to load service options: ';
        if (err.name === 'TypeError' && err.message === 'Failed to fetch') {
          errorMessage += 'Network connection failed. Please check if the server is running and allows cross-origin requests.';
        } else {
          errorMessage += err.message;
        }

        setOptionsError(prev => ({ ...prev, [key]: errorMessage }));
        setServiceOptions(prev => ({ ...prev, [key]: null }));
      } finally {
        setOptionsLoading(prev => ({ ...prev, [key]: false }));
      }
    }
  };

  // Function to fetch calculated price for a service/plan
  const fetchCalculatedPrice = async (serviceId, planId = null, quantity = 1, duration = null) => {
    const key = `${serviceId}-${planId || 'default'}-${quantity}-${duration || 'default'}`;
    setPriceLoading(prev => ({ ...prev, [key]: true }));
    setPriceError(prev => ({ ...prev, [key]: null }));

    try {
      console.log(`Fetching calculated price for service: ${serviceId}${planId ? `, plan: ${planId}` : ''}`);
      
      let url = `https://sure-proxies-server.onrender.com/proxy_order/static-datacenter-ipv4/price`;
      const params = new URLSearchParams();
      
      if (planId) params.append('planId', planId);
      if (quantity && quantity !== 1) params.append('quantity', quantity);
      if (duration) params.append('duration', duration);
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      console.log('Price calculation response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.log('Price calculation error response:', errorText);
        throw new Error(`Server error (${response.status}): ${response.statusText}`);
      }

      const data = await response.json();
      console.log('Received price calculation data:', data);

      let priceData = {};
      if (data.price !== undefined) {
        priceData = {
          originalPrice: data.originalPrice || data.basePrice,
          calculatedPrice: data.price,
          discount: data.discount,
          discountPercentage: data.discountPercentage,
          taxes: data.taxes,
          totalPrice: data.totalPrice || data.price,
          currency: data.currency || 'USD',
          breakdown: data.breakdown,
          validUntil: data.validUntil
        };
      } else {
        priceData = data;
      }

      setCalculatedPrices(prev => ({ ...prev, [key]: priceData }));
      return priceData;

    } catch (err) {
      console.error('Fetch calculated price error:', err);

      let errorMessage = 'Unable to calculate price: ';
      if (err.name === 'TypeError' && err.message === 'Failed to fetch') {
        errorMessage += 'Network connection failed. Please check if the server is running and allows cross-origin requests.';
      } else {
        errorMessage += err.message;
      }

      setPriceError(prev => ({ ...prev, [key]: errorMessage }));
      setCalculatedPrices(prev => ({ ...prev, [key]: null }));
      return null;
    } finally {
      setPriceLoading(prev => ({ ...prev, [key]: false }));
    }
  };

  const fetchProxies = async () => {
    setProxiesLoading(true);
    setProxiesError(null);

    try {
      console.log('Attempting to fetch proxies...');
      const response = await fetch('https://sure-proxies-server.onrender.com/proxy_order', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      console.log('Proxies response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.log('Proxies error response:', errorText);
        throw new Error(`Server error (${response.status}): ${response.statusText}`);
      }

      const data = await response.json();
      console.log('Received proxies data:', data);

      if (Array.isArray(data)) {
        setProxies(data);
      } else if (data.proxies && Array.isArray(data.proxies)) {
        setProxies(data.proxies);
      } else if (data.data && Array.isArray(data.data)) {
        setProxies(data.data);
      } else {
        setProxies([]);
      }

    } catch (err) {
      console.error('Fetch proxies error:', err);

      let errorMessage = 'Unable to load proxies: ';
      if (err.name === 'TypeError' && err.message === 'Failed to fetch') {
        errorMessage += 'Network connection failed. Please check if the server is running and allows cross-origin requests.';
      } else {
        errorMessage += err.message;
      }

      setProxiesError(errorMessage);
      setProxies([]);
    } finally {
      setProxiesLoading(false);
    }
  };

  const fetchVirtualAccount = async () => {
    setLoading(true);
    setError(null);

    try {
      console.log('Attempting to fetch virtual account...');
      const response = await fetch('https://sure-proxies-server.onrender.com/virtual-accounts/qYa1GtZwaWZLjvPe3vhogKrFSDG3', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      console.log('Response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.log('Error response:', errorText);
        throw new Error(`Server error (${response.status}): ${response.statusText}`);
      }

      const data = await response.json();
      console.log('Received data:', data);

      if (data.status === 'success' && data.bankAccounts) {
        const transformedData = {
          banks: data.bankAccounts.map(account => ({
            name: account.bankName,
            accountNumber: account.accountNumber,
            accountName: account.accountName,
            bankCode: account.bankCode
          })),
          amount: selectedProduct?.pricing || selectedProduct?.price || "$49.99",
          reference: `SP-${Date.now()}`,
          customer: data.customer,
          business: data.business
        };
        setVirtualAccountData(transformedData);
      } else {
        throw new Error('Invalid response format from server');
      }

    } catch (err) {
      console.error('Fetch error:', err);

      let errorMessage = 'Unable to load payment details: ';
      if (err.name === 'TypeError' && err.message === 'Failed to fetch') {
        errorMessage += 'Network connection failed. This could be due to CORS policy or server unavailability. Please check if the server is running and allows cross-origin requests.';
      } else {
        errorMessage += err.message;
      }

      setError(errorMessage);
      setVirtualAccountData(null);
    } finally {
      setLoading(false);
    }
  };

  // Fetch account balance and proxies on component mount
  useEffect(() => {
    fetchAccountBalance();
    fetchProxies();
  }, []);

  // Updated handleGetProxyNowClick to open proxy selection dialog
  const handleGetProxyNowClick = async () => {
    setProxySelectionDialogOpen(true);
    setSelectionStep(0);
    setSelectedService(null);
    setSelectedOption(null);
    setSelectedQuantity(1);
    setSelectedDuration(null);
    await fetchProxyServicesForSelection(selectedCountry);
  };

  // Handle service selection in dialog
  const handleSelectService = async (service) => {
    setSelectedService(service);
    const serviceId = service.id || service.service_id || service.serviceId;
    if (serviceId) {
      setSelectionStep(1);
      await fetchServiceOptions(serviceId);
    }
  };

  // Handle option selection
  const handleSelectOption = (option) => {
    setSelectedOption(option);
    setSelectionStep(2);
  };

  // Handle skip options (go directly to price)
  const handleSkipOptions = () => {
    setSelectedOption(null);
    setSelectionStep(2);
  };

  // Handle final confirmation and proceed to payment
  const handleProceedToPayment = async () => {
    if (!selectedService) return;

    // Calculate final price
    const serviceId = selectedService.id || selectedService.service_id || selectedService.serviceId;
    const planId = selectedOption?.planId;
    
    const priceData = await fetchCalculatedPrice(serviceId, planId, selectedQuantity, selectedDuration);
    
    // Set selected product with all details
    const finalPrice = priceData ? 
      formatPrice(priceData.totalPrice || priceData.calculatedPrice) : 
      formatPrice(selectedOption?.price || selectedService.price || selectedService.cost || selectedService.amount || "$0.00");

    setSelectedProduct({
      heading: `${selectedService.label || selectedService.name || selectedService.service_name || 'Proxy Service'}${selectedOption ? ` - ${selectedOption.planName || 'Option'}` : ''}`,
      pricing: finalPrice,
      price: finalPrice,
      caption: selectedService.description || `${selectedService.country || selectedCountry} proxy service`,
      service: selectedService,
      selectedOption: selectedOption,
      quantity: selectedQuantity,
      duration: selectedDuration,
      priceData: priceData
    });

    // Close selection dialog and open payment dialog
    setProxySelectionDialogOpen(false);
    setPaymentDialogOpen(true);
    await fetchVirtualAccount();
  };

  const copyToClipboard = (text, field) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setShowCopySnackbar(true);
    setTimeout(() => setCopiedField(""), 2000);
  };

  const handleCloseDialog = () => {
    setPaymentDialogOpen(false);
    setSelectedProduct(null);
    setVirtualAccountData(null);
    setError(null);
    setCopiedField("");
  };

  const handleCloseSelectionDialog = () => {
    setProxySelectionDialogOpen(false);
    setSelectionStep(0);
    setSelectedService(null);
    setSelectedOption(null);
    setSelectedQuantity(1);
    setSelectedDuration(null);
  };

  const getActiveProxies = () => {
    return proxies.filter(proxy =>
      proxy.status === 'active' ||
      proxy.status === 'running' ||
      (proxy.active === true)
    );
  };

  const getExpiringProxies = () => {
    const now = new Date();
    const soonThreshold = new Date(now.getTime() + (7 * 24 * 60 * 60 * 1000));

    return proxies.filter(proxy => {
      if (!proxy.expiryDate && !proxy.expiry_date && !proxy.expires_at) return false;

      const expiryDate = new Date(proxy.expiryDate || proxy.expiry_date || proxy.expires_at);
      return expiryDate <= soonThreshold && expiryDate >= now;
    });
  };

  const getProxyStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'active':
      case 'running':
        return 'success';
      case 'inactive':
      case 'stopped':
        return 'error';
      case 'pending':
        return 'warning';
      default:
        return 'default';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  const formatPrice = (price, currency = 'USD') => {
    if (typeof price === 'number') {
      return `${currency === 'USD' ? '$' : currency + ' '}${price.toFixed(2)}`;
    }
    if (typeof price === 'string') {
      if (price.startsWith('$') || price.includes(currency)) return price;
      return `${currency === 'USD' ? '$' : currency + ' '}${price}`;
    }
    return `${currency === 'USD' ? '$' : currency + ' '}0.00`;
  };

  const getPriceCalculationKey = (serviceId, planId = null, quantity = 1, duration = null) => {
    return `${serviceId}-${planId || 'default'}-${quantity}-${duration || 'default'}`;
  };

  return (
  <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>
      <Grid container width={"100%"}>
        <AccountAppBar />
      </Grid>
      <Box sx={{ px: 3, py: 3 }}>
        <AccountBody
          proxies={proxies}
          proxiesLoading={proxiesLoading}
          proxiesError={proxiesError}
          getActiveProxies={getActiveProxies}
          getExpiringProxies={getExpiringProxies}
          onRefreshProxies={fetchProxies}
          showProxiesDetails={showProxiesDetails}
          setShowProxiesDetails={setShowProxiesDetails}
          getProxyStatusColor={getProxyStatusColor}
          formatDate={formatDate}
          copyToClipboard={copyToClipboard}
          copiedField={copiedField}
          onGetProxyNowClick={handleGetProxyNowClick}
          accountBalance={accountBalance}
          balanceLoading={balanceLoading}
          balanceError={balanceError}
          onRefreshBalance={fetchAccountBalance}
          formatPrice={formatPrice}
        />

        {/* Manage Proxies Button */}
        <Box mt={4}>
          <Button
            variant="contained"
            onClick={() => setShowManageProxies(!showManageProxies)}
          >
            {showManageProxies ? "Hide Manage Proxies" : "Manage Proxies"}
          </Button>
        </Box>
        {showManageProxies && (
          <Box mt={4}>
            <Typography>Proxy Management Component Would Go Here</Typography>
          </Box>
        )}
      </Box>

      {/* Proxy Selection Dialog */}
      <Dialog
        open={proxySelectionDialogOpen}
        onClose={handleCloseSelectionDialog}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Typography variant="h6">Select Proxy Service</Typography>
          <IconButton onClick={handleCloseSelectionDialog}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent>
          {/* Step indicator */}
          <Stepper activeStep={selectionStep} sx={{ mb: 4 }}>
            <Step>
              <StepLabel>Select Service</StepLabel>
            </Step>
            <Step>
              <StepLabel>Choose Options</StepLabel>
            </Step>
            <Step>
              <StepLabel>Review & Price</StepLabel>
            </Step>
          </Stepper>

          {/* Step 0: Service Selection */}
          {selectionStep === 0 && (
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                <Typography variant="h6">Available Proxy Services</Typography>
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                  <FormControl size="small" sx={{ minWidth: 150 }}>
                    <InputLabel>Country</InputLabel>
                    <Select
                      value={selectedCountry}
                      label="Country"
                      onChange={(e) => {
                        setSelectedCountry(e.target.value);
                        fetchProxyServicesForSelection(e.target.value);
                      }}
                    >
                      {availableCountries.map((country) => (
                        <MenuItem key={country.code} value={country.code}>
                          {country.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <IconButton 
                    onClick={() => fetchProxyServicesForSelection(selectedCountry)}
                    disabled={proxyServicesLoading}
                    title="Refresh Services"
                  >
                    <RefreshIcon />
                  </IconButton>
                </Box>
              </Box>

              {proxyServicesError && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {proxyServicesError}
                  <Button
                    onClick={() => fetchProxyServicesForSelection(selectedCountry)}
                    sx={{ mt: 1, display: "block" }}
                    variant="outlined"
                    size="small"
                  >
                    Retry
                  </Button>
                </Alert>
              )}

              {proxyServicesLoading ? (
                <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
                  <CircularProgress />
                  <Typography sx={{ ml: 2 }}>Loading proxy services...</Typography>
                </Box>
              ) : (
                <Grid container spacing={2}>
                  {proxyServices.length === 0 ? (
                    <Grid item xs={12}>
                      <Paper sx={{ p: 4, textAlign: 'center' }}>
                        <Typography variant="h6" color="text.secondary" gutterBottom>
                          No proxy services available
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          No services found for {availableCountries.find(c => c.code === selectedCountry)?.name || selectedCountry}. 
                          Try selecting a different country.
                        </Typography>
                      </Paper>
                    </Grid>
                  ) : (
                    proxyServices.map((service, index) => (
                      <Grid item xs={12} sm={6} md={4} key={service.id || index}>
                        <Card 
                          sx={{ 
                            height: '100%', 
                            cursor: 'pointer',
                            '&:hover': { 
                              boxShadow: 4,
                              transform: 'translateY(-2px)',
                              transition: 'all 0.2s ease-in-out'
                            }
                          }}
                          onClick={() => handleSelectService(service)}
                        >
                          <CardContent>
                            <Typography variant="h6" gutterBottom>
                              {service.label || service.name || service.service_name || 'Proxy Service'}
                            </Typography>
                            
                            {service.plans && Array.isArray(service.plans) && service.plans.length > 0 && (
                              <Box sx={{ mb: 2 }}>
                                <Typography variant="body2" color="text.secondary" gutterBottom>
                                  <strong>Available Plans:</strong>
                                </Typography>
                                {service.plans.map((plan, planIdx) => (
                                  <Chip
                                    key={plan.id || planIdx}
                                    label={plan.label || plan.name || 'Plan'}
                                    size="small"
                                    variant="outlined"
                                    sx={{ mr: 0.5, mb: 0.5 }}
                                  />
                                ))}
                              </Box>
                            )}

                            <Box sx={{ mb: 2 }}>
                              <Typography variant="body2" color="text.secondary">
                                <strong>Service ID:</strong> {service.id}
                              </Typography>
                              
                              <Typography variant="body2" color="text.secondary">
                                <strong>Country:</strong> {service.country || selectedCountry}
                              </Typography>
                            </Box>

                            <Typography variant="body2" color="info.main" sx={{ mb: 2, fontStyle: 'italic' }}>
                              Select to view pricing and options
                            </Typography>

                            <Button
                              variant="contained"
                              fullWidth
                              startIcon={<ArrowForwardIcon />}
                            >
                              Select Service
                            </Button>
                          </CardContent>
                        </Card>
                      </Grid>
                    ))
                  )}
                </Grid>
              )}
            </Box>
          )}

          {/* Step 1: Options Selection */}
          {selectionStep === 1 && selectedService && (
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <IconButton onClick={() => setSelectionStep(0)}>
                  <ArrowBackIcon />
                </IconButton>
                <Typography variant="h6" sx={{ ml: 2 }}>
                  Options for {selectedService.label || selectedService.name || selectedService.service_name || 'Selected Service'}
                </Typography>
              </Box>

              {(() => {
                const serviceId = selectedService.id || selectedService.service_id || selectedService.serviceId;
                const plans = selectedService.plans || [];
                
                const isAnyLoading = plans.some(plan => {
                  const planId = plan.id || plan.plan_id || plan.planId;
                  const key = `${serviceId}-${planId}`;
                  return optionsLoading[key];
                });

                const allOptionsData = [];
                const allErrors = [];
                
                plans.forEach(plan => {
                  const planId = plan.id || plan.plan_id || plan.planId;
                  const key = `${serviceId}-${planId}`;
                  const optionData = serviceOptions[key];
                  const errorMsg = optionsError[key];
                  
                  if (errorMsg) {
                    allErrors.push({ planId, error: errorMsg });
                  }
                  
                  if (optionData) {
                    allOptionsData.push(optionData);
                  }
                });

                if (isAnyLoading) {
                  return (
                    <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
                      <CircularProgress />
                      <Typography sx={{ ml: 2 }}>Loading service options...</Typography>
                    </Box>
                  );
                }

                if (allErrors.length > 0) {
                  return (
                    <Box>
                      {allErrors.map((err, idx) => (
                        <Alert key={idx} severity="error" sx={{ mb: 2 }}>
                          Error loading options for plan {err.planId}: {err.error}
                          <Button
                            onClick={() => fetchServiceOptions(serviceId)}
                            sx={{ mt: 1, display: "block" }}
                            variant="outlined"
                            size="small"
                          >
                            Retry
                          </Button>
                        </Alert>
                      ))}
                    </Box>
                  );
                }

                return (
                  <Box>
                    <Box sx={{ mb: 3 }}>
                      <Button
                        variant="outlined"
                        onClick={handleSkipOptions}
                        sx={{ mb: 2 }}
                      >
                        Skip Options - Use Default Configuration
                      </Button>
                    </Box>

                    {allOptionsData.length === 0 ? (
                      <Paper sx={{ p: 4, textAlign: 'center', mb: 3 }}>
                        <Typography variant="h6" color="text.secondary" gutterBottom>
                          No additional options available
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          This service uses default configuration. Click "Skip Options" to continue.
                        </Typography>
                      </Paper>
                    ) : (
                      <Box>
                        {allOptionsData.map((option, index) => (
                          <Card key={index} sx={{ mb: 3 }}>
                            <CardContent>
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                <Box>
                                  <Typography variant="h6" gutterBottom>
                                    {option.serviceId || 'Service Options'}
                                  </Typography>
                                  {option.planName && (
                                    <Chip 
                                      label={`Plan: ${option.planName}`} 
                                      size="small" 
                                      color="primary" 
                                      variant="outlined"
                                    />
                                  )}
                                </Box>
                                <Button
                                  variant="contained"
                                  onClick={() => handleSelectOption(option)}
                                  startIcon={<ArrowForwardIcon />}
                                >
                                  Select
                                </Button>
                              </Box>

                              <Divider sx={{ my: 2 }} />

                              {/* Countries Section */}
                              {option.countries && Array.isArray(option.countries) && option.countries.length > 0 && (
                                <Box sx={{ mb: 3 }}>
                                  <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                                    Available Countries ({option.countries.length})
                                  </Typography>
                                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1, maxHeight: 200, overflow: 'auto' }}>
                                    {option.countries.map((country, idx) => (
                                      <Chip
                                        key={idx}
                                        label={country}
                                        size="small"
                                        variant="outlined"
                                        color="primary"
                                      />
                                    ))}
                                  </Box>
                                </Box>
                              )}

                              {/* ISPs Section */}
                              {option.isps && typeof option.isps === 'object' && Object.keys(option.isps).length > 0 && (
                                <Box sx={{ mb: 3 }}>
                                  <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                                    ISPs by Country ({Object.keys(option.isps).length} countries)
                                  </Typography>
                                  <Box sx={{ maxHeight: 400, overflow: 'auto', mt: 1 }}>
                                    <Grid container spacing={2}>
                                      {Object.entries(option.isps).slice(0, 12).map(([countryCode, isps]) => (
                                        <Grid item xs={12} sm={6} md={4} key={countryCode}>
                                          <Paper sx={{ p: 2, bgcolor: '#1C172E', color: 'white' }}>
                                            <Typography variant="body2" fontWeight="bold" color="primary" gutterBottom>
                                              {countryCode}
                                            </Typography>
                                            {Array.isArray(isps) && isps.slice(0, 3).map((isp, ispIdx) => (
                                              <Typography key={ispIdx} variant="caption" display="block" color="text.secondary">
                                                • {isp.label || isp.name || 'ISP'}
                                              </Typography>
                                            ))}
                                            {Array.isArray(isps) && isps.length > 3 && (
                                              <Typography variant="caption" color="text.secondary" fontStyle="italic">
                                                ... and {isps.length - 3} more
                                              </Typography>
                                            )}
                                          </Paper>
                                        </Grid>
                                      ))}
                                    </Grid>
                                    {Object.keys(option.isps).length > 12 && (
                                      <Typography variant="body2" color="text.secondary" sx={{ mt: 2, textAlign: 'center' }}>
                                        Showing 12 of {Object.keys(option.isps).length} countries with ISPs
                                      </Typography>
                                    )}
                                  </Box>
                                </Box>
                              )}

                              {/* Periods Section */}
                              {option.periods && (
                                <Box sx={{ mb: 2 }}>
                                  <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                                    Available Periods
                                  </Typography>
                                  {option.periods.months && Array.isArray(option.periods.months) && (
                                    <Box sx={{ mt: 1 }}>
                                      <Typography variant="body2" color="text.secondary" gutterBottom>
                                        Months:
                                      </Typography>
                                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                        {option.periods.months.map((month, idx) => (
                                          <Chip
                                            key={idx}
                                            label={`${month} month${month > 1 ? 's' : ''}`}
                                            size="small"
                                            variant="outlined"
                                            color="secondary"
                                          />
                                        ))}
                                      </Box>
                                    </Box>
                                  )}
                                  {option.periods.days && Array.isArray(option.periods.days) && (
                                    <Box sx={{ mt: 1 }}>
                                      <Typography variant="body2" color="text.secondary" gutterBottom>
                                        Days:
                                      </Typography>
                                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                        {option.periods.days.map((day, idx) => (
                                          <Chip
                                            key={idx}
                                            label={`${day} day${day > 1 ? 's' : ''}`}
                                            size="small"
                                            variant="outlined"
                                            color="secondary"
                                          />
                                        ))}
                                      </Box>
                                    </Box>
                                  )}
                                </Box>
                              )}

                              {option.price && (
                                <Box sx={{ mt: 2 }}>
                                  <Typography variant="h5" color="primary">
                                    {formatPrice(option.price)}
                                  </Typography>
                                </Box>
                              )}

                              {option.description && (
                                <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                                  {option.description}
                                </Typography>
                              )}
                            </CardContent>
                          </Card>
                        ))}
                      </Box>
                    )}
                  </Box>
                );
              })()}
            </Box>
          )}

          {/* Step 2: Review & Price */}
          {selectionStep === 2 && selectedService && (
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <IconButton onClick={() => setSelectionStep(1)}>
                  <ArrowBackIcon />
                </IconButton>
                <Typography variant="h6" sx={{ ml: 2 }}>
                  Review & Pricing
                </Typography>
              </Box>

              {/* Service Summary */}
              <Paper sx={{ p: 3, mb: 3, bgcolor: '#1C172E', color: 'blue' }}>
                <Typography variant="h6" gutterBottom>
                  Selected Configuration
                </Typography>
                
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">
                      <strong>Service:</strong> {selectedService.label || selectedService.name || selectedService.service_name || 'Proxy Service'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      <strong>Service ID:</strong> {selectedService.id}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      <strong>Country:</strong> {selectedService.country || selectedCountry}
                    </Typography>
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    {selectedOption && (
                      <>
                        <Typography variant="body2" color="text.secondary">
                          <strong>Plan:</strong> {selectedOption.planName || 'Default Plan'}
                        </Typography>
                        {selectedOption.serviceId && (
                          <Typography variant="body2" color="text.secondary">
                            <strong>Option Service ID:</strong> {selectedOption.serviceId}
                          </Typography>
                        )}
                        {selectedOption.countries && (
                          <Typography variant="body2" color="text.secondary">
                            <strong>Available Countries:</strong> {selectedOption.countries.length}
                          </Typography>
                        )}
                      </>
                    )}
                  </Grid>
                </Grid>
              </Paper>

              {/* Quantity and Duration Controls */}
              <Paper sx={{ p: 3, mb: 3, bgcolor: '#1C172E', color: 'white' }}>
                <Typography variant="h6" gutterBottom>
                  Configuration Options
                </Typography>
                
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 2 }}>
                  <FormControl size="small" sx={{ minWidth: 120 }}>
                    <InputLabel>Quantity</InputLabel>
                    <Select
                      value={selectedQuantity}
                      label="Quantity"
                      onChange={(e) => setSelectedQuantity(e.target.value)}
                    >
                      {[1, 2, 3, 5, 10, 20, 50].map(num => (
                        <MenuItem key={num} value={num}>{num}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  {selectedOption?.periods?.months && (
                    <FormControl size="small" sx={{ minWidth: 120 }}>
                      <InputLabel>Duration (Months)</InputLabel>
                      <Select
                        value={selectedDuration || ''}
                        label="Duration (Months)"
                        onChange={(e) => setSelectedDuration(e.target.value || null)}
                      >
                        <MenuItem value="">Default</MenuItem>
                        {selectedOption.periods.months.map(month => (
                          <MenuItem key={month} value={month}>{month} month{month > 1 ? 's' : ''}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}

                  <Button
                    variant="outlined"
                    startIcon={<CalculateIcon />}
                    onClick={() => {
                      const serviceId = selectedService.id || selectedService.service_id || selectedService.serviceId;
                      const planId = selectedOption?.planId;
                      fetchCalculatedPrice(serviceId, planId, selectedQuantity, selectedDuration);
                    }}
                  >
                    Calculate Price
                  </Button>
                </Box>
              </Paper>

              {/* Price Display */}
              <Paper sx={{ p: 3, mb: 3, bgcolor: '#1C172E', color: 'white' }}>
                <Typography variant="h6" gutterBottom>
                  Pricing Details
                </Typography>

                {(() => {
                  const serviceId = selectedService.id || selectedService.service_id || selectedService.serviceId;
                  const planId = selectedOption?.planId;
                  const priceKey = getPriceCalculationKey(serviceId, planId, selectedQuantity, selectedDuration);
                  const calculatedPrice = calculatedPrices[priceKey];
                  const isPriceLoading = priceLoading[priceKey];
                  const priceErrorMsg = priceError[priceKey];

                  if (isPriceLoading) {
                    return (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CircularProgress size={20} />
                        <Typography variant="h5" color="primary">
                          Calculating price...
                        </Typography>
                      </Box>
                    );
                  }

                  if (priceErrorMsg) {
                    return (
                      <Alert severity="error">
                        {priceErrorMsg}
                      </Alert>
                    );
                  }

                  if (calculatedPrice) {
                    return (
                      <Box>
                        {calculatedPrice.originalPrice && calculatedPrice.discount && (
                          <Typography variant="h6" sx={{ textDecoration: 'line-through', color: 'text.secondary' }}>
                            Original: {formatPrice(calculatedPrice.originalPrice)}
                          </Typography>
                        )}
                        <Typography variant="h4" color="primary" gutterBottom>
                          Total: {formatPrice(calculatedPrice.totalPrice || calculatedPrice.calculatedPrice)}
                        </Typography>
                        {calculatedPrice.discountPercentage && (
                          <Chip 
                            label={`Save ${calculatedPrice.discountPercentage}%!`} 
                            color="success" 
                            sx={{ mb: 2 }} 
                          />
                        )}
                        
                        {calculatedPrice.breakdown && (
                          <Box sx={{ mt: 2, p: 2, bgcolor: "grey.50", borderRadius: 1 }}>
                            <Typography variant="body2" fontWeight="bold" gutterBottom>
                              Price Breakdown:
                            </Typography>
                            {Object.entries(calculatedPrice.breakdown).map(([key, value]) => (
                              <Typography key={key} variant="body2" color="text.secondary">
                                {key}: {formatPrice(value)}
                              </Typography>
                            ))}
                          </Box>
                        )}
                      </Box>
                    );
                  }

                  const fallbackPrice = selectedOption?.price || selectedService.price || selectedService.cost || selectedService.amount || 0;
                  return (
                    <Box>
                      <Typography variant="h4" color="primary" gutterBottom>
                        Estimated: {formatPrice(fallbackPrice * selectedQuantity)}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Click "Calculate Price" for accurate pricing
                      </Typography>
                    </Box>
                  );
                })()}
              </Paper>
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 3 }}>
          {selectionStep === 0 && (
            <Button onClick={handleCloseSelectionDialog}>
              Cancel
            </Button>
          )}
          
          {selectionStep === 2 && (
            <>
              <Button onClick={handleCloseSelectionDialog}>
                Cancel
              </Button>
              <Button
                variant="contained"
                onClick={handleProceedToPayment}
                disabled={!selectedService}
                startIcon={<ShoppingCartIcon />}
              >
                Proceed to Payment
              </Button>
            </>
          )}
        </DialogActions>
      </Dialog>

      {/* Payment Dialog */}
      <Dialog
        open={paymentDialogOpen}
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Typography variant="h6">Complete Payment</Typography>
          <IconButton onClick={handleCloseDialog}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent>
          {selectedProduct && (
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" sx={{ mb: 1 }}>
                {selectedProduct.heading}
              </Typography>
              
              <Box sx={{ mb: 2 }}>
                <Typography variant="h4" color="primary">
                  {selectedProduct.pricing || selectedProduct.price}
                </Typography>
                {selectedProduct.priceData?.discountPercentage && (
                  <Chip 
                    label={`Save ${selectedProduct.priceData.discountPercentage}%!`} 
                    color="success" 
                    size="small" 
                    sx={{ mt: 1 }} 
                  />
                )}
              </Box>

              {selectedProduct.service && (
                <Box sx={{ mt: 2, p: 2, bgcolor: "grey.50", borderRadius: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    <strong>Service:</strong> {selectedProduct.service.label || selectedProduct.service.name || selectedProduct.service.service_name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    <strong>Service ID:</strong> {selectedProduct.service.id}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    <strong>Country:</strong> {selectedProduct.service.country || selectedCountry}
                  </Typography>
                  {selectedProduct.quantity && selectedProduct.quantity > 1 && (
                    <Typography variant="body2" color="text.secondary">
                      <strong>Quantity:</strong> {selectedProduct.quantity}
                    </Typography>
                  )}
                  {selectedProduct.duration && (
                    <Typography variant="body2" color="text.secondary">
                      <strong>Duration:</strong> {selectedProduct.duration}
                    </Typography>
                  )}
                  {selectedProduct.selectedOption && (
                    <Typography variant="body2" color="text.secondary">
                      <strong>Plan:</strong> {selectedProduct.selectedOption.planName}
                    </Typography>
                  )}
                </Box>
              )}
            </Box>
          )}

          {loading && (
            <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", py: 4 }}>
              <CircularProgress />
              <Typography sx={{ ml: 2 }}>Loading payment details...</Typography>
            </Box>
          )}

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
              <Button
                onClick={fetchVirtualAccount}
                sx={{ mt: 1, display: "block" }}
                variant="outlined"
                size="small"
              >
                Retry
              </Button>
            </Alert>
          )}

          {virtualAccountData && (
            <Box>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Transfer to any of these accounts:
              </Typography>

              {virtualAccountData.customer && (
                <Box sx={{ mb: 3, p: 2, bgcolor: "grey.50", borderRadius: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    <strong>Customer:</strong> {virtualAccountData.customer.customer_name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    <strong>Email:</strong> {virtualAccountData.customer.customer_email}
                  </Typography>
                </Box>
              )}

              {virtualAccountData.banks?.map((bank, index) => (
                <Paper key={index} sx={{ p: 3, mb: 2, border: "1px solid #e0e0e0", bgcolor: '#1C172E', color: 'white' }}>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <Typography variant="h6" color="primary">
                        {bank.name}
                      </Typography>
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">
                        Account Number
                      </Typography>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <Typography variant="h6" fontFamily="monospace">{bank.accountNumber}</Typography>
                        <IconButton
                          size="small"
                          onClick={() => copyToClipboard(bank.accountNumber, `account-${index}`)}
                        >
                          {copiedField === `account-${index}` ?
                            <CheckCircleIcon color="success" /> :
                            <ContentCopyIcon />
                          }
                        </IconButton>
                      </Box>
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">
                        Account Name
                      </Typography>
                      <Typography variant="body1">{bank.accountName}</Typography>
                    </Grid>

                    <Grid item xs={12}>
                      <Typography variant="body2" color="text.secondary">
                        Amount
                      </Typography>
                      <Typography variant="h6" color="error">
                        {virtualAccountData.amount || selectedProduct?.pricing || selectedProduct?.price}
                      </Typography>
                    </Grid>
                  </Grid>
                </Paper>
              ))}

              <Divider sx={{ my: 3 }} />

              <Box sx={{ p: 2, bgcolor: "grey.50", borderRadius: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  <strong>Payment Reference:</strong> {virtualAccountData.reference}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  Please save this reference for your records. Your proxy will be activated automatically after payment confirmation.
                </Typography>
              </Box>

              <Alert severity="info" sx={{ mt: 2 }}>
                Transfer the exact amount to any of the accounts above. Your proxy will be activated within 5-10 minutes after payment confirmation.
              </Alert>
            </Box>
          )}
        </DialogContent>
      </Dialog>

      <Snackbar
        open={showCopySnackbar}
        autoHideDuration={2000}
        onClose={() => setShowCopySnackbar(false)}
        message="Copied to clipboard!"
      />
    </Box>
  );
};

const AccountAppBar = () => (
   <AppBar position="static" sx={{ bgcolor: "primary.bgColor" }}>
    <Toolbar>
      <IconButton size="large" edge="start" color="primary" aria-label="menu">
        <AccountBalanceWalletIcon sx={{ fontSize: 42 }} />
      </IconButton>
      <Typography
        variant="h4"
        component="div"
        color="text.primary"
        sx={{ flexGrow: 1 }}
      >
        Sure Proxies
      </Typography>
      <IconButton color="primary">
        <AccountCircleIcon sx={{ fontSize: 42 }} />
      </IconButton>
    </Toolbar>
  </AppBar>
);

const AccountBody = ({
  proxies,
  proxiesLoading,
  proxiesError,
  getActiveProxies,
  getExpiringProxies,
  onRefreshProxies,
  showProxiesDetails,
  setShowProxiesDetails,
  getProxyStatusColor,
  formatDate,
  copyToClipboard,
  copiedField,
  onGetProxyNowClick,
  accountBalance,
  balanceLoading,
  balanceError,
  onRefreshBalance,
  formatPrice
}) => {
  const activeProxies = getActiveProxies();
  const expiringProxies = getExpiringProxies();

  return (
    <Box>
      <Grid container spacing={6}>
        <Grid container direction={"column"} spacing={2}>
          <Typography variant="h2">Hey! 👋</Typography>
          <Typography variant="body2" color="text.secondary">
            Here's what's going on in your account...
          </Typography>
        </Grid>

        <Grid container width={"100%"} justifyContent={"center"} sx={{ mb: 3 }}>
          <Paper sx={{ p: 3, width: "100%", borderRadius: 2, border: "1px solid #e0e0e0" }}>
            <Grid container alignItems="center" spacing={2}>
              <Grid item>
                <AccountBalanceWalletIcon sx={{ fontSize: 40, color: "primary.main" }} />
              </Grid>
              <Grid item xs>
                <Typography variant="h6" gutterBottom>
                  Account Balance
                </Typography>
                {balanceLoading ? (
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <CircularProgress size={20} />
                    <Typography variant="body2" color="text.secondary">
                      Loading balance...
                    </Typography>
                  </Box>
                ) : balanceError ? (
                  <Box>
                    <Typography variant="body2" color="error.main" sx={{ mb: 1 }}>
                      Failed to load balance
                    </Typography>
                    <Button
                      onClick={onRefreshBalance}
                      size="small"
                      variant="outlined"
                      color="primary"
                    >
                      Retry
                    </Button>
                  </Box>
                ) : accountBalance ? (
                  <Box>
                    <Typography variant="h4" color="primary.main" fontWeight="bold">
                      {accountBalance.formattedBalance}
                    </Typography>
                    {accountBalance.lastUpdated && (
                      <Typography variant="body2" color="text.secondary">
                        Last updated: {formatDate(accountBalance.lastUpdated)}
                      </Typography>
                    )}
                  </Box>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    Balance unavailable
                  </Typography>
                )}
              </Grid>
              <Grid item>
                <IconButton 
                  onClick={onRefreshBalance}
                  disabled={balanceLoading}
                  title="Refresh Balance"
                >
                  <RefreshIcon />
                </IconButton>
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        <Grid container width={"100%"} justifyContent={"center"}>
          <Box
            sx={{
              p: 4,
              pt: 8,
              background:
                "conic-gradient(from 0deg at 50% 18.05%, #1C172E 0deg, #3A2F67 176.54deg, #6C4BC5 360deg)",
              boxShadow: 24,
              borderRadius: 2,
              color: "text.secondary",
            }}
          >
            <Grid
              container
              spacing={3}
              sx={{
                "& > *": {
                  width: "100%",
                },
              }}
            >
              <Grid container alignItems={"center"}>
                <Grid flexGrow={1}>
                  <Typography variant="body2" sx={{ color: "white" }}>Active Proxies</Typography>
                </Grid>
                <Grid>
                  {proxiesLoading ? (
                    <CircularProgress size={20} sx={{ color: "white" }} />
                  ) : (
                    <Typography
                      sx={{
                        bgcolor: "white",
                        px: 1,
                        py: 0.7,
                        borderRadius: 4,
                        color: "text.primary",
                      }}
                    >
                      {activeProxies.length}
                    </Typography>
                  )}
                </Grid>
              </Grid>
              <Grid container alignItems={"center"}>
                <Grid flexGrow={1}>
                  <Typography variant="body2" sx={{ color: "white" }}>Expiring Soon</Typography>
                </Grid>
                <Grid>
                  {proxiesLoading ? (
                    <CircularProgress size={20} sx={{ color: "white" }} />
                  ) : (
                    <Typography
                      sx={{
                        bgcolor: "white",
                        px: 1,
                        py: 0.7,
                        borderRadius: 4,
                        color: "text.primary",
                      }}
                    >
                      {expiringProxies.length}
                    </Typography>
                  )}
                </Grid>
              </Grid>

              {proxiesError && (
                <Grid container>
                  <Alert
                    severity="error"
                    sx={{
                      width: "100%",
                      bgcolor: "rgba(244, 67, 54, 0.1)",
                      color: "white",
                      "& .MuiAlert-icon": {
                        color: "error.main"
                      }
                    }}
                  >
                    <Typography variant="body2">
                      Failed to load proxies
                    </Typography>
                    <Button
                      onClick={onRefreshProxies}
                      size="small"
                      sx={{
                        mt: 1,
                        color: "white",
                        borderColor: "white"
                      }}
                      variant="outlined"
                    >
                      Retry
                    </Button>
                  </Alert>
                </Grid>
              )}

              <Grid container pt={2}>
                <Button
                  variant="contained"
                  fullWidth
                  sx={{ color: "white", bgcolor: "rgba(255,255,255,0.2)", "&:hover": { bgcolor: "rgba(255,255,255,0.3)" } }}
                  onClick={onGetProxyNowClick}
                >
                  Get A Proxy Now
                </Button>
              </Grid>

              {proxies.length > 0 && (
                <Grid container>
                  <Button
                    sx={{ color: "white", mt: 2 }}
                    onClick={() => setShowProxiesDetails(!showProxiesDetails)}
                    startIcon={showProxiesDetails ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                  >
                    {showProxiesDetails ? 'Hide Proxies Details' : 'Show Proxies Details'}
                  </Button>
                </Grid>
              )}
            </Grid>
          </Box>
        </Grid>

        <Collapse in={showProxiesDetails} sx={{ width: '100%', mt: 2 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>All Proxies</Typography>

              {proxiesLoading ? (
                <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
                  <CircularProgress />
                </Box>
              ) : (
                <TableContainer component={Paper}>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>IP Address</TableCell>
                        <TableCell>Port</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell>Expiry Date</TableCell>
                        <TableCell>Username</TableCell>
                        <TableCell>Password</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {proxies.map((proxy, index) => (
                        <TableRow key={index}>
                          <TableCell>{proxy.ip || proxy.host || 'N/A'}</TableCell>
                          <TableCell>{proxy.port || 'N/A'}</TableCell>
                          <TableCell>
                            <Chip
                              label={proxy.status || (proxy.active ? 'Active' : 'Inactive')}
                              color={getProxyStatusColor(proxy.status)}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>{formatDate(proxy.expiryDate || proxy.expiry_date || proxy.expires_at)}</TableCell>
                          <TableCell>
                            {proxy.username ? (
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                                  {proxy.username}
                                </Typography>
                                <IconButton
                                  size="small"
                                  onClick={() => copyToClipboard(proxy.username, `username-${index}`)}
                                >
                                  {copiedField === `username-${index}` ?
                                    <CheckCircleIcon color="success" /> :
                                    <ContentCopyIcon />
                                  }
                                </IconButton>
                              </Box>
                            ) : 'N/A'}
                          </TableCell>
                          <TableCell>
                            {proxy.password ? (
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                                  {'•'.repeat(8)}
                                </Typography>
                                <IconButton
                                  size="small"
                                  onClick={() => copyToClipboard(proxy.password, `password-${index}`)}
                                >
                                  {copiedField === `password-${index}` ?
                                    <CheckCircleIcon color="success" /> :
                                    <ContentCopyIcon />
                                  }
                                </IconButton>
                              </Box>
                            ) : 'N/A'}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>
        </Collapse>
      </Grid>
    </Box>
  );
};

export default AccountProfile;