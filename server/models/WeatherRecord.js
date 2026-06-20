const mongoose = require('mongoose');

const dailyDataSchema = new mongoose.Schema(
  {
    date: { type: String, required: true }, 
    tempMin: { type: Number, required: true },
    tempMax: { type: Number, required: true },
    tempAvg: { type: Number, required: true },
    condition: { type: String, required: true },
    icon: { type: String },
    humidity: { type: Number },
    windSpeed: { type: Number },
  },
  { _id: false }
);

const weatherRecordSchema = new mongoose.Schema(
  {
   
    locationQuery: {
      type: String,
      required: [true, 'A location is required'],
      trim: true,
    },
   
    resolvedLocation: {
      name: { type: String, required: true },
      country: { type: String },
      state: { type: String },
      lat: { type: Number, required: true },
      lon: { type: Number, required: true },
    },
    startDate: {
      type: String, // stored as ISO date string (YYYY-MM-DD)
      required: [true, 'A start date is required'],
    },
    endDate: {
      type: String,
      required: [true, 'An end date is required'],
    },
    
    dailyData: {
      type: [dailyDataSchema],
      default: [],
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    createdBy: {
  
      type: String,
      trim: true,
      default: 'anonymous',
    },
  },
  { timestamps: true }
);

weatherRecordSchema.index({ 'resolvedLocation.name': 1, startDate: 1, endDate: 1 });

module.exports = mongoose.model('WeatherRecord', weatherRecordSchema);
