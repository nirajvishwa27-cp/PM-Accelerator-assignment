const { Parser: CsvParser } = require('json2csv');
const { create: createXml } = require('xmlbuilder2');
const PDFDocument = require('pdfkit');

function flattenRecord(record) {
  return {
    id: record._id?.toString(),
    locationQuery: record.locationQuery,
    resolvedName: record.resolvedLocation?.name,
    country: record.resolvedLocation?.country,
    state: record.resolvedLocation?.state || '',
    lat: record.resolvedLocation?.lat,
    lon: record.resolvedLocation?.lon,
    startDate: record.startDate,
    endDate: record.endDate,
    notes: record.notes || '',
    createdBy: record.createdBy,
    createdAt: record.createdAt?.toISOString?.() || record.createdAt,
    dailyDataSummary: (record.dailyData || [])
      .map((d) => `${d.date}: ${d.tempMin}-${d.tempMax}C (${d.condition})`)
      .join(' | '),
  };
}

function toJSON(records) {
  return JSON.stringify(records, null, 2);
}

function toCSV(records) {
  const rows = records.map(flattenRecord);
  const fields = [
    'id',
    'locationQuery',
    'resolvedName',
    'country',
    'state',
    'lat',
    'lon',
    'startDate',
    'endDate',
    'notes',
    'createdBy',
    'createdAt',
    'dailyDataSummary',
  ];
  const parser = new CsvParser({ fields });
  return parser.parse(rows);
}

function toXML(records) {
  const root = createXml({ version: '1.0' }).ele('weatherRecords');
  for (const record of records) {
    const recEl = root.ele('record');
    recEl.ele('id').txt(record._id?.toString() || '').up();
    recEl.ele('locationQuery').txt(record.locationQuery || '').up();
    const loc = recEl.ele('resolvedLocation');
    loc.ele('name').txt(record.resolvedLocation?.name || '').up();
    loc.ele('country').txt(record.resolvedLocation?.country || '').up();
    loc.ele('state').txt(record.resolvedLocation?.state || '').up();
    loc.ele('lat').txt(String(record.resolvedLocation?.lat ?? '')).up();
    loc.ele('lon').txt(String(record.resolvedLocation?.lon ?? '')).up();
    loc.up();
    recEl.ele('startDate').txt(record.startDate || '').up();
    recEl.ele('endDate').txt(record.endDate || '').up();
    const daily = recEl.ele('dailyData');
    for (const d of record.dailyData || []) {
      const dayEl = daily.ele('day');
      dayEl.ele('date').txt(d.date || '').up();
      dayEl.ele('tempMin').txt(String(d.tempMin ?? '')).up();
      dayEl.ele('tempMax').txt(String(d.tempMax ?? '')).up();
      dayEl.ele('tempAvg').txt(String(d.tempAvg ?? '')).up();
      dayEl.ele('condition').txt(d.condition || '').up();
      dayEl.up();
    }
    daily.up();
    recEl.ele('notes').txt(record.notes || '').up();
    recEl.ele('createdBy').txt(record.createdBy || '').up();
    recEl.up();
  }
  return root.end({ prettyPrint: true });
}

function toMarkdown(records) {
  const lines = ['# Weather Records Export', '', `_Exported: ${new Date().toISOString()}_`, ''];
  for (const record of records) {
    lines.push(`## ${record.resolvedLocation?.name || record.locationQuery}`);
    lines.push('');
    lines.push(`- **Query:** ${record.locationQuery}`);
    lines.push(
      `- **Coordinates:** ${record.resolvedLocation?.lat}, ${record.resolvedLocation?.lon}`
    );
    lines.push(`- **Date range:** ${record.startDate} → ${record.endDate}`);
    if (record.notes) lines.push(`- **Notes:** ${record.notes}`);
    lines.push('');
    if (record.dailyData?.length) {
      lines.push('| Date | Min (°C) | Max (°C) | Avg (°C) | Condition |');
      lines.push('|------|----------|----------|----------|-----------|');
      for (const d of record.dailyData) {
        lines.push(`| ${d.date} | ${d.tempMin} | ${d.tempMax} | ${d.tempAvg} | ${d.condition} |`);
      }
    }
    lines.push('');
    lines.push('---');
    lines.push('');
  }
  return lines.join('\n');
}

/** Streams a PDF document of the records directly to an Express response. */
function toPDFStream(records, res) {
  const doc = new PDFDocument({ margin: 50 });
  doc.pipe(res);

  doc.fontSize(20).text('Weather Records Export', { align: 'center' });
  doc.moveDown();
  doc.fontSize(10).fillColor('gray').text(`Exported: ${new Date().toLocaleString()}`, {
    align: 'center',
  });
  doc.moveDown(2);
  doc.fillColor('black');

  records.forEach((record, idx) => {
    if (idx > 0) doc.moveDown().moveTo(doc.x, doc.y).lineWidth(0.5).strokeColor('#ddd');
    doc.fontSize(14).fillColor('#1a1a1a').text(record.resolvedLocation?.name || record.locationQuery, {
      underline: true,
    });
    doc.fontSize(10).fillColor('#444');
    doc.text(`Query: ${record.locationQuery}`);
    doc.text(
      `Coordinates: ${record.resolvedLocation?.lat}, ${record.resolvedLocation?.lon}  |  Country: ${
        record.resolvedLocation?.country || 'N/A'
      }`
    );
    doc.text(`Date range: ${record.startDate} to ${record.endDate}`);
    if (record.notes) doc.text(`Notes: ${record.notes}`);
    doc.moveDown(0.5);

    if (record.dailyData?.length) {
      doc.fontSize(10).fillColor('#000');
      for (const d of record.dailyData) {
        doc.text(`  ${d.date}:  ${d.tempMin}°C - ${d.tempMax}°C  (avg ${d.tempAvg}°C)  ${d.condition}`);
      }
    }
    doc.moveDown();
  });

  doc.end();
}

module.exports = { toJSON, toCSV, toXML, toMarkdown, toPDFStream, flattenRecord };
