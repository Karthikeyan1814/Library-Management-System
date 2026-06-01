import React, { useState, useEffect } from 'react';
import { Container, Grid, Paper, Typography } from '@mui/material';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalBooks: 0,
    availableBooks: 0,
    totalMembers: 0
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // Fetch books
      const booksResponse = await fetch('http://localhost:5000/api/books');
      const books = await booksResponse.json();
      
      // Fetch members
      const membersResponse = await fetch('http://localhost:5000/api/members');
      const members = await membersResponse.json();

      setStats({
        totalBooks: books.length,
        availableBooks: books.filter(book => book.isAvailable).length,
        totalMembers: members.length
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  return (
    <Container>
      <Typography variant="h4" style={{ margin: '20px 0' }}>Dashboard</Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Paper style={{ padding: 20 }}>
            <Typography variant="h6">Total Books</Typography>
            <Typography variant="h3">{stats.totalBooks}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper style={{ padding: 20 }}>
            <Typography variant="h6">Available Books</Typography>
            <Typography variant="h3">{stats.availableBooks}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper style={{ padding: 20 }}>
            <Typography variant="h6">Total Members</Typography>
            <Typography variant="h3">{stats.totalMembers}</Typography>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Dashboard;