const express = require('express');
const router = express.Router();
const prisma = require('../config/db');

const formatProject = (p) => ({
  ...p,
  _id: p.id
});

// Get all projects
router.get('/', async (req, res) => {
  try {
    const projects = await prisma.project.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(projects.map(formatProject));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create a project
router.post('/', async (req, res) => {
  try {
    const { name, industry, category, techStack, url, featured, description, progress, metric, bgGradient, video } = req.body;

    const newProject = await prisma.project.create({
      data: {
        name,
        industry,
        category,
        techStack: techStack || [],
        url,
        featured: featured === 'true' || featured === true,
        description: description || '',
        progress: progress !== undefined ? Number(progress) : 100,
        metric,
        bgGradient,
        video
      }
    });
    res.status(201).json(formatProject(newProject));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete a project
router.delete('/:id', async (req, res) => {
  try {
    await prisma.project.delete({
      where: { id: req.params.id }
    });
    res.json({ message: 'Project deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update a project
router.put('/:id', async (req, res) => {
  try {
    const { name, industry, category, techStack, url, featured, description, progress, metric, bgGradient, video } = req.body;

    const updatedProject = await prisma.project.update({
      where: { id: req.params.id },
      data: {
        name,
        industry,
        category,
        techStack: techStack || [],
        url,
        featured: featured === 'true' || featured === true,
        description: description || '',
        progress: progress !== undefined ? Number(progress) : 100,
        metric,
        bgGradient,
        video
      }
    });
    res.json(formatProject(updatedProject));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
