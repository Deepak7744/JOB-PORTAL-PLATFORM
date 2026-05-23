const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a job title'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please provide a job description'],
    maxlength: [5000, 'Description cannot be more than 5000 characters']
  },
  company: {
    type: String,
    required: [true, 'Please provide company name'],
    trim: true
  },
  companyLogo: {
    type: String,
    default: null
  },
  location: {
    type: String,
    required: [true, 'Please provide job location'],
    trim: true
  },
  jobType: {
    type: String,
    enum: ['Full-time', 'Part-time', 'Contract', 'Internship'],
    required: [true, 'Please specify job type']
  },
  salary: {
    min: {
      type: Number,
      required: [true, 'Please provide minimum salary']
    },
    max: {
      type: Number,
      required: [true, 'Please provide maximum salary']
    }
  },
  currency: {
    type: String,
    default: 'USD',
    enum: ['USD', 'EUR', 'GBP', 'INR']
  },
  experience: {
    type: String,
    enum: [
      '0-1 year',
      '0-1 years',
      '0-2 years',
      '1-3 years',
      '2-4 years',
      '3-5 years',
      '5-8 years',
      '5-10 years',
      '10+ years'
    ],
    required: true
  },
  skills: [String],
  category: {
    type: String,
    required: true,
    enum: [
      'Technology',
      'Finance',
      'Healthcare',
      'Marketing',
      'Sales',
      'Design',
      'Human Resources',
      'Operations',
      'Customer Service',
      'Other'
    ]
  },
  postedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  applicants: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application'
    }
  ],
  applicantsCount: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  deadline: {
    type: Date,
    required: [true, 'Please provide application deadline']
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Index for search functionality
jobSchema.index({ title: 'text', description: 'text', company: 'text', skills: 'text' });
jobSchema.index({ location: 1, isActive: 1 });
jobSchema.index({ category: 1, jobType: 1 });

module.exports = mongoose.model('Job', jobSchema);
