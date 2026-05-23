const Job = require('../models/Job');
const User = require('../models/User');
const { createNotification } = require('./notificationController');
const { validationResult } = require('express-validator');
const { getConnectionStatus } = require('../config/database');

const requireDatabase = (res) => {
  if (getConnectionStatus()) {
    return true;
  }

  res.status(503).json({
    success: false,
    message: 'Database is not connected. Start MongoDB to create or manage jobs.'
  });
  return false;
};

const applyJobFilters = (jobs, filters) => {
  let filtered = [...jobs];
  const { search, location, jobType, category, experience, sort } = filters;

  if (search) {
    const searchLower = search.toLowerCase();
    filtered = filtered.filter(job =>
      job.title.toLowerCase().includes(searchLower) ||
      job.description.toLowerCase().includes(searchLower) ||
      job.company.toLowerCase().includes(searchLower) ||
      job.skills.some(skill => skill.toLowerCase().includes(searchLower))
    );
  }

  if (location) {
    const locationLower = location.toLowerCase();
    filtered = filtered.filter(job =>
      job.location.toLowerCase().includes(locationLower)
    );
  }

  if (jobType) {
    filtered = filtered.filter(job => job.jobType === jobType);
  }

  if (category) {
    filtered = filtered.filter(job => job.category === category);
  }

  if (experience) {
    filtered = filtered.filter(job => job.experience === experience);
  }

  if (sort === 'newest') {
    filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  } else if (sort === 'salary') {
    filtered.sort((a, b) => (b.salary?.max || 0) - (a.salary?.max || 0));
  } else {
    filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  return filtered;
};

const paginateJobs = (jobs, page = 1, limit = 10) => {
  const start = (page - 1) * limit;
  return jobs.slice(start, start + limit);
};

// Create new job
exports.createJob = async (req, res) => {
  try {
    if (!requireDatabase(res)) return;

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { title, description, company, location, jobType, salary, currency, experience, skills, category, deadline } = req.body;

    const job = new Job({
      title,
      description,
      company,
      location,
      jobType,
      salary,
      currency,
      experience,
      skills,
      category,
      deadline,
      postedBy: req.userId
    });

    await job.save();
    await job.populate('postedBy', 'name email');

    // Create notification for job poster (confirmation)
    await createNotification({
      recipient: req.userId,
      type: 'job_posted',
      title: 'Job Posted Successfully',
      message: `Your job "${job.title}" has been posted successfully`,
      relatedJob: job._id,
      priority: 'medium'
    });

    res.status(201).json({
      success: true,
      job
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get all jobs with search and filter
exports.getAllJobs = async (req, res) => {
  try {
    const { search, location, jobType, category, experience, sort } = req.query;
    let query = { isActive: true };

    if (search) {
      query.$text = { $search: search };
    }

    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    if (jobType) {
      query.jobType = jobType;
    }

    if (category) {
      query.category = category;
    }

    if (experience) {
      query.experience = experience;
    }

    const totalActiveJobs = await Job.countDocuments({ isActive: true });
    if (totalActiveJobs === 0) {
      const dummyJobs = require('../data/dummyJobs');
      const filteredJobs = applyJobFilters(dummyJobs, {
        search,
        location,
        jobType,
        category,
        experience,
        sort
      });

      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const paginatedJobs = paginateJobs(filteredJobs, page, limit);

      return res.status(200).json({
        success: true,
        total: filteredJobs.length,
        pages: Math.ceil(filteredJobs.length / limit),
        currentPage: page,
        jobs: paginatedJobs,
        usingDummyData: true
      });
    }

    let jobs = Job.find(query).populate('postedBy', 'name email company');

    // Sorting
    if (sort === 'newest') {
      jobs = jobs.sort({ createdAt: -1 });
    } else if (sort === 'salary') {
      jobs = jobs.sort({ 'salary.max': -1 });
    } else {
      jobs = jobs.sort({ createdAt: -1 });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const total = await Job.countDocuments(query);
    const jobList = await jobs.skip(skip).limit(limit);

    res.status(200).json({
      success: true,
      total,
      pages: Math.ceil(total / limit),
      currentPage: page,
      jobs: jobList
    });
  } catch (error) {
    console.log('Database not available, using dummy data:', error.message);

    const dummyJobs = require('../data/dummyJobs');
    let filteredJobs = [...dummyJobs];

    const { search, location, jobType, category, experience, sort } = req.query;

    if (search) {
      const searchLower = search.toLowerCase();
      filteredJobs = filteredJobs.filter(job =>
        job.title.toLowerCase().includes(searchLower) ||
        job.description.toLowerCase().includes(searchLower) ||
        job.company.toLowerCase().includes(searchLower) ||
        job.skills.some(skill => skill.toLowerCase().includes(searchLower))
      );
    }

    if (location) {
      const locationLower = location.toLowerCase();
      filteredJobs = filteredJobs.filter(job =>
        job.location.toLowerCase().includes(locationLower)
      );
    }

    if (jobType) {
      filteredJobs = filteredJobs.filter(job => job.jobType === jobType);
    }

    if (category) {
      filteredJobs = filteredJobs.filter(job => job.category === category);
    }

    if (experience) {
      filteredJobs = filteredJobs.filter(job => job.experience === experience);
    }

    // Sorting
    if (sort === 'newest') {
      filteredJobs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sort === 'salary') {
      filteredJobs.sort((a, b) => b.salary.max - a.salary.max);
    } else {
      filteredJobs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    // Pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const paginatedJobs = filteredJobs.slice(skip, skip + limit);

    res.status(200).json({
      success: true,
      total: filteredJobs.length,
      pages: Math.ceil(filteredJobs.length / limit),
      currentPage: page,
      jobs: paginatedJobs,
      usingDummyData: true
    });
  }
};

// Get single job
exports.getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('postedBy', 'name email company')
      .populate('applicants');

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    res.status(200).json({
      success: true,
      job
    });
  } catch (error) {
    console.log('Database not available for single job, using dummy data:', error.message);

    const dummyJobs = require('../data/dummyJobs');
    const job = dummyJobs.find(j => j._id === req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    res.status(200).json({
      success: true,
      job,
      usingDummyData: true
    });
  }
};

// Update job
exports.updateJob = async (req, res) => {
  try {
    if (!requireDatabase(res)) return;

    let job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    if (job.postedBy.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this job'
      });
    }

    job = await Job.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      job
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Delete job
exports.deleteJob = async (req, res) => {
  try {
    if (!requireDatabase(res)) return;

    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    if (job.postedBy.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this job'
      });
    }

    await Job.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Job deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get user's posted jobs
exports.getMyJobs = async (req, res) => {
  try {
    if (!requireDatabase(res)) return;

    const jobs = await Job.find({ postedBy: req.userId }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: jobs.length,
      jobs
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
