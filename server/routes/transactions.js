const express = require('express');
const router = express.Router();
const Transaction = require('../models/Transaction');
const Book = require('../models/Book');

// Get all transactions
router.get('/', async (req, res) => {
  try {
    const transactions = await Transaction.find()
      .populate('bookId')
      .populate('memberId');
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create a new transaction (borrow book)
router.post('/borrow', async (req, res) => {
  try {
    const book = await Book.findById(req.body.bookId);
    if (!book.isAvailable) {
      return res.status(400).json({ message: 'Book is not available' });
    }

    const transaction = new Transaction({
      bookId: req.body.bookId,
      memberId: req.body.memberId,
      type: 'borrow'
    });

    book.isAvailable = false;
    await book.save();
    
    const newTransaction = await transaction.save();
    res.status(201).json(newTransaction);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Return a book
router.post('/return/:id', async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    const book = await Book.findById(transaction.bookId);
    book.isAvailable = true;
    await book.save();

    transaction.returnDate = new Date();
    transaction.status = 'completed';
    const updatedTransaction = await transaction.save();
    
    res.json(updatedTransaction);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Get member's transaction history
router.get('/member/:memberId', async (req, res) => {
  try {
    const transactions = await Transaction.find({ memberId: req.params.memberId })
      .populate('bookId')
      .populate('memberId');
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;