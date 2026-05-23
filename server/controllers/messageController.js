const Message = require('../models/Message');
const User = require('../models/User');
const { createNotification } = require('./notificationController');
const { validationResult } = require('express-validator');
const mongoose = require('mongoose');
const { getConnectionStatus } = require('../config/database');

const requireDatabase = (res) => {
  if (getConnectionStatus()) {
    return true;
  }

  res.status(503).json({
    success: false,
    message: 'Database is not connected. Start MongoDB to use messages.'
  });
  return false;
};

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// Send message
exports.sendMessage = async (req, res) => {
  try {
    if (!requireDatabase(res)) return;

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { recipientId, content, relatedJob, relatedApplication, messageType, fileUrl, fileName } = req.body;

    if (!isValidObjectId(recipientId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid recipient ID'
      });
    }

    // Check if recipient exists
    const recipient = await User.findById(recipientId);
    if (!recipient) {
      return res.status(404).json({
        success: false,
        message: 'Recipient not found'
      });
    }

    // Create message
    const message = new Message({
      sender: req.userId,
      recipient: recipientId,
      content,
      relatedJob,
      relatedApplication,
      messageType: messageType || 'text',
      fileUrl,
      fileName
    });

    await message.save();
    await message.populate('sender', 'name email');
    await message.populate('recipient', 'name email');
    await message.populate('relatedJob', 'title company');

    // Create notification for recipient
    await createNotification({
      recipient: recipientId,
      sender: req.userId,
      type: 'message_received',
      title: 'New Message',
      message: `You have a new message from ${message.sender.name}`,
      relatedMessage: message._id,
      priority: 'medium'
    });

    res.status(201).json({
      success: true,
      message: message
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get conversation messages
exports.getConversation = async (req, res) => {
  try {
    if (!requireDatabase(res)) return;

    const { userId } = req.params;
    if (!isValidObjectId(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID'
      });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    // Get messages between current user and specified user
    const messages = await Message.find({
      $or: [
        { sender: req.userId, recipient: userId },
        { sender: userId, recipient: req.userId }
      ]
    })
    .populate('sender', 'name email')
    .populate('recipient', 'name email')
    .populate('relatedJob', 'title company')
    .sort({ createdAt: 1 })
    .skip(skip)
    .limit(limit);

    // Mark messages as read
    await Message.updateMany(
      { sender: userId, recipient: req.userId, isRead: false },
      { isRead: true, readAt: new Date() }
    );

    const total = await Message.countDocuments({
      $or: [
        { sender: req.userId, recipient: userId },
        { sender: userId, recipient: req.userId }
      ]
    });

    res.status(200).json({
      success: true,
      messages,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get user's conversations
exports.getConversations = async (req, res) => {
  try {
    if (!requireDatabase(res)) return;

    // Get all users who have messaged with current user
    const currentUserId = new mongoose.Types.ObjectId(req.userId);

    const conversations = await Message.aggregate([
      {
        $match: {
          $or: [
            { sender: currentUserId },
            { recipient: currentUserId }
          ]
        }
      },
      {
        $sort: { createdAt: -1 }
      },
      {
        $group: {
          _id: {
            $cond: {
              if: { $eq: ['$sender', currentUserId] },
              then: '$recipient',
              else: '$sender'
            }
          },
          lastMessage: { $first: '$$ROOT' },
          unreadCount: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ['$recipient', currentUserId] },
                    { $eq: ['$isRead', false] }
                  ]
                },
                1,
                0
              ]
            }
          }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      {
        $unwind: '$user'
      },
      {
        $project: {
          user: {
            _id: 1,
            name: 1,
            email: 1
          },
          lastMessage: {
            content: 1,
            createdAt: 1,
            isRead: 1
          },
          unreadCount: 1
        }
      }
    ]);

    res.status(200).json({
      success: true,
      conversations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Mark messages as read
exports.markMessagesAsRead = async (req, res) => {
  try {
    if (!requireDatabase(res)) return;

    const { userId } = req.params;
    if (!isValidObjectId(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID'
      });
    }

    await Message.updateMany(
      { sender: userId, recipient: req.userId, isRead: false },
      { isRead: true, readAt: new Date() }
    );

    res.status(200).json({
      success: true,
      message: 'Messages marked as read'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
