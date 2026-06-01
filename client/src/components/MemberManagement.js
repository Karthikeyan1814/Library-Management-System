import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Button,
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
  Box,
  InputAdornment,
  IconButton,
  Alert
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';

const MemberManagement = () => {
  const [members, setMembers] = useState([]);
  const [open, setOpen] = useState(false);
  const [newMember, setNewMember] = useState({
    name: '',
    address: '',
    phone: ''
  });
  const [editMember, setEditMember] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [selectedMemberId, setSelectedMemberId] = useState(null);
  const [generatedCredentials, setGeneratedCredentials] = useState(null);

  useEffect(() => {
    fetchMembers();
  }, []);

  const fetchMembers = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/members');
      const data = await response.json();
      setMembers(data);
    } catch (error) {
      console.error('Error fetching members:', error);
    }
  };

  const handleAddMember = async () => {
    // Validate required fields
    if (!newMember.name || !newMember.address || !newMember.phone) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      const memberData = {
        name: newMember.name.trim(),
        address: newMember.address.trim(),
        phone: newMember.phone.trim()
      };

      const response = await fetch('http://localhost:5000/api/members', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(memberData),
      });
      
      if (response.ok) {
        const data = await response.json();
        setGeneratedCredentials(data.generatedCredentials);
        setOpen(false);
        setNewMember({ name: '', address: '', phone: '' });
        fetchMembers();
      } else {
        const errorData = await response.json();
        console.error('Server error response:', errorData);
        alert(`Error creating member: ${errorData.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error adding member:', error);
      alert('Error creating member. Please try again.');
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
  };

  const handleDeleteMember = (id) => {
    setSelectedMemberId(id);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/members/${selectedMemberId}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        setDeleteConfirmOpen(false);
        setSelectedMemberId(null);
        fetchMembers();
      }
    } catch (error) {
      console.error('Error deleting member:', error);
    }
  };

  const handleEditMember = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/members/${editMember._id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editMember),
      });
      
      if (response.ok) {
        setOpen(false);
        setEditMember(null);
        fetchMembers();
      }
    } catch (error) {
      console.error('Error updating member:', error);
    }
  };

  return (
    <Container>
      <Typography variant="h4" style={{ margin: '20px 0' }}>Member Management</Typography>
      
      <Box sx={{ mb: 2 }}>
        <Button 
          variant="contained" 
          color="primary"
          onClick={() => {
            setEditMember(null);
            setOpen(true);
            setGeneratedCredentials(null);
          }}
        >
          Add Member
        </Button>
      </Box>

      {generatedCredentials && (
        <Alert 
          severity="success" 
          sx={{ mb: 2 }}
          action={
            <Button color="inherit" size="small" onClick={() => setGeneratedCredentials(null)}>
              Close
            </Button>
          }
        >
          Member created successfully! Please save these credentials:
          <Box sx={{ mt: 1 }}>
            <TextField
              fullWidth
              margin="dense"
              label="Username"
              value={generatedCredentials.username}
              InputProps={{
                readOnly: true,
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => handleCopy(generatedCredentials.username)}>
                      <ContentCopyIcon />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              fullWidth
              margin="dense"
              label="Password"
              type="password"
              value={generatedCredentials.password}
              InputProps={{
                readOnly: true,
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => handleCopy(generatedCredentials.password)}>
                      <ContentCopyIcon />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          </Box>
        </Alert>
      )}

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Address</TableCell>
              <TableCell>Phone</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {members.map((member) => (
              <TableRow key={member._id}>
                <TableCell>{member.name}</TableCell>
                <TableCell>{member.address}</TableCell>
                <TableCell>{member.phone}</TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button 
                      variant="outlined"
                      color="primary"
                      onClick={() => {
                        setEditMember(member);
                        setOpen(true);
                      }}
                    >
                      Edit
                    </Button>
                    <Button 
                      variant="outlined"
                      color="error"
                      onClick={() => handleDeleteMember(member._id)}
                    >
                      Delete
                    </Button>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog 
        open={open} 
        onClose={() => {
          setOpen(false);
          setEditMember(null);
        }}
        aria-labelledby="member-dialog-title"
      >
        <DialogTitle id="member-dialog-title">
          {editMember ? 'Edit Member' : 'Add New Member'}
        </DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            margin="normal"
            label="Name"
            required
            value={editMember ? editMember.name : newMember.name}
            onChange={(e) => editMember 
              ? setEditMember({ ...editMember, name: e.target.value })
              : setNewMember({ ...newMember, name: e.target.value })
            }
          />
          <TextField
            fullWidth
            margin="normal"
            label="Address"
            required
            value={editMember ? editMember.address : newMember.address}
            onChange={(e) => editMember
              ? setEditMember({ ...editMember, address: e.target.value })
              : setNewMember({ ...newMember, address: e.target.value })
            }
          />
          <TextField
            fullWidth
            margin="normal"
            label="Phone"
            required
            value={editMember ? editMember.phone : newMember.phone}
            onChange={(e) => editMember
              ? setEditMember({ ...editMember, phone: e.target.value })
              : setNewMember({ ...newMember, phone: e.target.value })
            }
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => {
            setOpen(false);
            setEditMember(null);
          }}>
            Cancel
          </Button>
          <Button 
            onClick={editMember ? handleEditMember : handleAddMember} 
            color="primary"
            variant="contained"
          >
            {editMember ? 'Save' : 'Add'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        aria-labelledby="delete-dialog-title"
        keepMounted
        disablePortal={false}
        container={document.body}
      >
        <DialogTitle id="delete-dialog-title">Confirm Delete</DialogTitle>
        <DialogContent>
          Are you sure you want to delete this member?
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirmOpen(false)}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default MemberManagement;