const { Schema, model } = require('mongoose');

const SweetSchema = new Schema({
  name: {
    type: String,
    required: [true, 'Sweet name is required'],
    unique: true, 
    trim: true,
  },
  category: {
    type: String,
    required: [true, 'Category is required (e.g., Chocolate, Gummy, Hard Candy)'],
    trim: true,
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0.01, 'Price must be a positive number'],
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity in stock is required'],
    default: 0,
    min: [0, 'Quantity cannot be negative'],
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  imageBase64: { 
    type: String,
    required: false, 
},
imageContentType: { 
    type: String,
    required: false
},
}, {
  timestamps: true 
});

const SweetModel = model('Sweet', SweetSchema);
module.exports = SweetModel;