const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;


function validateDateRange(startDate, endDate) {
  const errors = [];

  if (!startDate || !DATE_RE.test(startDate)) {
    errors.push('startDate must be a valid date in YYYY-MM-DD format');
  }
  if (!endDate || !DATE_RE.test(endDate)) {
    errors.push('endDate must be a valid date in YYYY-MM-DD format');
  }

  if (errors.length) return { valid: false, errors };

  const start = new Date(`${startDate}T00:00:00Z`);
  const end = new Date(`${endDate}T00:00:00Z`);

  if (Number.isNaN(start.getTime())) errors.push('startDate is not a real calendar date');
  if (Number.isNaN(end.getTime())) errors.push('endDate is not a real calendar date');

  if (errors.length) return { valid: false, errors };

  if (start > end) {
    errors.push('startDate must be on or before endDate');
  }

  const diffDays = (end - start) / (1000 * 60 * 60 * 24);
  if (diffDays > 31) {
    errors.push('Date range cannot exceed 31 days');
  }

  return { valid: errors.length === 0, errors };
}


function validateLocationInput(locationQuery) {
  const errors = [];
  if (!locationQuery || typeof locationQuery !== 'string' || !locationQuery.trim()) {
    errors.push('location is required');
  } else if (locationQuery.trim().length < 2) {
    errors.push('location must be at least 2 characters');
  } else if (locationQuery.trim().length > 150) {
    errors.push('location must be under 150 characters');
  }
  return { valid: errors.length === 0, errors };
}

module.exports = { validateDateRange, validateLocationInput, DATE_RE };
