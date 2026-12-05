const mongoose = require('mongoose');

const clientSchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true, trim: true, maxlength: 120 },
    contactPerson: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    industry: { type: String, trim: true, maxlength: 60, default: '' },
    // Optional link back to the lead this client came from
    convertedFromLead: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead', default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Client', clientSchema);
