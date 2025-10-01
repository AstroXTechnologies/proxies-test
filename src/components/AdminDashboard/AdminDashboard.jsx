import React, { useEffect, useState } from "react";
import {
  AppBar,
  Box,
  Button,
  Grid,
  IconButton,
  Toolbar,
  Typography,
  CircularProgress,
  Alert,
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Tabs,
  Tab,
} from "@mui/material";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import PaymentIcon from "@mui/icons-material/Payment";
import SureProxiesLogo from "../../../assets/logo/sure proxies round.svg?react";
import SectionPadding from "../subComponents/SectionPadding";

// ============ UTILITY FUNCTIONS =============
const getAuthHeaders = () => {
  const token = localStorage.getItem("idToken") || localStorage.getItem("idToken") || localStorage.getItem("token");
  if (!token) {
    console.warn("No authentication token found in localStorage");
  }
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const handleApiError = async (response) => {
  if (!response.ok) {
    let errorMessage = `HTTP ${response.status}`;
    try {
      const errorData = await response.json();
      errorMessage = errorData.message || errorData.error || errorMessage;
    } catch (e) {
      // If response is not JSON, use status text
      errorMessage = response.statusText || errorMessage;
    }
    throw new Error(errorMessage);
  }
  return response;
};

// Helper function for status colors
const getTransactionStatusColor = (status) => {
  switch (status?.toLowerCase()) {
    case "completed":
    case "success":
      return "success";
    case "pending":
      return "warning";
    case "failed":
    case "error":
      return "error";
    case "cancelled":
      return "default";
    default:
      return "info";
  }
};

const getTransactionTypeColor = (type) => {
  switch (type?.toLowerCase()) {
    case "credit":
    case "deposit":
      return "success";
    case "debit":
    case "withdrawal":
      return "error";
    case "refund":
      return "info";
    default:
      return "default";
  }
};

// ============ MAIN DASHBOARD =============
const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState(0);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  return (
    <Box>
      <Grid container width="100%">
        <AdminAppBar />
      </Grid>
      <Box component={SectionPadding} pt={3}>
        <AdminBody />
        
        <Box mt={4}>
          <Tabs value={activeTab} onChange={handleTabChange} aria-label="admin tabs">
            <Tab label="Purchases" />
            <Tab label="Users" />
            <Tab label="Transactions" />
            <Tab label="Pricing" />
            <Tab label="Configuration" />
          </Tabs>
          
          {activeTab === 0 && <AllPurchasesSection />}
          {activeTab === 1 && <UserManagementSection />}
          {activeTab === 2 && <TransactionManagementSection />}
          {activeTab === 3 && <PricingMarkupSection />}
          {activeTab === 4 && <ConfigurationSection />}
        </Box>
      </Box>
    </Box>
  );
};
export default AdminDashboard;

// ============ APP BAR =============
const AdminAppBar = () => (
  <AppBar position="static" sx={{ bgcolor: "primary.bgColor" }}>
    <Toolbar>
      <IconButton size="large" edge="start" color="inherit">
        <SureProxiesLogo style={{ width: 42, height: 42 }} />
      </IconButton>
      <Typography
        variant="h4"
        component="div"
        color="text.primary"
        sx={{ flexGrow: 1 }}
      >
        Sure Proxies Admin
      </Typography>
      <IconButton color="inherit">
        <AdminPanelSettingsIcon sx={{ fontSize: 42 }} />
      </IconButton>
    </Toolbar>
  </AppBar>
);

