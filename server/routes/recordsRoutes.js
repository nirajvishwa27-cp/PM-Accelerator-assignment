const express = require('express');
const router = express.Router();
const {
  createRecord,
  listRecords,
  getRecord,
  updateRecord,
  deleteRecord,
} = require('../controllers/recordsController');
const { exportRecords } = require('../controllers/exportController');


router.get('/export/:format', exportRecords);

router.route('/').post(createRecord).get(listRecords);

router.route('/:id').get(getRecord).put(updateRecord).delete(deleteRecord);

module.exports = router;
