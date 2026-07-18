const express = require("express");

const {
  addBook,
  getAllBooks,
  getSingleBook,
  updateBook,
  deleteBook,
} = require("../controllers/bookController");

const router = express.Router();

router.post("/add", addBook);

router.get("/", getAllBooks);

router.get("/:id", getSingleBook);

router.put("/update/:id", updateBook);

router.delete("/delete/:id", deleteBook);

module.exports = router;