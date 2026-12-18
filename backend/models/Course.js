const mongoose = require('mongoose');

const CATEGORIES = ['Web Development', 'Data Science', 'Mobile Development', 'Design', 'Business', 'Other'];

const lessonSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Lesson title is required'], trim: true },
    content: { type: String, default: '' },
    videoUrl: { type: String, default: '' },
    duration: { type: Number, default: 0, min: 0 }, // minutes
  },
  { timestamps: true }
);

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Course title is required'], trim: true, minlength: [3, 'Title must be at least 3 characters'] },
    description: { type: String, required: [true, 'Description is required'], minlength: [10, 'Description must be at least 10 characters'] },
    instructor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    category: { type: String, enum: { values: CATEGORIES, message: 'Invalid category' }, default: 'Other' },
    price: { type: Number, required: [true, 'Price is required'], min: [0, 'Price cannot be negative'] },
    level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
    imageUrl: { type: String, default: '' },
    lessons: [lessonSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Course', courseSchema);
module.exports.CATEGORIES = CATEGORIES;
