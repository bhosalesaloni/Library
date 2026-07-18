const mongoose = require("mongoose");

const BookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Book title is required"],
      trim: true,
      maxlength: 150,
    },

    author: {
      type: String,
      required: [true, "Author name is required"],
      trim: true,
    },

    genre: {
      type: String,
      trim: true,
    },

    totalCopies: {
      type: Number,
      required: [true, "Total copies are required"],
      min: 1,
    },

    availableCopies: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Book", BookSchema);