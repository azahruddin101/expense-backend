import mongoose from 'mongoose';

const contributionSchema = new mongoose.Schema({
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  user: {
    type: String,
    required: true,
    enum: ['Azhar', 'Zaid', 'Akash']
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  note: {
    type: String,
    trim: true,
    default: ''
  }
}, {
  timestamps: true
});

const Contribution = mongoose.model('Contribution', contributionSchema);

export default Contribution;
