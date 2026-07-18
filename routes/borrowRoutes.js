const express = require("express");

const {
  borrowBook,
  returnBook,
  getUserBorrowHistory,
  getAllBorrowRecords,
} = require("../controllers/borrowController");

const router = express.Router();

router.post("/borrow", borrowBook);

router.post("/return", returnBook);

router.get("/user", getUserBorrowHistory);

router.get("/all", getAllBorrowRecords);

module.exports = router;