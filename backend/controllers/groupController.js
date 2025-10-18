const Group = require('../models/Group');

exports.createGroup = async (req, res) => {
  try {
    const { name, description } = req.body;
    const group = await Group.create({
      name,
      description,
      owner_id: req.user.id  // Cambiado de user_id a owner_id
    });
    res.status(201).json({
      message: 'Grupo creado exitosamente',
      group
    });
  } catch (error) {
    console.error('Error creating group:', error);
    res.status(500).json({ error: error.message });
  }
};

exports.getUserGroups = async (req, res) => {
  try {
    const groups = await Group.findByUser(req.user.id);
    res.json(groups);
  } catch (error) {
    console.error('Error getting user groups:', error);
    res.status(500).json({ error: error.message });
  }
};

exports.updateGroup = async (req, res) => {
  try {
    const { name, description } = req.body;
    const group = await Group.update(req.params.id, { name, description });
    res.json({
      message: 'Grupo actualizado exitosamente',
      group
    });
  } catch (error) {
    console.error('Error updating group:', error);
    res.status(500).json({ error: error.message });
  }
};

exports.deleteGroup = async (req, res) => {
  try {
    await Group.delete(req.params.id);
    res.json({ message: 'Grupo eliminado exitosamente' });
  } catch (error) {
    console.error('Error deleting group:', error);
    res.status(500).json({ error: error.message });
  }
};