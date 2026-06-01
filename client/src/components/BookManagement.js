import React, { useState, useEffect } from 'react';
import { 
  Container, 
  Paper, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow, 
  Button, 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  TextField, 
  DialogActions 
} from '@mui/material';

const BookManagement = () => {
  const [books, setBooks] = useState([]);
  const [open, setOpen] = useState(false);
  const [newBook, setNewBook] = useState({ title: '', author: '', publisher: '', condition: 'good' });
  const [editBook, setEditBook] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [selectedBookId, setSelectedBookId] = useState(null);

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/books');
      const data = await response.json();
      setBooks(data);
    } catch (error) {
      console.error('Error fetching books:', error);
    }
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleAddBook = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/books', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newBook),
      });
      
      if (response.ok) {
        handleClose();
        setNewBook({ title: '', author: '', publisher: '', condition: 'good' });
        fetchBooks(); // Refresh the books list
      }
    } catch (error) {
      console.error('Error adding book:', error);
    }
  };

  const handleDeleteBook = async (id) => {
    try {
      const response = await fetch(`http://localhost:5000/api/books/${id}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        fetchBooks(); // Refresh the books list
      }
    } catch (error) {
      console.error('Error deleting book:', error);
    }
  };

  const handleEditClick = (book) => {
    setEditBook(book);
    setOpen(true);
  };

  const handleEditBook = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/books/${editBook._id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editBook),
      });
      
      if (response.ok) {
        handleClose();
        setEditBook(null);
        fetchBooks();
      }
    } catch (error) {
      console.error('Error updating book:', error);
    }
  };

  const handleDeleteConfirm = () => {
    handleDeleteBook(selectedBookId);
    setDeleteConfirmOpen(false);
    setSelectedBookId(null);
  };

  return (
    <Container>
      <Button 
        variant="contained" 
        color="primary" 
        style={{ margin: '20px 0' }} 
        onClick={() => setOpen(true)}
      >
        Add New Book
      </Button>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Title</TableCell>
              <TableCell>Author</TableCell>
              <TableCell>Publisher</TableCell>
              <TableCell>Condition</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {books.map((book) => (
              <TableRow key={book._id}>
                <TableCell>{book.title}</TableCell>
                <TableCell>{book.author}</TableCell>
                <TableCell>{book.publisher}</TableCell>
                <TableCell>{book.condition}</TableCell>
                <TableCell>
                  <Button color="primary" onClick={() => handleEditClick(book)}>
                    Edit
                  </Button>
                  <Button 
                    color="secondary"
                    onClick={() => {
                      setSelectedBookId(book._id);
                      setDeleteConfirmOpen(true);
                    }}
                  >
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog 
        open={open} 
        onClose={() => {
          handleClose();
          setEditBook(null);
        }}
      >
        <DialogTitle>{editBook ? 'Edit Book' : 'Add New Book'}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            margin="normal"
            label="Title"
            value={editBook ? editBook.title : newBook.title}
            onChange={(e) => editBook
              ? setEditBook({ ...editBook, title: e.target.value })
              : setNewBook({ ...newBook, title: e.target.value })
            }
          />
          <TextField
            fullWidth
            margin="normal"
            label="Author"
            value={editBook ? editBook.author : newBook.author}
            onChange={(e) => editBook
              ? setEditBook({ ...editBook, author: e.target.value })
              : setNewBook({ ...newBook, author: e.target.value })
            }
          />
          <TextField
            fullWidth
            margin="normal"
            label="Publisher"
            value={editBook ? editBook.publisher : newBook.publisher}
            onChange={(e) => editBook
              ? setEditBook({ ...editBook, publisher: e.target.value })
              : setNewBook({ ...newBook, publisher: e.target.value })
            }
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => {
            handleClose();
            setEditBook(null);
          }}>
            Cancel
          </Button>
          <Button 
            onClick={editBook ? handleEditBook : handleAddBook} 
            color="primary"
            variant="contained"
          >
            {editBook ? 'Save' : 'Add'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
      >
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          Are you sure you want to delete this book?
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirmOpen(false)}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="secondary">Delete</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default BookManagement;