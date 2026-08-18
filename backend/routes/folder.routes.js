const express = require('express');
const router = express.Router();
const { getFolders, createFolder, updateFolder, deleteFolder } = require('../controllers/folder.controller');
const { protect } = require('../middleware/auth.middleware');
const { folderValidation } = require('../middleware/validation.middleware');

router.use(protect);

router.route('/')
  .get(getFolders)
  .post(folderValidation, createFolder);

router.route('/:id')
  .put(updateFolder)
  .delete(deleteFolder);

module.exports = router;
