const WeatherRecord = require('../models/WeatherRecord');
const { toJSON, toCSV, toXML, toMarkdown, toPDFStream } = require('../utils/exportData');

const SUPPORTED_FORMATS = ['json', 'xml', 'csv', 'pdf', 'markdown', 'md'];


async function exportRecords(req, res, next) {
  try {
    const format = (req.params.format || '').toLowerCase();
    if (!SUPPORTED_FORMATS.includes(format)) {
      return res.status(400).json({
        success: false,
        errors: [`Unsupported format "${format}". Use one of: ${SUPPORTED_FORMATS.join(', ')}`],
      });
    }

    const { id, location } = req.query;
    let records;
    if (id) {
      const record = await WeatherRecord.findById(id);
      if (!record) return res.status(404).json({ success: false, errors: ['Record not found'] });
      records = [record];
    } else {
      const filter = location
        ? {
            $or: [
              { locationQuery: { $regex: location, $options: 'i' } },
              { 'resolvedLocation.name': { $regex: location, $options: 'i' } },
            ],
          }
        : {};
      records = await WeatherRecord.find(filter).sort('-createdAt');
    }

    if (records.length === 0) {
      return res.status(404).json({ success: false, errors: ['No records found to export'] });
    }

    const plain = records.map((r) => (r.toObject ? r.toObject() : r));
    const timestamp = new Date().toISOString().split('T')[0];

    switch (format) {
      case 'json':
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Content-Disposition', `attachment; filename="weather-export-${timestamp}.json"`);
        return res.send(toJSON(plain));

      case 'xml':
        res.setHeader('Content-Type', 'application/xml');
        res.setHeader('Content-Disposition', `attachment; filename="weather-export-${timestamp}.xml"`);
        return res.send(toXML(plain));

      case 'csv':
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="weather-export-${timestamp}.csv"`);
        return res.send(toCSV(plain));

      case 'markdown':
      case 'md':
        res.setHeader('Content-Type', 'text/markdown');
        res.setHeader('Content-Disposition', `attachment; filename="weather-export-${timestamp}.md"`);
        return res.send(toMarkdown(plain));

      case 'pdf':
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="weather-export-${timestamp}.pdf"`);
        return toPDFStream(plain, res);

      default:
        return res.status(400).json({ success: false, errors: ['Unsupported format'] });
    }
  } catch (err) {
    next(err);
  }
}

module.exports = { exportRecords };
