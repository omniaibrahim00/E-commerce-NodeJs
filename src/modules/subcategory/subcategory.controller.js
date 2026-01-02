import slugify from "slugify";
import { SubCategory } from "../../../database/models/subcategory.model.js"
import { Category } from "../../../database/models/category.model.js"
import { AppError } from "../../utils/appError.js";
import { catchError } from "../../middleware/catchError.js";
import { ApiFeatures } from "../../utils/apiFeatures.js";
import fs from "fs";
import path from "path";
import { filterObj } from "../../utils/filterObj.js";


const addSubCategory = catchError( async (req, res, next) => {
    const categoryExists = await Category.findById(req.params.categoryId);
    if (!categoryExists) return next(new AppError('Category not found', 404));

    const data = {
      name: req.body.name,
      category: req.params.categoryId,
      createdBy: req.user._id
    }
    
    if (req.file) data.image = req.file.filename;
    const subcategory = await SubCategory.create(data);
    res.status(201).json({ message: 'SubCategory created', subcategory });
});


const getSubCategories = catchError(async (req, res, next) => {
  const filter = req.params.categoryId ? { category: req.params.categoryId } : {};

  const apiFeatures = new ApiFeatures(SubCategory.find(filter), req.query)
    .filter().search(['name']).sort().fields().pagination();

  const subcategories = await apiFeatures.mongooseQuery
    .populate('category', 'name')
    .populate('createdBy', 'name email');

  res.status(200).json({message: 'Subcategories retrieved', page: apiFeatures.paginationData, subcategories});
});


const getSubCategory = catchError( async (req, res, next) => {
    const { id } = req.params;
    const subcategory = await SubCategory.findById(id)
        .populate('category', 'name')
        .populate('createdBy', 'name email');
    if (!subcategory) return next(new AppError('SubCategory not found', 404));
    res.status(200).json({ message: 'success', subcategory });
});

const updateSubCategory = catchError( async (req, res, next) => {
    const { id } = req.params;
    const subcategory = await SubCategory.findById(id, req.body, { new: true });
    if (!subcategory) return next(new AppError('SubCategory not found', 404));
    const updates = filterObj(req.body, "name");
    if (req.file) {
      if (subcategory.image) {
        const oldPath = path.join('uploads', 'subcategories', subcategory.image);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      updates.image = req.file.filename;
    }
    Object.assign(subcategory, updates);
    await subcategory.save();
    res.status(200).json({ message: 'SubCategory updated', subcategory });
});

const deleteSubCategory = catchError( async (req, res, next) => {
    const { id } = req.params;
    const subcategory = await SubCategory.findByIdAndDelete(id);
    if (!subcategory)  return next(new AppError('SubCategory not found', 404));
    if (subcategory.image) {
      const imagePath = path.join("uploads", "subcategories", subcategory.image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }
    res.status(200).json({ message: 'SubCategory deleted', subcategory });
});

export {
    addSubCategory,
    getSubCategories,
    getSubCategory,
    updateSubCategory,
    deleteSubCategory
};