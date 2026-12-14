const mongoose = require('mongoose');
const Request = require('../model/requestSchema');
const requestService = require('../service/requestServices');

const editableFields = ['loanType', 'amount', 'tenureMonths', 'purpose'];
const validateId = (id) => {
  if (!mongoose.isValidObjectId(id)) { const error = new Error('Invalid request id'); error.statusCode = 400; throw error; }
};
const fail = (res, status, message) => res.status(status).json({ success: false, message });
const getAll = async (req, res, next) => {
  try { const data = await requestService.getAll(); res.json({ success: true, message: 'Requests fetched successfully', count: data.length, data }); }
  catch (error) { next(error); }
};
const getMine = async (req, res, next) => {
  try { const data = await requestService.getByOwner(req.user._id); res.json({ success: true, message: 'Requests fetched successfully', count: data.length, data }); }
  catch (error) { next(error); }
};
const getOne = async (req, res, next) => {
  try {
    validateId(req.params.id);
    const data = await requestService.getById(req.params.id);
    if (!data) return fail(res, 404, 'Request not found');
    if (req.user.role !== 'ADMIN' && String(data.user?._id) !== String(req.user._id)) return fail(res, 403, 'Access denied: you can only access your own requests');
    res.json({ success: true, message: 'Request fetched successfully', data });
  } catch (error) { next(error); }
};
const create = async (req, res, next) => {
  try {
    const data = await requestService.create({
      user: req.user._id,
      loanType: req.body?.loanType,
      amount: req.body?.amount,
      tenureMonths: req.body?.tenureMonths,
      purpose: req.body?.purpose
    });
    res.status(201).json({ success: true, message: 'Request created successfully', data });
  } catch (error) { next(error); }
};
const loadOwned = async (req, res) => {
  const request = await requestService.getById(req.params.id, false);
  if (!request) { fail(res, 404, 'Request not found'); return null; }
  if (String(request.user) !== String(req.user._id)) { fail(res, 403, 'Access denied: only the owner can edit or cancel this request'); return null; }
  if (request.status !== 'PENDING') { fail(res, 409, `Request is already ${request.status} and cannot be changed`); return null; }
  return request;
};
const update = async (req, res, next) => {
  try {
    validateId(req.params.id);
    const request = await loadOwned(req, res);
    if (!request) return;
    const changes = req.body || {};
    if (!Object.keys(changes).length) return fail(res, 400, 'No fields provided to update');
    if (Object.keys(changes).some((key) => !editableFields.includes(key))) return fail(res, 400, 'Only loanType, amount, tenureMonths and purpose can be edited');
    Object.assign(request, changes);
    const data = await request.save();
    res.json({ success: true, message: 'Request updated successfully', data });
  } catch (error) { next(error); }
};
const cancel = async (req, res, next) => {
  try {
    validateId(req.params.id);
    const request = await loadOwned(req, res);
    if (!request) return;
    request.status = 'CANCELLED';
    const data = await request.save();
    res.json({ success: true, message: 'Request cancelled successfully', data });
  } catch (error) { next(error); }
};
const decide = async (req, res, next) => {
  try {
    validateId(req.params.id);
    const request = await requestService.getById(req.params.id, false);
    if (!request) return fail(res, 404, 'Request not found');
    if (request.status !== 'PENDING') return fail(res, 409, `Request is already ${request.status} and cannot be changed`);
    const { status, remarks } = req.body || {};
    if (!['APPROVED', 'REJECTED'].includes(status)) return fail(res, 400, 'Status must be APPROVED or REJECTED');
    if (status === 'REJECTED' && !String(remarks || '').trim()) return fail(res, 400, 'Remarks are required when rejecting a request');
    request.status = status;
    request.reviewedBy = req.user._id;
    request.reviewedAt = new Date();
    if (remarks !== undefined) request.remarks = remarks;
    else request.set('remarks', undefined);
    const data = await request.save();
    res.json({ success: true, message: status === 'APPROVED' ? 'Request approved successfully' : 'Request rejected successfully', data });
  } catch (error) { next(error); }
};
module.exports = { getAll, getMine, getOne, create, update, cancel, decide, validateId };
