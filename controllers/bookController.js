const Book = require("../models/Book");

// Add Book
const addBook = async (req, res) => {
  try {
    const { title, author, genre, totalCopies } = req.body;

    if (!title || !author || !totalCopies) {
      return res.status(400).json({
        success: false,
        message: "Title, Author and Total Copies are required",
      });
    }

    const existingBook = await Book.findOne({ title, author });

    if (existingBook) {
      return res.status(400).json({
        success: false,
        message: "Book already exists",
      });
    }

    const book = await Book.create({
      title,
      author,
      genre,
      totalCopies,
      availableCopies: totalCopies,
    });

    res.status(201).json({
      success: true,
      message: "Book Added Successfully",
      data: book,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get All Books
const getAllBooks = async (req, res) => {
  try {
    const { search, genre } = req.query;

    let filter = {};

    if (search) {
      filter.title = { $regex: search, $options: "i" };
    }

    if (genre) {
      filter.genre = genre;
    }

    const books = await Book.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: books.length,
      data: books,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Single Book
const getSingleBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found",
      });
    }

    res.status(200).json({
      success: true,
      data: book,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Book
const updateBook = async (req, res) => {
  try {
    const id = req.params.id;

    const book = await Book.findById(id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found",
      });
    }

    let updatedFields = {};

    if (req.body.title) updatedFields.title = req.body.title;
    if (req.body.author) updatedFields.author = req.body.author;
    if (req.body.genre) updatedFields.genre = req.body.genre;

    if (req.body.totalCopies !== undefined) {
      const borrowed = book.totalCopies - book.availableCopies;

      if (req.body.totalCopies < borrowed) {
        return res.status(400).json({
          success: false,
          message: "Total copies cannot be less than borrowed copies",
        });
      }

      updatedFields.totalCopies = req.body.totalCopies;
      updatedFields.availableCopies =
        req.body.totalCopies - borrowed;
    }

    const updatedBook = await Book.findByIdAndUpdate(
      id,
      { $set: updatedFields },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: "Book Updated Successfully",
      data: updatedBook,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Book
const deleteBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found",
      });
    }

    if (book.availableCopies !== book.totalCopies) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete. Some copies are currently borrowed.",
      });
    }

    await Book.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Book Deleted Successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  addBook,
  getAllBooks,
  getSingleBook,
  updateBook,
  deleteBook,
};