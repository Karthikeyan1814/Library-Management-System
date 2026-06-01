const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String, required: true },
  publisher: { type: String, required: true },
  condition: { type: String, enum: ['good', 'damaged', 'outdated'], default: 'good' },
  isAvailable: { type: Boolean, default: true },
  addedDate: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Book', bookSchema);