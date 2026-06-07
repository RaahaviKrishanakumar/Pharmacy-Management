const Purchase = require('../models/Purchase');

const buildError = (statusCode, message) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

const buildItemsAndTotal = (items) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw buildError(400, 'At least one purchase item is required');
  }

  const processedItems = items.map((item) => {
    const medicineName = item.medicineName && String(item.medicineName).trim();
    const quantity = Number(item.quantity);
    const costPrice = Number(item.costPrice);

    if (!medicineName) {
      throw buildError(400, 'Medicine name is required for all items');
    }
    if (!Number.isFinite(quantity) || quantity <= 0) {
      throw buildError(400, 'Quantity must be a positive number');
    }
    if (!Number.isFinite(costPrice) || costPrice < 0) {
      throw buildError(400, 'Cost price must be a non-negative number');
    }

    const subtotal = quantity * costPrice;

    return {
      medicineName,
      quantity,
      costPrice,
      subtotal
    };
  });

  const totalCost = processedItems.reduce((sum, item) => sum + item.subtotal, 0);

  return { items: processedItems, totalCost };
};

exports.getPurchases = async (req, res, next) => {
  try {
    const purchases = await Purchase.find()
      .populate('supplier', 'name contactNumber')
      .sort({ purchaseDate: -1, createdAt: -1 });

    res.json({
      success: true,
      data: purchases
    });
  } catch (error) {
    next(error);
  }
};

exports.createPurchase = async (req, res, next) => {
  try {
    const { supplier, purchaseDate, deliveryStatus, items } = req.body;

    if (!supplier || !purchaseDate) {
      throw buildError(400, 'Supplier and purchase date are required');
    }

    const { items: processedItems, totalCost } = buildItemsAndTotal(items);

    const purchase = await Purchase.create({
      supplier,
      purchaseDate,
      deliveryStatus,
      items: processedItems,
      totalCost
    });

    const populated = await purchase.populate('supplier', 'name contactNumber');

    res.status(201).json({
      success: true,
      data: populated
    });
  } catch (error) {
    next(error);
  }
};

exports.updatePurchase = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { supplier, purchaseDate, deliveryStatus, items } = req.body;

    if (!supplier || !purchaseDate) {
      throw buildError(400, 'Supplier and purchase date are required');
    }

    const { items: processedItems, totalCost } = buildItemsAndTotal(items);

    const purchase = await Purchase.findByIdAndUpdate(
      id,
      {
        supplier,
        purchaseDate,
        deliveryStatus,
        items: processedItems,
        totalCost
      },
      { new: true, runValidators: true }
    ).populate('supplier', 'name contactNumber');

    if (!purchase) {
      throw buildError(404, 'Purchase not found');
    }

    res.json({
      success: true,
      data: purchase
    });
  } catch (error) {
    next(error);
  }
};

exports.deletePurchase = async (req, res, next) => {
  try {
    const { id } = req.params;

    const purchase = await Purchase.findByIdAndDelete(id);

    if (!purchase) {
      throw buildError(404, 'Purchase not found');
    }

    res.json({
      success: true,
      message: 'Purchase deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

