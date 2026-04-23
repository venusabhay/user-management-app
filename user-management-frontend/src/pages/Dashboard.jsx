import { useEffect, useState } from "react";
import { Card, CardContent, Typography, Box, Grid } from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import DashboardIcon from "@mui/icons-material/Dashboard";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchUser = async () => {
      const res = await fetch(`${API_URL}/api/users/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setUser(data);
    };

    fetchUser();
  }, []);

  if (!user) return <p style={{ textAlign: "center" }}>Loading...</p>;

  return (
    <Box sx={{ p: 3, background: "#f4f7fa", minHeight: "100vh" }}>
      <Typography variant="h4" fontWeight={600} textAlign="center" mb={4}>
        <DashboardIcon /> Welcome, {user.firstName} {user.lastName}
      </Typography>

      <Grid container spacing={3} justifyContent="center">
        {/* Name */}
        <Grid item xs={12} md={4}>
          <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600}>
                <PersonIcon /> Name
              </Typography>
              <Typography variant="body1">{user.firstName} {user.lastName}</Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Email */}
        <Grid item xs={12} md={4}>
          <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600}>
                Email
              </Typography>
              <Typography variant="body1">{user.email}</Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Role */}
        <Grid item xs={12} md={3}>
          <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600}>
                <AdminPanelSettingsIcon /> Role
              </Typography>
              <Typography variant="body1" color={user.role === "admin" ? "green" : "blue"}>
                {user.role.toUpperCase()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}