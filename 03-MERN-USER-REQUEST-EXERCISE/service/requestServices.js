const Request = require('../model/requestSchema');

const safePopulate = [
  { path: 'user', select: 'name email role' },
  { path: 'reviewedBy', select: 'name email' }
];
const getAll = async () => Request.find().populate(safePopulate).sort({ createdAt: -1 });
const getByOwner = async (userId) => Request.find({ user: userId }).sort({ createdAt: -1 });
const getById = async (id, populate = true) => {
  const query = Request.findById(id);
  if (populate) query.populate(safePopulate);
  return query;
};
const create = (data) => Request.create(data);
const getByUser = async (userId) => Request.find({ user: userId }).select('loanType amount tenureMonths purpose status createdAt updatedAt').sort({ createdAt: -1 });
const deleteByUser = async (userId) => Request.deleteMany({ user: userId });

module.exports = { getAll, getByOwner, getById, create, getByUser, deleteByUser };
