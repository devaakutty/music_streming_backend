import mongoose from 'mongoose';

const adminSchema = new mongoose.Schema({
  username: {
    type: String, 
    required: true
  },
  email: {
    type: String, 
    required: true,
    unique: true
  },
  password: {
    type: String, 
    required: true
  },
//   fieldName: {
//     type: String | Number | Date | Boolean ,
//     required: true,
//     unique: true, // etc.
// }
}, { timestamps: true });

const adminModel = mongoose.models.admin || mongoose.model("admin", adminSchema);
export default adminModel;
