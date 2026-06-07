const Supplier = require('../models/Supplier');

const buildError = (statusCode, message) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

exports.getSuppliers = async (req, res, next) => {
  try {
    const { search } = req.query;
    const query = {};

    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const suppliers = await Supplier.find(query).sort({ createdAt: -1 });

    res.json({
      success: true,
      data: suppliers
    });
  } catch (error) {
    next(error);
  }
};

exports.createSupplier = async (req, res, next) => {
  try {
    const { name, contactNumber, contact, email, address, street, city, postalCode } = req.body;

    // Support both 'contactNumber' (native) and 'contact' (frontend)
    const finalContact = contactNumber || contact;

    if (!name || !finalContact) {
      throw buildError(400, 'Name and contact number are required');
    }

    // Support both nested 'address' object and flat address fields
    const finalAddress = address || {
      street: street || '',
      city: city || '',
      postalCode: postalCode || ''
    };

    const supplier = await Supplier.create({
      name,
      contactNumber: finalContact,
      email,
      address: finalAddress
    });

    res.status(201).json({
      success: true,
      data: supplier
    });
  } catch (error) {
    next(error);
  }
};

exports.updateSupplier = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, contactNumber, contact, email, address, street, city, postalCode } = req.body;

    // Support field mapping
    const finalContact = contactNumber || contact;

    if (!name || !finalContact) {
      throw buildError(400, 'Name and contact number are required');
    }

    const finalAddress = address || {
      street: street || '',
      city: city || '',
      postalCode: postalCode || ''
    };

    const supplier = await Supplier.findByIdAndUpdate(
      id,
      { name, contactNumber: finalContact, email, address: finalAddress },
      { new: true, runValidators: true }
    );

    if (!supplier) {
      throw buildError(404, 'Supplier not found');
    }

    res.json({
      success: true,
      data: supplier
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteSupplier = async (req, res, next) => {
  try {
    const { id } = req.params;

    const supplier = await Supplier.findByIdAndDelete(id);

    if (!supplier) {
      throw buildError(404, 'Supplier not found');
    }

    res.json({
      success: true,
      message: 'Supplier deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

