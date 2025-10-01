import React, { useEffect, useState } from "react";
import {
  Box,
  Grid,
  Typography,
  Button,
  TextField,
  Select,
  MenuItem,
  Modal,
  InputAdornment,
  Divider,
  CircularProgress,
} from "@mui/material";
import SectionPadding from "../subComponents/SectionPadding";
import RotateLeftIcon from "@mui/icons-material/RotateLeft";
import CancelIcon from "@mui/icons-material/Cancel";
import ExtensionIcon from "@mui/icons-material/Extension";
import WifiIcon from "@mui/icons-material/Wifi";
import SecurityIcon from "@mui/icons-material/Security";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import AddIcon from "@mui/icons-material/Add";

const protocols = ["HTTP", "SOCKS5"];
const authTypes = ["User/Pass", "IP Auth"];

const ProxiesManagement = () => {
  const [proxies, setProxies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bandwidthInput, setBandwidthInput] = useState({});
  const [protocolModal, setProtocolModal] = useState({ open: false, id: null, available: [], selected: "" });
  const [extendModal, setExtendModal] = useState({ open: false, id: null, months: 1 });
  const [whitelistModal, setWhitelistModal] = useState({ open: false, id: null, ip: "" });
  const [authTypeModal, setAuthTypeModal] = useState({ open: false, id: null, type: "" });

  // Fetch proxies for the logged-in user
  const fetchProxies = async () => {
    setLoading(true);
    try {
      const userId = "currentUserId";
      const res = await fetch(`https://sure-proxies-server.onrender.com/proxies/1234-5678-904D`);
      const data = await res.json();
      // Only set active proxies
      setProxies((data.proxies || []).filter(proxy => proxy.status === "active"));
    } catch (err) {
      setProxies([]);
    }
    setLoading(false);
  };
  useEffect(() => {
    fetchProxies();
  }, []);

  // Action handlers
  const handleCancel = async () => {
    await fetch(`https://sure-proxies-server.onrender.com/proxies/id/cancel`, { method: "POST" });
    // Optionally refresh proxies
  };

  const handleExtend = async (id) => {
  // Open modal to select months
  setExtendModal({ open: true, id, months: 1 });
  };

  const handleBuyBandwidth = async (id) => {
    await fetch(`https://sure-proxies-server.onrender.com/proxies/id/buy-bandwidth`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bandwidth: bandwidthInput[id] || 0 }),
    });
  };

  const handleWhitelistIP = async () => {
    await fetch(`https://sure-proxies-server.onrender.com/proxies/id/whitelist-ip`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ip: whitelistModal.ip }),
    });
    setWhitelistModal({ open: false, id: null, ip: "" });
  };

  // Open modal and fetch available protocols
  const handleOpenProtocolModal = async (id) => {
    const res = await fetch(`https://sure-proxies-server.onrender.com/proxies/id/change-protocol`);
    const data = await res.json();
    setProtocolModal({ open: true, id, available: data.protocols || [], selected: data.protocols?.[0] || "" });
  };

  // Confirm protocol change
  const handleConfirmProtocol = async () => {
    if (!protocolModal.id || !protocolModal.selected) return;
    await fetch(`https://sure-proxies-server.onrender.com/proxies/id/change-protocol`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ protocol: protocolModal.selected }),
    });
    setProtocolModal({ open: false, id: null, available: [], selected: "" });
  };

  const handleRotateIP = async (id) => {
    await fetch(`https://sure-proxies-server.onrender.com/proxies/id/rotate-ip`, { method: "POST" });
    // Refresh proxies after rotation
    await fetchProxies();
  };

  const handleChangeAuthType = async () => {
    await fetch(`https://sure-proxies-server.onrender.com/proxies/id/change-authentication-type`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: authTypeModal.type }),
    });
    setAuthTypeModal({ open: false, id: null, type: "" });
  };

  // Handler for confirming extension
  const handleConfirmExtend = async () => {
    if (!extendModal.id || !extendModal.months) return;
    await fetch(`https://sure-proxies-server.onrender.com/proxies/id/extend-period`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ months: extendModal.months }),
    });
    setExtendModal({ open: false, id: null, months: 1 });
  };

  return (
    <Box component={SectionPadding} pt={8} minHeight="100vh">
      <Typography variant="h5" mb={4}>Your Proxies</Typography>
      {loading ? (
        <CircularProgress />
      ) : proxies.length === 0 ? (
        <Typography>No proxies found.</Typography>
      ) : (
        <Grid container spacing={4}>
          {proxies.map(proxy => (
            <Grid item xs={12} md={6} key={proxy.id}>
              <Box sx={{
                border: "1px solid #eee",
                borderRadius: 3,
                p: 3,
                boxShadow: 1,
                background: "#fff",
              }}>
                <Typography variant="subtitle1" fontWeight={700}>
                  Proxy #{proxy.id}
                </Typography>
                <Divider sx={{ my: 1 }} />
                <Typography variant="body2">IP: {proxy.ip}</Typography>
                <Typography variant="body2">Port: {proxy.port}</Typography>
                <Typography variant="body2">Protocol: {proxy.protocol}</Typography>
                <Typography variant="body2">Auth Type: {proxy.authType}</Typography>
                <Typography variant="body2">Bandwidth: {proxy.bandwidth} GB</Typography>
                <Typography variant="body2">Status: {proxy.status}</Typography>
                <Box sx={{ mt: 2, display: "flex", gap: 1, flexWrap: "wrap" }}>
                  <Button
                    variant="outlined"
                    color="error"
                    startIcon={<CancelIcon />}
                    onClick={() => handleCancel(proxy.id)}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<ExtensionIcon />}
                    onClick={() => handleExtend(proxy.id)}
                  >
                    Extend
                  </Button>
      {/* Extend Period Modal */}
      <Modal open={extendModal.open} onClose={() => setExtendModal({ open: false, id: null, months: 1 })}>
        <Box sx={{
          position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)",
          bgcolor: "background.paper", p: 4, borderRadius: 2, boxShadow: 24, minWidth: 320
        }}>
          <Typography variant="h6" mb={2}>Extend Proxy Period</Typography>
          <TextField
            label="Months"
            type="number"
            fullWidth
            value={extendModal.months}
            onChange={e => setExtendModal({ ...extendModal, months: Math.max(1, Number(e.target.value)) })}
            sx={{ mb: 2 }}
            inputProps={{ min: 1 }}
          />
          <Button variant="contained" onClick={handleConfirmExtend} fullWidth>
            Confirm Extend
          </Button>
        </Box>
      </Modal>
                  <TextField
                    size="small"
                    type="number"
                    label="Buy Bandwidth"
                    value={bandwidthInput[proxy.id] || ""}
                    onChange={e =>
                      setBandwidthInput({ ...bandwidthInput, [proxy.id]: e.target.value })
                    }
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <Button
                            size="small"
                            variant="contained"
                            onClick={() => handleBuyBandwidth(proxy.id)}
                            startIcon={<AddIcon />}
                          >
                            Buy
                          </Button>
                        </InputAdornment>
                      ),
                    }}
                    sx={{ width: 160 }}
                  />
                  <Button
                    variant="outlined"
                    startIcon={<WifiIcon />}
                    onClick={() => setWhitelistModal({ open: true, id: proxy.id, ip: "" })}
                  >
                    Whitelist IP
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<SwapHorizIcon />}
                    onClick={() => handleOpenProtocolModal(proxy.id)}
                  >
                    Change Protocol
                  </Button>
      {/* Change Protocol Modal */}
      <Modal open={protocolModal.open} onClose={() => setProtocolModal({ open: false, id: null, available: [], selected: "" })}>
        <Box sx={{
          position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)",
          bgcolor: "background.paper", p: 4, borderRadius: 2, boxShadow: 24, minWidth: 320
        }}>
          <Typography variant="h6" mb={2}>Change Protocol</Typography>
          <Select
            fullWidth
            value={protocolModal.selected}
            onChange={e => setProtocolModal({ ...protocolModal, selected: e.target.value })}
            sx={{ mb: 2 }}
          >
            {protocolModal.available.map(p => (
              <MenuItem key={p} value={p}>{p}</MenuItem>
            ))}
          </Select>
          <Button variant="contained" onClick={handleConfirmProtocol} fullWidth>
            Confirm Change
          </Button>
        </Box>
      </Modal>
                  <Button
                    variant="outlined"
                    startIcon={<RotateLeftIcon />}
                    onClick={() => handleRotateIP(proxy.id)}
                  >
                    Rotate IP
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<SecurityIcon />}
                    onClick={() => setAuthTypeModal({ open: true, id: proxy.id, type: proxy.authType })}
                  >
                    Change Auth Type
                  </Button>
                </Box>
              </Box>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Whitelist IP Modal */}
      <Modal open={whitelistModal.open} onClose={() => setWhitelistModal({ open: false, id: null, ip: "" })}>
        <Box sx={{
          position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)",
          bgcolor: "background.paper", p: 4, borderRadius: 2, boxShadow: 24, minWidth: 320
        }}>
          <Typography variant="h6" mb={2}>Whitelist IP</Typography>
          <TextField
            label="IP Address"
            fullWidth
            value={whitelistModal.ip}
            onChange={e => setWhitelistModal({ ...whitelistModal, ip: e.target.value })}
            sx={{ mb: 2 }}
          />
          <Button variant="contained" onClick={handleWhitelistIP} fullWidth>
            Whitelist
          </Button>
        </Box>
      </Modal>

      {/* Change Auth Type Modal */}
      <Modal open={authTypeModal.open} onClose={() => setAuthTypeModal({ open: false, id: null, type: "" })}>
        <Box sx={{
          position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)",
          bgcolor: "background.paper", p: 4, borderRadius: 2, boxShadow: 24, minWidth: 320
        }}>
          <Typography variant="h6" mb={2}>Change Authentication Type</Typography>
          <Select
            fullWidth
            value={authTypeModal.type}
            onChange={e => setAuthTypeModal({ ...authTypeModal, type: e.target.value })}
            sx={{ mb: 2 }}
          >
            {authTypes.map(t => (
              <MenuItem key={t} value={t}>{t}</MenuItem>
            ))}
          </Select>
          <Button variant="contained" onClick={handleChangeAuthType} fullWidth>
            Change
          </Button>
        </Box>
      </Modal>
    </Box>
  );
};

export default ProxiesManagement;