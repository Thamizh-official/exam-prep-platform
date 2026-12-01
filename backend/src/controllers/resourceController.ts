import { Request, Response } from 'express';
import Resource from '../models/Resource';

// @desc    Get all resources
// @route   GET /api/resources
// @access  Public
export const getResources = async (req: Request, res: Response) => {
  try {
    const { subject, type } = req.query;
    
    const query: any = {};
    if (subject) query.subject = subject;
    if (type) query.type = type;

    const resources = await Resource.find(query).sort({ createdAt: -1 });
    res.json(resources);
  } catch (error: any) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get resource by ID
// @route   GET /api/resources/:id
// @access  Public
export const getResourceById = async (req: Request, res: Response) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }
    res.json(resource);
  } catch (error: any) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Create a resource
// @route   POST /api/resources
// @access  Private (Admin role simulated)
export const createResource = async (req: Request, res: Response) => {
  try {
    const { title, subject, topic, type, content, fileUrl, year } = req.body;

    if (!title || !subject || !topic || !type || !content) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const resource = await Resource.create({
      title,
      subject,
      topic,
      type,
      content,
      fileUrl,
      year
    });

    res.status(201).json(resource);
  } catch (error: any) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
