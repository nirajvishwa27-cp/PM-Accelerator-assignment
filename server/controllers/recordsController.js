const mongoose = require('mongoose');
const WeatherRecord = require('../models/WeatherRecord');
const { resolveLocation, buildDailyDataForRange, WeatherApiError } = require('../utils/weatherService');
const { validateDateRange, validateLocationInput } = require('../utils/validators');

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}


async function createRecord(req, res, next) {
  try {
    const { locationQuery, startDate, endDate, notes, createdBy } = req.body;

    const locCheck = validateLocationInput(locationQuery);
    const dateCheck = validateDateRange(startDate, endDate);
    const errors = [...locCheck.errors, ...dateCheck.errors];
    if (errors.length) {
      return res.status(400).json({ success: false, errors });
    }

    // Validate the location really exists (with fuzzy matching handled inside)
    const resolved = await resolveLocation(locationQuery);

    const dailyData = await buildDailyDataForRange(
      resolved.lat,
      resolved.lon,
      startDate,
      endDate
    );

    const record = await WeatherRecord.create({
      locationQuery: locationQuery.trim(),
      resolvedLocation: resolved,
      startDate,
      endDate,
      dailyData,
      notes: notes?.trim() || '',
      createdBy: createdBy?.trim() || 'anonymous',
    });

    res.status(201).json({ success: true, data: record });
  } catch (err) {
    next(err);
  }
}


async function listRecords(req, res, next) {
  try {
    const { location, page = 1, limit = 20, sort = '-createdAt' } = req.query;

    const filter = {};
    if (location) {
      filter.$or = [
        { locationQuery: { $regex: location, $options: 'i' } },
        { 'resolvedLocation.name': { $regex: location, $options: 'i' } },
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

    const [records, total] = await Promise.all([
      WeatherRecord.find(filter)
        .sort(sort)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      WeatherRecord.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: records,
      pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) },
    });
  } catch (err) {
    next(err);
  }
}


async function getRecord(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, errors: ['Invalid record id'] });
    }
    const record = await WeatherRecord.findById(id);
    if (!record) {
      return res.status(404).json({ success: false, errors: ['Record not found'] });
    }
    res.json({ success: true, data: record });
  } catch (err) {
    next(err);
  }
}


async function updateRecord(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, errors: ['Invalid record id'] });
    }

    const record = await WeatherRecord.findById(id);
    if (!record) {
      return res.status(404).json({ success: false, errors: ['Record not found'] });
    }

    const { locationQuery, startDate, endDate, notes, createdBy } = req.body;

    const nextStart = startDate ?? record.startDate;
    const nextEnd = endDate ?? record.endDate;
    const dateCheck = validateDateRange(nextStart, nextEnd);
    if (!dateCheck.valid) {
      return res.status(400).json({ success: false, errors: dateCheck.errors });
    }

    let resolved = record.resolvedLocation;
    let needsRefetch = startDate !== undefined || endDate !== undefined;

    if (locationQuery !== undefined && locationQuery.trim() !== record.locationQuery) {
      const locCheck = validateLocationInput(locationQuery);
      if (!locCheck.valid) {
        return res.status(400).json({ success: false, errors: locCheck.errors });
      }
      resolved = await resolveLocation(locationQuery);
      record.locationQuery = locationQuery.trim();
      record.resolvedLocation = resolved;
      needsRefetch = true;
    }

    if (needsRefetch) {
      record.dailyData = await buildDailyDataForRange(
        resolved.lat,
        resolved.lon,
        nextStart,
        nextEnd
      );
    }

    record.startDate = nextStart;
    record.endDate = nextEnd;
    if (notes !== undefined) record.notes = notes.trim();
    if (createdBy !== undefined) record.createdBy = createdBy.trim();

    await record.save();
    res.json({ success: true, data: record });
  } catch (err) {
    next(err);
  }
}

/** DELETE /api/records/:id — DELETE */
async function deleteRecord(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, errors: ['Invalid record id'] });
    }
    const record = await WeatherRecord.findByIdAndDelete(id);
    if (!record) {
      return res.status(404).json({ success: false, errors: ['Record not found'] });
    }
    res.json({ success: true, data: { deletedId: id } });
  } catch (err) {
    next(err);
  }
}

module.exports = { createRecord, listRecords, getRecord, updateRecord, deleteRecord };
