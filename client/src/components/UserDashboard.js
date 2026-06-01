import React, { useState, useEffect, useCallback } from 'react';
import { 
  Container, 
  Paper, 
  Typography, 
  TextField, 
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
  Alert,
  Box
} from '@mui/material';
// Removed unused Grid import

const UserDashboard = ({ user }) => {
  const [books, setBooks] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [borrowedBooks, setBorrowedBooks] = useState([]);
  const [error, setError] = useState(null);
  const [selectedBook, setSelectedBook] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const fetchBorrowedBooks = useCallback(async () => {
    try {
      if (!user?._id) {
        console.warn('No user ID available');
        return;
      }
      const response = await fetch(`http://localhost:5000/api/transactions/member/${user._id}`);
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to fetch borrowed books');
      }
      const data = await response.json();
      setBorrowedBooks(data || []);
      setError(null);
    } catch (error) {
      console.error('Error fetching borrowed books:', error);
      setBorrowedBooks([]);
      setError(error.message || 'Unable to fetch borrowed books. Please try again later.');
    }
  }, [user?._id]);

  useEffect(() => {
    fetchBooks();
    fetchBorrowedBooks();
  }, [user, fetchBorrowedBooks]);

  const fetchBooks = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/books');
      const data = await response.json();
      setBooks(data);
    } catch (error) {
      console.error('Error fetching books:', error);
    }
  };

  const handleBorrow = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/transactions/borrow', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          bookId: selectedBook._id,
          memberId: user._id,
        }),
      });

      if (response.ok) {
        setDialogOpen(false);
        fetchBooks();
        fetchBorrowedBooks();
      }
    } catch (error) {
      console.error('Error borrowing book:', error);
    }
  };

  const filteredBooks = books.filter(book => 
    book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    book.author.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Container>
      <Typography variant="h4" style={{ margin: '20px 0' }}>Welcome, {user.name}</Typography>
      
      {error && (
        <Alert severity="error" style={{ marginBottom: 20 }}>
          {error}
        </Alert>
      )}

      <Paper style={{ padding: 20, marginBottom: 20 }}>
        <Typography variant="h6" gutterBottom>Search Books</Typography>
        <TextField
          fullWidth
          margin="normal"
          label="Search by title or author"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </Paper>

      <Paper style={{ padding: 20, marginBottom: 20 }}>
        <Typography variant="h6" gutterBottom>Available Books</Typography>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Title</TableCell>
                <TableCell>Author</TableCell>
                <TableCell>Publisher</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredBooks.map((book) => (
                <TableRow key={book._id}>
                  <TableCell>{book.title}</TableCell>
                  <TableCell>{book.author}</TableCell>
                  <TableCell>{book.publisher}</TableCell>
                  <TableCell>{book.isAvailable ? 'Available' : 'Borrowed'}</TableCell>
                  <TableCell>
                    {book.isAvailable && (
                      <Button 
                        color="primary"
                        onClick={() => {
                          setSelectedBook(book);
                          setDialogOpen(true);
                        }}
                      >
                        Borrow
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Paper style={{ padding: 20 }}>
        <Typography variant="h6" gutterBottom>My Borrowed Books</Typography>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Title</TableCell>
                <TableCell>Borrow Date</TableCell>
                <TableCell>Due Date</TableCell>
                <TableCell>Fine (Rs.)</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {borrowedBooks.length > 0 ? (
                borrowedBooks.map((transaction) => {
                  const borrowDate = new Date(transaction.issueDate);
                  const dueDate = new Date(borrowDate);
                  dueDate.setMonth(dueDate.getMonth() + 2);
                  const today = new Date();
                  const daysOverdue = today > dueDate ? 
                    Math.floor((today - dueDate) / (1000 * 60 * 60 * 24)) : 0;
                  const fine = daysOverdue * 10;

                  return (
                    <TableRow key={transaction._id}>
                      <TableCell>{transaction.bookId?.title || 'Unknown Book'}</TableCell>
                      <TableCell>{borrowDate.toLocaleDateString()}</TableCell>
                      <TableCell>{dueDate.toLocaleDateString()}</TableCell>
                      <TableCell>{fine > 0 ? `Rs. ${fine}` : '-'}</TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={4} align="center">No books borrowed yet</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
      >
        <DialogTitle>Confirm Borrow</DialogTitle>
        <DialogContent>
          Are you sure you want to borrow "{selectedBook?.title}"?
          <Typography variant="body2" style={{ marginTop: 10 }}>
            Note: The book must be returned within 2 months to avoid fines.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleBorrow} color="primary">Confirm</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default UserDashboard;