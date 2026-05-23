const Application = require('../models/Application');
const Job = require('../models/Job');
const User = require('../models/User');
const { createNotification } = require('./notificationController');
const { sendEmail, emailTemplates } = require('../utils/emailService');
const { validationResult } = require('express-validator');
const mongoose = require('mongoose');
const { getConnectionStatus } = require('../config/database');

const requireDatabase = (res) => {
  if (getConnectionStatus()) {
    return true;
  }

  res.status(503).json({
    success: false,
    message: 'Database is not connected. Start MongoDB to use applications.'
  });
  return false;
};

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// Apply for a job
exports.applyJob = async (req, res) => {
  try {
    if (!requireDatabase(res)) return;

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { jobId, resume, coverLetter } = req.body;

    if (!isValidObjectId(jobId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid job ID'
      });
    }

    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check if user already applied
    const existingApplication = await Application.findOne({
      jobId,
      userId: req.userId
    });

    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied for this job'
      });
    }

    // Create application
    const application = new Application({
      jobId,
      userId: req.userId,
      resume,
      coverLetter
    });

    await application.save();

    // Update job applicants count
    await Job.findByIdAndUpdate(jobId, {
      $push: { applicants: application._id },
      $inc: { applicantsCount: 1 }
    });

    // Add to user's applied jobs
    await User.findByIdAndUpdate(req.userId, {
      $push: { appliedJobs: jobId }
    });

    // Create notification for job poster
    await createNotification({
      recipient: job.postedBy,
      sender: req.userId,
      type: 'application_received',
      title: 'New Job Application',
      message: `${user.name} applied for ${job.title}`,
      relatedJob: jobId,
      relatedApplication: application._id,
      priority: 'high'
    });

    // Send email notification to recruiter
    const recruiter = await User.findById(job.postedBy);
    if (recruiter && recruiter.email) {
      await sendEmail({
        email: recruiter.email,
        ...emailTemplates.applicationReceived(user, job)
      });
    }

    await application.populate('jobId').populate('userId', 'name email');

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      application
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Apply for a job with file upload
exports.applyJobWithResume = async (req, res) => {
  try {
    if (!requireDatabase(res)) return;

    const { jobId, coverLetter, fullName, email, phone } = req.body;

    if (!jobId || !isValidObjectId(jobId)) {
      return res.status(400).json({
        success: false,
        message: 'Valid Job ID is required'
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Resume file is required'
      });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check if user already applied
    const existingApplication = await Application.findOne({
      jobId,
      userId: req.userId
    });

    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied for this job'
      });
    }

    // Build resume path
    const resumePath = `/uploads/${req.file.filename}`;

    // Create application
    const application = new Application({
      jobId,
      userId: req.userId,
      resume: resumePath,
      resumeFileName: req.file.originalname,
      fullName: fullName || user.name,
      email: email || user.email,
      phone: phone || user.phone || '',
      coverLetter: coverLetter || ''
    });

    await application.save();

    // Update job applicants count
    await Job.findByIdAndUpdate(jobId, {
      $push: { applicants: application._id },
      $inc: { applicantsCount: 1 }
    });

    // Add to user's applied jobs
    await User.findByIdAndUpdate(req.userId, {
      $push: { appliedJobs: jobId }
    });

    // Create notification for job poster
    await createNotification({
      recipient: job.postedBy,
      sender: req.userId,
      type: 'application_received',
      title: 'New Job Application',
      message: `${fullName || user.name} applied for ${job.title}`,
      relatedJob: jobId,
      relatedApplication: application._id,
      priority: 'high'
    });

    // Send email notification to recruiter
    const recruiter = await User.findById(job.postedBy);
    if (recruiter && recruiter.email) {
      await sendEmail({
        email: recruiter.email,
        ...emailTemplates.applicationReceived(user, job)
      });
    }

    await application.populate('jobId');
    await application.populate('userId', 'name email');

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      application
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get user's applications
exports.getMyApplications = async (req, res) => {
  try {
    if (!requireDatabase(res)) return;

    const applications = await Application.find({ userId: req.userId })
      .populate('jobId')
      .populate('userId', 'name email')
      .sort({ applicationDate: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      applications
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get job applications (for recruiter)
exports.getJobApplications = async (req, res) => {
  try {
    if (!requireDatabase(res)) return;

    if (!isValidObjectId(req.params.jobId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid job ID'
      });
    }

    const job = await Job.findById(req.params.jobId);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check if user is the job poster
    if (job.postedBy.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this job\'s applications'
      });
    }

    const applications = await Application.find({ jobId: req.params.jobId })
      .populate('userId', 'name email phone skills experience')
      .sort({ applicationDate: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      applications
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update application status
exports.updateApplicationStatus = async (req, res) => {
  try {
    if (!requireDatabase(res)) return;

    const { status } = req.body;
    const allowedStatuses = ['pending', 'reviewed', 'shortlisted', 'rejected', 'accepted'];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid application status'
      });
    }

    if (!isValidObjectId(req.params.applicationId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid application ID'
      });
    }

    const application = await Application.findById(req.params.applicationId);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    // Check if user is the job poster
    const job = await Job.findById(application.jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Related job not found'
      });
    }

    if (job.postedBy.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this application'
      });
    }

    application.status = status;
    application.updatedAt = Date.now();
    await application.save();

    // Create notification for applicant
    await createNotification({
      recipient: application.userId,
      sender: req.userId,
      type: status === 'accepted' ? 'application_accepted' :
            status === 'rejected' ? 'application_rejected' : 'application_status_updated',
      title: 'Application Status Updated',
      message: `Your application for ${job.title} has been ${status}`,
      relatedJob: job._id,
      relatedApplication: application._id,
      priority: status === 'accepted' || status === 'rejected' ? 'high' : 'medium'
    });

    // Send email to applicant
    const applicant = await User.findById(application.userId);
    if (applicant && applicant.email) {
      await sendEmail({
        email: applicant.email,
        ...emailTemplates.applicationStatusUpdate(applicant, job, status)
      });
    }

    res.status(200).json({
      success: true,
      message: 'Application status updated successfully',
      application
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Save/Bookmark a job
exports.saveJob = async (req, res) => {
  try {
    if (!requireDatabase(res)) return;

    const { jobId } = req.body;

    if (!isValidObjectId(jobId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid job ID'
      });
    }

    // Check if job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if already saved
    if (user.savedJobs.some((savedJobId) => savedJobId.toString() === jobId)) {
      return res.status(400).json({
        success: false,
        message: 'Job already saved'
      });
    }

    user.savedJobs.push(jobId);
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Job saved successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get saved jobs
exports.getSavedJobs = async (req, res) => {
  try {
    if (!requireDatabase(res)) return;

    const user = await User.findById(req.userId).populate('savedJobs');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      count: user.savedJobs.length,
      savedJobs: user.savedJobs
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Unsave job
exports.unsaveJob = async (req, res) => {
  try {
    if (!requireDatabase(res)) return;

    const { jobId } = req.body;

    if (!isValidObjectId(jobId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid job ID'
      });
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      { $pull: { savedJobs: jobId } },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Job removed from saved',
      user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
