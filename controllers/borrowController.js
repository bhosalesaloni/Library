const BorrowRecord = require("../models/BorrowRecord");
const User = require("../models/User");
const Book = require("../models/Book");

const BORROW_LIMIT = 3;

// Borrow Book
const borrowBook = async (req, res) => {
  try {
    const { userId, bookId } = req.body;

    if (!userId || !bookId) {
      return res.status(400).json({
        success: false,
        message: "User ID and Book ID are required",
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found",
      });
    }

    if (book.availableCopies <= 0) {
      return res.status(400).json({
        success: false,
        message: "Book is not available",
      });
    }

    const borrowedCount = await BorrowRecord.countDocuments({
      user: userId,
      status: "borrowed",
    });

    if (borrowedCount >= BORROW_LIMIT) {
      return res.status(400).json({
        success: false,
        message: "Borrow limit reached (3 books only)",
      });
    }

    const alreadyBorrowed = await BorrowRecord.findOne({
      user: userId,
      book: bookId,
      status: "borrowed",
    });

    if (alreadyBorrowed) {
      return res.status(400).json({
        success: false,
        message: "User already borrowed this book",
      });
    }

    book.availableCopies -= 1;
    await book.save();

    const record = await BorrowRecord.create({
      user: userId,
      book: bookId,
    });

    res.status(201).json({
      success: true,
      message: "Book Borrowed Successfully",
      data: record,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Return Book
const returnBook = async (req, res) => {
  try {
    const { userId, bookId } = req.body;

    const record = await BorrowRecord.findOne({
      user: userId,
      book: bookId,
      status: "borrowed",
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Borrow record not found",
      });
    }

    record.status = "returned";
    record.returnedAt = new Date();
    await record.save();

    const book = await Book.findById(bookId);
    book.availableCopies += 1;
    await book.save();

    res.status(200).json({
      success: true,
      message: "Book Returned Successfully",
      data: record,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// User Borrow History
const getUserBorrowHistory = async (req, res) => {
  try {
    const { userId } = req.query;

    const records = await BorrowRecord.find({
      user: userId,
    })
      .populate("book")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: records.length,
      data: records,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// All Borrow Records
const getAllBorrowRecords = async (req, res) => {
  try {
    const records = await BorrowRecord.find()
      .populate("user", "username email")
      .populate("book", "title author")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: records.length,
      data: records,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  borrowBook,
  returnBook,
  getUserBorrowHistory,
  getAllBorrowRecords,
};