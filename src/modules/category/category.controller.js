import { Category } from "../../../database/models/category.model.js"
import { AppError } from "../../utils/appError.js";
import { catchError } from "../../middleware/catchError.js";
import fs from "fs";
import path from "path";
import { ApiFeatures } from "../../utils/apiFeatures.js";
import { filterObj } from "../../utils/filterObj.js";



const addCategory = catchError( async (req, res, next) => {
    if (req.file) req.body.image = req.file.filename;
    const category = await Category.create({name: req.body.name, 
        image: req.body.image || null,
        createdBy: req.user._id});
    res.status(201).json({ message: 'Category created', category });
});

const getCategories = catchError(async (req, res, next) => {
  const apiFeatures = new ApiFeatures(Category.find(), req.query)
    .filter().search(['name']).sort().fields().pagination();

  const categories = await apiFeatures.mongooseQuery
  .populate('createdBy', 'name email');

  res.status(200).json({message: 'Categories retrieved', page: apiFeatures.paginationData, categories});
});


const getCategory = catchError( async (req, res, next) => {
    const { id } = req.params;
    const category = await Category.findById(id);
    if (!category) return next(new AppError('Category not found', 404));
    res.status(200).json({ message: 'success', category });
});


const updateCategory = catchError(async (req, res, next) => {
    const { id } = req.params;
    const category = await Category.findById(id);
    if (!category) return next(new AppError('Category not found', 404));
    const updates = filterObj(req.body, 'name');
    if (req.file) {
        if (category.image) {
            const oldPath = path.join('uploads', 'categories', category.image);
            if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
        }
        updates.image = req.file.filename;
    }

    Object.assign(category, updates);
    await category.save();
    res.status(200).json({message: 'Category updated', category});
});


const deleteCategory = catchError( async (req, res, next) => {
    const { id } = req.params;
    const category = await Category.findByIdAndDelete(id);
    if (!category)  return next(new AppError('Category not found', 404));
    res.status(200).json({ message: 'Category deleted', category });
});

export {
    addCategory,
    getCategories,
    getCategory,
    updateCategory,
    deleteCategory
};