// ============ INFO CARDS =============
const AdminBody = () => {
  const [totalPurchases, setTotalPurchases] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [pendingOrders, setPendingOrders] = useState(0);
  const [totalUsers, setTotalUsers] = useState(0);
  const [statsLoading, setStatsLoading] = useState(true);
  const [authError, setAuthError] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      setStatsLoading(true);
      setAuthError(false);
      try {
        // Fetch purchases stats
        const purchasesRes = await fetch(
          "https://sure-proxies-server.onrender.com/proxy_order/admin/all-purchases",
          { headers: getAuthHeaders() }
        );
        
        if (purchasesRes.status === 401) {
          setAuthError(true);
          throw new Error("Authentication failed. Please log in again.");
        }
        
        await handleApiError(purchasesRes);
        const data = await purchasesRes.json();
        const purchases = Array.isArray(data) ? data : data.purchases || [];

        const cleanPurchases = purchases.map(p => {
          let userId = p.userId;
          if (userId && typeof userId === "object") userId = userId.id ?? null;
          let createdAt = p.createdAt;
          if (createdAt && createdAt._seconds)
            createdAt = new Date(createdAt._seconds * 1000).toISOString();
          return { ...p, userId, createdAt };
        });

        setTotalPurchases(cleanPurchases.length);
        setTotalRevenue(
          cleanPurchases.reduce(
            (sum, p) => sum + (p.totalAmount || p.amount || p.pricePaid || 0),
            0
          )
        );
        setPendingOrders(
          cleanPurchases.filter(p => p.status?.toLowerCase() === "pending").length
        );

        // Fetch users stats
        const usersRes = await fetch(
          "https://sure-proxies-server.onrender.com/user/all",
          { headers: getAuthHeaders() }
        );
        
        await handleApiError(usersRes);
        const usersData = await usersRes.json();
        const users = Array.isArray(usersData) ? usersData : usersData.users || [];
        setTotalUsers(users.length);
      } catch (err) {
        console.error("Stats fetch error:", err);
        if (err.message.includes("Authentication")) {
          setAuthError(true);
        }
      } finally {
        setStatsLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (authError) {
    return (
      <Box>
        <Alert severity="error" sx={{ mb: 2 }} action={
          <Button 
            color="inherit" 
            size="small" 
            onClick={() => {
              // Clear invalid token and redirect to login
              localStorage.removeItem("idToken");
              localStorage.removeItem("idToken");
              localStorage.removeItem("token");
              window.location.href = "/login"; // Adjust this path as needed
            }}
          >
            Login Again
          </Button>
        }>
          Authentication failed. Your session has expired. Please log in again to access the admin dashboard.
        </Alert>
      </Box>
    );
  }

  return (
    <Box>
      <Grid container spacing={6}>
        <Grid item xs={12}>
          <Typography variant="h2">Admin Dashboard</Typography>
          <Typography variant="body2" color="text.greyed">
            Manage purchases, users, transactions, pricing, and system configuration...
          </Typography>
        </Grid>
        <Grid item xs={12} md={3}>
          <InfoCard
            title="Total Purchases"
            value={statsLoading ? "Loading..." : totalPurchases}
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <InfoCard
            title="Total Revenue"
            value={
              statsLoading ? "Loading..." : `$${totalRevenue.toFixed(2)}`
            }
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <InfoCard
            title="Total Users"
            value={statsLoading ? "Loading..." : totalUsers}
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <InfoCard
            title="Pending Orders"
            value={statsLoading ? "Loading..." : pendingOrders}
            warning={pendingOrders > 0}
          />
        </Grid>
      </Grid>
    </Box>
  );
};

const InfoCard = ({ title, value, warning }) => (
  <Box
    sx={{
      p: { xs: 3, md: 4 },
      pt: 8,
      background:
        "conic-gradient(from 0deg at 50% 18.05%, #1C172E 0deg, #3A2F67 176.54deg, #6C4BC5 360deg)",
      boxShadow: 24,
      borderRadius: 2,
      color: "text.secondary",
      width: "100%",
      maxWidth: 420,
      mb: 4,
    }}
  >
    <Typography variant="h6" mb={2}>
      {title}
    </Typography>
    <Typography
      sx={{
        bgcolor: warning ? "warning.main" : "primary.bgColor",
        px: 2,
        py: 1,
        borderRadius: 4,
        color: warning ? "warning.contrastText" : "text.primary",
        fontSize: 24,
        fontWeight: 700,
        textAlign: "center",
      }}
    >
      {value}
    </Typography>
  </Box>
);

// ============ ENHANCED TRANSACTION MANAGEMENT SECTION WITH UPDATE FUNCTIONALITY =============
const TransactionManagementSection = () => {
  const [transactions, setTransactions] = useState([]);
  const [transactionsLoading, setTransactionsLoading] = useState(false);
  const [transactionsError, setTransactionsError] = useState(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [updateDialogOpen, setUpdateDialogOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  // Fetch all users for the dropdown
  const fetchUsers = async () => {
    try {
      const res = await fetch(
        "https://sure-proxies-server.onrender.com/user/all",
        { headers: getAuthHeaders() }
      );
      await handleApiError(res);
      const data = await res.json();
      const arr = Array.isArray(data) ? data : data.users || [];
      setUsers(arr);
    } catch (err) {
      console.error("Fetch users error:", err);
    }
  };

  // Fetch user transactions using your specific endpoint
  const fetchUserTransactions = async (userId) => {
    setTransactionsLoading(true);
    setTransactionsError(null);
    try {
      const res = await fetch(
        `https://sure-proxies-server.onrender.com/transactions/${userId}`,
        { 
          method: 'GET',
          headers: getAuthHeaders() 
        }
      );
      
      if (res.status === 401) {
        setTransactionsError("Authentication failed. Please log in again.");
        return;
      }
      
      await handleApiError(res);
      
      const data = await res.json();
      console.log('Fetched transactions data:', data);
      
      let transactionsArray = [];
      if (Array.isArray(data)) {
        transactionsArray = data;
      } else if (data.transactions && Array.isArray(data.transactions)) {
        transactionsArray = data.transactions;
      } else if (data.data && Array.isArray(data.data)) {
        transactionsArray = data.data;
      } else {
        console.warn('Unexpected response format:', data);
        transactionsArray = [];
      }
      
      const cleanTransactions = transactionsArray.map(transaction => {
        let createdAt = transaction.createdAt || transaction.timestamp || transaction.date;
        if (createdAt && createdAt._seconds) {
          createdAt = new Date(createdAt._seconds * 1000).toISOString();
        } else if (createdAt && typeof createdAt === 'string') {
          createdAt = new Date(createdAt).toISOString();
        }
        
        const amount = transaction.amount || transaction.value || transaction.totalAmount || 0;
        const transactionId = transaction.id || transaction.transactionId || transaction._id;
        const status = transaction.status || 'completed';
        const type = transaction.type || 'debit';
        
        return {
          ...transaction,
          id: transactionId,
          transactionId,
          userId: userId,
          amount: parseFloat(amount),
          createdAt,
          status: status.toLowerCase(),
          type: type.toLowerCase(),
          description: transaction.description || transaction.memo || 'No description',
          reference: transaction.reference || transaction.ref || `TXN-${transactionId}`,
          currency: transaction.currency || 'USD'
        };
      });
      
      cleanTransactions.sort((a, b) => {
        const dateA = new Date(a.createdAt || 0);
        const dateB = new Date(b.createdAt || 0);
        return dateB - dateA;
      });
      
      setTransactions(cleanTransactions);
      
      if (cleanTransactions.length > 0) {
        console.log(`Successfully loaded ${cleanTransactions.length} transactions for user ${userId}`);
      }
      
    } catch (err) {
      console.error("Fetch transactions error:", err);
      
      if (err.message.includes('Authentication') || err.message.includes('401')) {
        setTransactionsError("Authentication failed. Please log in again.");
      } else if (err.message.includes('404')) {
        setTransactionsError(`User ${userId} not found or has no transactions.`);
      } else if (err.message.includes('403')) {
        setTransactionsError("You don't have permission to view these transactions.");
      } else if (err.message.includes('500')) {
        setTransactionsError("Server error occurred. Please try again later.");
      } else {
        setTransactionsError(err.message || "Failed to load transactions");
      }
    } finally {
      setTransactionsLoading(false);
    }
  };

  // NEW FUNCTION: Update transaction status
  const updateTransactionStatus = async (transactionId, newStatus) => {
    setActionLoading(true);
    try {
      const updateData = {
        status: newStatus
      };

      console.log('Updating transaction status:', { transactionId, newStatus });

      const res = await fetch(
        `https://sure-proxies-server.onrender.com/transactions/${transactionId}`,
        {
          method: "PUT",
          headers: getAuthHeaders(),
          body: JSON.stringify(updateData),
        }
      );
      
      await handleApiError(res);
      const result = await res.json();
      
      // Update the local state with the updated transaction
      setTransactions(prev => prev.map(transaction => 
        transaction.id === transactionId || transaction.transactionId === transactionId
          ? { ...transaction, status: newStatus.toLowerCase() }
          : transaction
      ));
      
      setUpdateDialogOpen(false);
      setSelectedTransaction(null);
      
      console.log('Transaction status updated successfully:', result);
      return result;
    } catch (err) {
      console.error("Update transaction status error:", err);
      throw err;
    } finally {
      setActionLoading(false);
    }
  };

  // Create transaction for a specific user
  const createTransaction = async (transactionData) => {
    setActionLoading(true);
    try {
      const createData = {
        amount: parseFloat(transactionData.amount),
        description: transactionData.description,
        type: transactionData.type,
        status: transactionData.status,
        currency: transactionData.currency || "USD",
        reference: transactionData.reference || `TXN-${Date.now()}`,
        metadata: {
          createdBy: "admin",
          source: "admin_dashboard",
          ...transactionData.metadata
        }
      };

      console.log('Creating transaction with data:', createData);

      const res = await fetch(
        `https://sure-proxies-server.onrender.com/transactions/${transactionData.userId}`,
        {
          method: "POST",
          headers: getAuthHeaders(),
          body: JSON.stringify(createData),
        }
      );
      
      await handleApiError(res);
      const result = await res.json();
      
      setTransactions(prev => [result, ...prev]);
      setCreateDialogOpen(false);
      
      return result;
    } catch (err) {
      console.error("Create transaction error:", err);
      throw err;
    } finally {
      setActionLoading(false);
    }
  };

  // Enhanced user selection handler with validation
  const handleUserSelectionForTransactions = (selectedUserId) => {
    if (!selectedUserId) {
      setTransactionsError("Please select a user to view their transactions.");
      return;
    }
    
    setSelectedUserId(selectedUserId);
    setTransactions([]);
    setTransactionsError(null);
    fetchUserTransactions(selectedUserId);
  };

  // NEW FUNCTION: Handle update transaction dialog
  const handleUpdateTransaction = (transaction) => {
    setSelectedTransaction(transaction);
    setUpdateDialogOpen(true);
  };

  return (
    <Box mt={4}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h6">Transaction Management</Typography>
        <Box display="flex" gap={2}>
          <Button
            onClick={() => setCreateDialogOpen(true)}
            variant="contained"
            startIcon={<AddIcon />}
            color="primary"
          >
            Create Transaction
          </Button>
        </Box>
      </Box>

      {transactionsError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {transactionsError}
        </Alert>
      )}

      {transactionsLoading && (
        <Box display="flex" alignItems="center" gap={2} mb={2}>
          <CircularProgress size={20} />
          <Typography>Loading transactions...</Typography>
        </Box>
      )}

      {!transactionsLoading && !transactionsError && transactions.length === 0 && (
        <Alert severity="info">
          {selectedUserId ? 
            `No transactions found for user ${selectedUserId}. Create a transaction or select a different user.` :
            "No transactions found. Select a user to view their transactions."
          }
        </Alert>
      )}

      {!transactionsLoading && !transactionsError && transactions.length > 0 && (
        <>
          <Box mb={2} p={2} bgcolor="primary.bgColor" borderRadius={1}>
            <Typography variant="body2" color="text.secondary">
              Showing {transactions.length} transaction(s) for user: <strong>{selectedUserId}</strong>
            </Typography>
          </Box>
          
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Transaction ID</TableCell>
                  <TableCell>User ID</TableCell>
                  <TableCell>Amount</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell>Reference</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {transactions.map((transaction, idx) => (
                  <TableRow key={transaction.id || transaction.transactionId || idx}>
                    <TableCell>
                      <Typography variant="body2" fontWeight="bold">
                        {transaction.id || transaction.transactionId || "N/A"}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{transaction.userId || "N/A"}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography 
                        variant="body2" 
                        fontWeight="bold"
                        color={transaction.type?.toLowerCase() === 'credit' ? 'success.main' : 'error.main'}
                      >
                        {transaction.type?.toLowerCase() === 'debit' ? '-' : '+'}
                        ${transaction.amount || "0.00"} {transaction.currency || 'USD'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={transaction.type?.toUpperCase() || "N/A"}
                        color={getTransactionTypeColor(transaction.type)}
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={transaction.status?.toUpperCase() || "UNKNOWN"}
                        color={getTransactionStatusColor(transaction.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {transaction.description || "No description"}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {transaction.reference || "N/A"}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {transaction.createdAt
                          ? new Date(transaction.createdAt).toLocaleDateString()
                          : "N/A"}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <IconButton
                        size="small"
                        onClick={() => handleUpdateTransaction(transaction)}
                        color="primary"
                        title="Update Status"
                      >
                        <EditIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      )}

      {/* Create Transaction Dialog */}
      <TransactionFormDialog
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        onSubmit={createTransaction}
        users={users}
        loading={actionLoading}
      />

      {/* UPDATE: Transaction Status Update Dialog */}
      <TransactionStatusUpdateDialog
        open={updateDialogOpen}
        onClose={() => {
          setUpdateDialogOpen(false);
          setSelectedTransaction(null);
        }}
        onSubmit={(newStatus) => updateTransactionStatus(
          selectedTransaction?.id || selectedTransaction?.transactionId, 
          newStatus
        )}
        transaction={selectedTransaction}
        loading={actionLoading}
      />

      {/* Enhanced User Transaction Lookup */}
      <Box mt={4}>
        <Typography variant="h6" mb={2}>Lookup User Transactions</Typography>
        <Box display="flex" gap={2} alignItems="center" flexWrap="wrap">
          <FormControl sx={{ minWidth: 250 }}>
            <InputLabel>Select User</InputLabel>
            <Select
              value={selectedUserId}
              label="Select User"
              onChange={(e) => handleUserSelectionForTransactions(e.target.value)}
            >
              {users.map((user) => (
                <MenuItem 
                  key={user.id || user.userId} 
                  value={user.id || user.userId}
                >
                  {user.email || user.name || `${user.firstName || ''} ${user.lastName || ''}`.trim() || "Unknown User"} ({user.id || user.userId})
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          
          <Button
            onClick={() => {
              if (selectedUserId) {
                fetchUserTransactions(selectedUserId);
              }
            }}
            variant="outlined"
            disabled={transactionsLoading || !selectedUserId}
            startIcon={transactionsLoading ? <CircularProgress size={16} /> : null}
          >
            {transactionsLoading ? "Loading..." : "Refresh"}
          </Button>
          
          <Button
            onClick={() => {
              setTransactions([]);
              setSelectedUserId('');
              setTransactionsError(null);
            }}
            variant="outlined"
            disabled={transactionsLoading}
          >
            Clear Results
          </Button>
        </Box>
        
        <Box mt={2} p={2} bgcolor="grey.100" borderRadius={1}>
          <Typography variant="body2" color="text.secondary" mb={1}>
            Quick Test with Example User ID:
          </Typography>
          <Button
            onClick={() => handleUserSelectionForTransactions('67890TF')}
            variant="outlined"
            size="small"
            disabled={transactionsLoading}
          >
            Test with User ID: 67890TF
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

// ============ NEW: TRANSACTION STATUS UPDATE DIALOG =============
const TransactionStatusUpdateDialog = ({ open, onClose, onSubmit, transaction, loading = false }) => {
  const [newStatus, setNewStatus] = useState("");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (open && transaction) {
      setNewStatus(transaction.status || "");
      setFormError("");
    }
  }, [open, transaction]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!newStatus.trim()) {
      setFormError("Please select a new status");
      return;
    }

    if (newStatus === transaction?.status) {
      setFormError("Please select a different status than the current one");
      return;
    }

    try {
      await onSubmit(newStatus);
    } catch (err) {
      setFormError(err.message || "An error occurred while updating the transaction status");
    }
  };

  const statusOptions = [
    { value: "pending", label: "Pending", color: "warning" },
    { value: "completed", label: "Completed", color: "success" },
    { value: "failed", label: "Failed", color: "error" },
    { value: "cancelled", label: "Cancelled", color: "default" },
    { value: "processing", label: "Processing", color: "info" },
    { value: "refunded", label: "Refunded", color: "info" }
  ];

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>
          <Box display="flex" alignItems="center" gap={1}>
            <EditIcon />
            Update Transaction Status
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={3} pt={1}>
            {formError && (
              <Alert severity="error">{formError}</Alert>
            )}

            {transaction && (
              <Box p={2} bgcolor="grey.50" borderRadius={1}>
                <Typography variant="body2" color="text.secondary" mb={1}>
                  Transaction Details:
                </Typography>
                <Typography variant="body2">
                  <strong>ID:</strong> {transaction.id || transaction.transactionId}
                </Typography>
                <Typography variant="body2">
                  <strong>User:</strong> {transaction.userId}
                </Typography>
                <Typography variant="body2">
                  <strong>Amount:</strong> ${transaction.amount} {transaction.currency}
                </Typography>
                <Typography variant="body2">
                  <strong>Current Status:</strong> 
                  <Chip
                    label={transaction.status?.toUpperCase()}
                    size="small"
                    color={getTransactionStatusColor(transaction.status)}
                    sx={{ ml: 1 }}
                  />
                </Typography>
              </Box>
            )}
            
            <FormControl fullWidth required>
              <InputLabel>New Status</InputLabel>
              <Select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                label="New Status"
              >
                {statusOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Chip
                        label={option.label}
                        size="small"
                        color={option.color}
                        variant="outlined"
                      />
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Alert severity="info" sx={{ mt: 1 }}>
              This action will immediately update the transaction status. Make sure you want to proceed.
            </Alert>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={16} /> : <EditIcon />}
          >
            {loading ? "Updating..." : "Update Status"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

// ============ TRANSACTION FORM DIALOG =============
const TransactionFormDialog = ({ open, onClose, onSubmit, users, loading = false }) => {
  const [formData, setFormData] = useState({
    userId: "",
    amount: "",
    type: "credit",
    status: "completed",
    description: "",
    currency: "USD",
    reference: "",
  });
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (open) {
      setFormData({
        userId: "",
        amount: "",
        type: "credit",
        status: "completed",
        description: "",
        currency: "USD",
        reference: `TXN-${Date.now()}`,
      });
      setFormError("");
    }
  }, [open]);

  const handleChange = (field) => (event) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    // Validation
    if (!formData.userId) {
      setFormError("Please select a user");
      return;
    }

    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      setFormError("Please enter a valid amount greater than 0");
      return;
    }

    if (!formData.description.trim()) {
      setFormError("Please enter a description for this transaction");
      return;
    }

    try {
      await onSubmit(formData);
    } catch (err) {
      setFormError(err.message || "An error occurred while creating the transaction");
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>
          <Box display="flex" alignItems="center" gap={1}>
            <PaymentIcon />
            Create New Transaction
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={3} pt={1}>
            {formError && (
              <Alert severity="error">{formError}</Alert>
            )}
            
            <FormControl fullWidth required>
              <InputLabel>Select User</InputLabel>
              <Select
                value={formData.userId}
                onChange={handleChange("userId")}
                label="Select User"
              >
                {users.map((user) => (
                  <MenuItem 
                    key={user.id || user.userId} 
                    value={user.id || user.userId}
                  >
                    {user.email || user.name || `${user.firstName || ''} ${user.lastName || ''}`.trim() || "Unknown User"} ({user.id || user.userId})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Box display="flex" gap={2}>
              <TextField
                label="Amount"
                type="number"
                value={formData.amount}
                onChange={handleChange("amount")}
                required
                fullWidth
                inputProps={{ 
                  step: "0.01", 
                  min: "0.01" 
                }}
                placeholder="0.00"
              />
              
              <FormControl sx={{ minWidth: 100 }}>
                <InputLabel>Currency</InputLabel>
                <Select
                  value={formData.currency}
                  onChange={handleChange("currency")}
                  label="Currency"
                >
                  <MenuItem value="USD">USD</MenuItem>
                  <MenuItem value="EUR">EUR</MenuItem>
                  <MenuItem value="GBP">GBP</MenuItem>
                </Select>
              </FormControl>
            </Box>
            
            <FormControl fullWidth>
              <InputLabel>Transaction Type</InputLabel>
              <Select
                value={formData.type}
                onChange={handleChange("type")}
                label="Transaction Type"
              >
                <MenuItem value="credit">Credit (Add Money)</MenuItem>
                <MenuItem value="debit">Debit (Subtract Money)</MenuItem>
                <MenuItem value="refund">Refund</MenuItem>
                <MenuItem value="bonus">Bonus</MenuItem>
                <MenuItem value="penalty">Penalty</MenuItem>
              </Select>
            </FormControl>
            
            <FormControl fullWidth>
              <InputLabel>Status</InputLabel>
              <Select
                value={formData.status}
                onChange={handleChange("status")}
                label="Status"
              >
                <MenuItem value="completed">Completed</MenuItem>
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="failed">Failed</MenuItem>
                <MenuItem value="cancelled">Cancelled</MenuItem>
              </Select>
            </FormControl>

            <TextField
              label="Reference ID"
              value={formData.reference}
              onChange={handleChange("reference")}
              fullWidth
              placeholder="Auto-generated if empty"
              helperText="Unique identifier for this transaction"
            />
            
            <TextField
              label="Description"
              value={formData.description}
              onChange={handleChange("description")}
              required
              fullWidth
              multiline
              rows={3}
              placeholder="Enter a detailed description of this transaction..."
              helperText="Provide context for why this transaction is being created"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={16} /> : <PaymentIcon />}
          >
            {loading ? "Creating..." : "Create Transaction"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

// ============ USER MANAGEMENT SECTION =============
const UserManagementSection = () => {
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchAllUsers();
  }, []);

  // Fetch all users
  const fetchAllUsers = async () => {
    setUsersLoading(true);
    setUsersError(null);
    try {
      const res = await fetch(
        "https://sure-proxies-server.onrender.com/user/all",
        { headers: getAuthHeaders() }
      );
      await handleApiError(res);
      const data = await res.json();
      const arr = Array.isArray(data) ? data : data.users || [];
      setUsers(arr);
    } catch (err) {
      console.error("Fetch users error:", err);
      setUsersError(err.message);
    } finally {
      setUsersLoading(false);
    }
  };

  // Create user
  const createUser = async (userData) => {
    setActionLoading(true);
    try {
      const createData = {
        fullName: userData.name.trim(),
        firstName: userData.name.split(' ')[0] || userData.name,
        lastName: userData.name.split(' ').slice(1).join(' ') || userData.name.split(' ')[0],
        email: userData.email,
        phoneNumber: userData.phoneNumber,
        password: userData.password,
        role: userData.role,
        status: userData.status,
      };

      console.log('Creating user with data:', createData);

      const res = await fetch(
        "https://sure-proxies-server.onrender.com/user/createUser",
        {
          method: "POST",
          headers: getAuthHeaders(),
          body: JSON.stringify(createData),
        }
      );
      
      await handleApiError(res);
      await fetchAllUsers(); 
      setCreateDialogOpen(false);
    } catch (err) {
      console.error("Create user error:", err);
      throw err;
    } finally {
      setActionLoading(false);
    }
  };

  // Update user
  const updateUser = async (userId, userData) => {
    setActionLoading(true);
    try {
      const updateData = {
        id: userId,
        fullName: userData.name.trim(),
        firstName: userData.name.split(' ')[0] || userData.name,
        lastName: userData.name.split(' ').slice(1).join(' ') || userData.name.split(' ')[0],
        email: userData.email,
        phoneNumber: userData.phoneNumber,
        role: userData.role,
        status: userData.status,
        ...(userData.password && { password: userData.password }),
      };

      console.log('Updating user with data:', updateData);

      const res = await fetch(
        "https://sure-proxies-server.onrender.com/user/",
        {
          method: "PUT",
          headers: getAuthHeaders(),
          body: JSON.stringify(updateData),
        }
      );
      
      await handleApiError(res);
      await fetchAllUsers(); 
      setEditDialogOpen(false);
      setSelectedUser(null);
    } catch (err) {
      console.error("Update user error:", err);
      throw err;
    } finally {
      setActionLoading(false);
    }
  };

  // Delete user
  const deleteUser = async (userId) => {
    setActionLoading(true);
    try {
      const res = await fetch(
        `https://sure-proxies-server.onrender.com/user/`,
        {
          method: "DELETE",
          headers: getAuthHeaders(),
          body: JSON.stringify({ id: userId }),
        }
      );
      
      await handleApiError(res);
      await fetchAllUsers(); 
      setDeleteDialogOpen(false);
      setSelectedUser(null);
    } catch (err) {
      console.error("Delete user error:", err);
      throw err;
    } finally {
      setActionLoading(false);
    }
  };

  const handleEditUser = (user) => {
    setSelectedUser(user);
    setEditDialogOpen(true);
  };

  const handleDeleteUser = (user) => {
    setSelectedUser(user);
    setDeleteDialogOpen(true);
  };

  const getUserStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "active":
        return "success";
      case "inactive":
        return "error";
      case "suspended":
        return "warning";
      default:
        return "default";
    }
  };

  return (
    <Box mt={4}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h6">User Management</Typography>
        <Box display="flex" gap={2}>
          <Button
            onClick={() => setCreateDialogOpen(true)}
            variant="contained"
            startIcon={<PersonAddIcon />}
          >
            Create User
          </Button>
          <Button
            onClick={fetchAllUsers}
            variant="outlined"
            disabled={usersLoading}
            startIcon={usersLoading ? <CircularProgress size={16} /> : null}
          >
            {usersLoading ? "Refreshing..." : "Refresh"}
          </Button>
        </Box>
      </Box>

      {usersError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          Error loading users: {usersError}
        </Alert>
      )}

      {usersLoading && (
        <Box display="flex" alignItems="center" gap={2} mb={2}>
          <CircularProgress size={20} />
          <Typography>Loading users...</Typography>
        </Box>
      )}

      {!usersLoading && !usersError && users.length === 0 && (
        <Alert severity="info">No users found in the system.</Alert>
      )}

      {!usersLoading && !usersError && users.length > 0 && (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>User ID</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Created Date</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.map((user, idx) => (
                <TableRow key={user.id || user.userId || idx}>
                  <TableCell>
                    <Typography variant="body2" fontWeight="bold">
                      {user.id || user.userId || "N/A"}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {user.name || `${user.firstName || ''} ${user.lastName || ''}`.trim() || "N/A"}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{user.email || "N/A"}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{user.phoneNumber || user.phone || "N/A"}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{user.role || "user"}</Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={user.status?.toUpperCase() || "ACTIVE"}
                      color={getUserStatusColor(user.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString()
                        : "N/A"}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Box display="flex" gap={1}>
                      <IconButton
                        size="small"
                        onClick={() => handleEditUser(user)}
                        color="primary"
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleDeleteUser(user)}
                        color="error"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Create User Dialog */}
      <UserFormDialog
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        onSubmit={createUser}
        title="Create New User"
        loading={actionLoading}
      />

      {/* Edit User Dialog */}
      <UserFormDialog
        open={editDialogOpen}
        onClose={() => {
          setEditDialogOpen(false);
          setSelectedUser(null);
        }}
        onSubmit={(userData) => updateUser(selectedUser?.id || selectedUser?.userId, userData)}
        title="Edit User"
        user={selectedUser}
        loading={actionLoading}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => {
          setDeleteDialogOpen(false);
          setSelectedUser(null);
        }}
      >
        <DialogTitle>Delete User</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete user "{selectedUser?.name || selectedUser?.email}"?
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setDeleteDialogOpen(false);
              setSelectedUser(null);
            }}
            disabled={actionLoading}
          >
            Cancel
          </Button>
          <Button
            onClick={() => deleteUser(selectedUser?.id || selectedUser?.userId)}
            color="error"
            variant="contained"
            disabled={actionLoading}
            startIcon={actionLoading ? <CircularProgress size={16} /> : null}
          >
            {actionLoading ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

// ============ USER FORM DIALOG =============
const UserFormDialog = ({ open, onClose, onSubmit, title, user = null, loading = false }) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    role: "user",
    status: "active",
    password: "",
  });
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.fullName || user.name || `${user.firstName || ''} ${user.lastName || ''}`.trim() || "",
        email: user.email || "",
        phoneNumber: user.phoneNumber || user.phone || "",
        role: user.role || "user",
        status: user.status || "active",
        password: "",
      });
    } else {
      setFormData({
        name: "",
        email: "",
        phoneNumber: "",
        role: "user",
        status: "active",
        password: "",
      });
    }
    setFormError("");
  }, [user, open]);

  const handleChange = (field) => (event) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    // Validation
    if (!formData.name.trim()) {
      setFormError("Name is required");
      return;
    }

    if (!formData.email.trim()) {
      setFormError("Email is required");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setFormError("Please enter a valid email address");
      return;
    }

    if (!formData.phoneNumber.trim()) {
      setFormError("Phone number is required");
      return;
    }

    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    if (!phoneRegex.test(formData.phoneNumber.replace(/[\s\-\(\)]/g, ''))) {
      setFormError("Please enter a valid phone number");
      return;
    }

    if (!user && !formData.password.trim()) {
      setFormError("Password is required for new users");
      return;
    }

    if (formData.password && formData.password.length < 6) {
      setFormError("Password must be at least 6 characters long");
      return;
    }

    try {
      const submitData = { ...formData };
      if (user && !submitData.password.trim()) {
        delete submitData.password; 
      }
      await onSubmit(submitData);
    } catch (err) {
      setFormError(err.message || "An error occurred");
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>{title}</DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={3} pt={1}>
            {formError && (
              <Alert severity="error">{formError}</Alert>
            )}
            
            <TextField
              label="Full Name"
              value={formData.name}
              onChange={handleChange("name")}
              required
              fullWidth
              placeholder="Enter full name"
            />
            
            <TextField
              label="Email"
              type="email"
              value={formData.email}
              onChange={handleChange("email")}
              required
              fullWidth
              placeholder="user@example.com"
            />
            
            <TextField
              label="Phone Number"
              type="tel"
              value={formData.phoneNumber}
              onChange={handleChange("phoneNumber")}
              required
              fullWidth
              placeholder="+1234567890 or 1234567890"
              helperText="Enter phone number with or without country code"
            />
            
            <TextField
              label={user ? "New Password (leave blank to keep current)" : "Password"}
              type="password"
              value={formData.password}
              onChange={handleChange("password")}
              required={!user}
              fullWidth
              placeholder={user ? "Leave blank to keep current password" : "Enter password"}
              helperText="Password must be at least 6 characters long"
            />
            
            <FormControl fullWidth>
              <InputLabel>Role</InputLabel>
              <Select
                value={formData.role}
                onChange={handleChange("role")}
                label="Role"
              >
                <MenuItem value="user">User</MenuItem>
                <MenuItem value="admin">Admin</MenuItem>
                <MenuItem value="moderator">Moderator</MenuItem>
              </Select>
            </FormControl>
            
            <FormControl fullWidth>
              <InputLabel>Status</InputLabel>
              <Select
                value={formData.status}
                onChange={handleChange("status")}
                label="Status"
              >
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="inactive">Inactive</MenuItem>
                <MenuItem value="suspended">Suspended</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={16} /> : null}
          >
            {loading ? "Saving..." : user ? "Update" : "Create"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

// ============ ALL PURCHASES TABLE =============
const AllPurchasesSection = () => {
  const [purchases, setPurchases] = useState([]);
  const [purchasesLoading, setPurchasesLoading] = useState(true);
  const [purchasesError, setPurchasesError] = useState(null);

  useEffect(() => {
    fetchAllPurchases();
  }, []);

  const fetchAllPurchases = async () => {
    setPurchasesLoading(true);
    setPurchasesError(null);
    try {
      const res = await fetch(
        "https://sure-proxies-server.onrender.com/proxy_order/admin/all-purchases",
        { headers: getAuthHeaders() }
      );
      await handleApiError(res);
      const data = await res.json();
      const arr = Array.isArray(data)
        ? data
        : Array.isArray(data.purchases)
        ? data.purchases
        : [];

      const clean = arr.map(p => {
        let userId = p.userId;
        if (userId && typeof userId === "object") userId = userId.id ?? null;
        let createdAt = p.createdAt;
        if (createdAt && createdAt._seconds)
          createdAt = new Date(createdAt._seconds * 1000).toISOString();
        return { ...p, userId, createdAt };
      });
      setPurchases(clean);
    } catch (err) {
      console.error("Fetch purchases error:", err);
      setPurchasesError(err.message);
    } finally {
      setPurchasesLoading(false);
    }
  };

  const getStatusColor = status => {
    switch (status?.toLowerCase()) {
      case "completed":
      case "active":
        return "success";
      case "pending":
        return "warning";
      case "failed":
      case "expired":
        return "error";
      default:
        return "default";
    }
  };

  return (
    <Box mt={4}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h6">All Purchases</Typography>
        <Button
          onClick={fetchAllPurchases}
          variant="outlined"
          disabled={purchasesLoading}
          startIcon={purchasesLoading ? <CircularProgress size={16} /> : null}
        >
          {purchasesLoading ? "Refreshing..." : "Refresh"}
        </Button>
      </Box>

      {purchasesError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          Error loading purchases: {purchasesError}
        </Alert>
      )}

      {purchasesLoading && (
        <Box display="flex" alignItems="center" gap={2} mb={2}>
          <CircularProgress size={20} />
          <Typography>Loading all purchases...</Typography>
        </Box>
      )}

      {!purchasesLoading && !purchasesError && purchases.length === 0 && (
        <Alert severity="info">No purchases found in the system.</Alert>
      )}

      {!purchasesLoading && !purchasesError && purchases.length > 0 && (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Order ID</TableCell>
                <TableCell>User ID</TableCell>
                <TableCell>Service</TableCell>
                <TableCell>Quantity</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Date</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {purchases.map((purchase, idx) => (
                <TableRow key={purchase.id || idx}>
                  <TableCell>
                    <Typography variant="body2" fontWeight="bold">
                      {purchase.orderId || purchase.id || "N/A"}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{purchase.userId || "Unknown"}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {purchase.serviceName || purchase.productName || "Proxy Service"}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{purchase.quantity || 1}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight="bold" color="primary.main">
                      ${purchase.totalAmount || purchase.amount || purchase.pricePaid || "N/A"}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={purchase.status?.toUpperCase() || "UNKNOWN"}
                      color={getStatusColor(purchase.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {purchase.createdAt
                        ? new Date(purchase.createdAt).toLocaleDateString()
                        : "N/A"}
                    </Typography>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
};

// ============ STUBS FOR YOUR OTHER SECTIONS =============
const PricingMarkupSection = () => {
  return (
    <Box mt={4}>
      <Typography variant="h6">Pricing Markup Section</Typography>
      <Typography variant="body2" color="text.secondary" mt={2}>
        This section will contain pricing and markup configuration options.
      </Typography>
    </Box>
  );
};

const ConfigurationSection = () => {
  return (
    <Box mt={4}>
      <Typography variant="h6">Configuration Section</Typography>
      <Typography variant="body2" color="text.secondary" mt={2}>
        This section will contain system configuration options.
      </Typography>
    </Box>
  );
};