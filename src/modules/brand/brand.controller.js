import { catchError } from "../../middleware/catchError.js ";
import { Brand } from "../../../database/models/brand.model.js";
import { AppError } from "../../utils/appError.js";
import fs from 'fs';
import path from 'path';
import { ApiFeatures } from "../../utils/apiFeatures.js";
import { filterObj } from "../../utils/filterObj.js";



const addBrand = catchError(async (req, res, next) => {
    const data = {name: req.body.name, createdBy: req.user._id};
    if (!data.name) return next(new AppError('Brand name is required'));
    if (req.file) data.logo = req.file.filename;
    const brand = new Brand(data);
    await brand.save();
    res.status(201).json({status: 'Brand created successfully', brand});

});


const getBrands = catchError(async (req, res, next) => {
  const apiFeatures = new ApiFeatures(Brand.find(), req.query)
    .filter().search(['name']).sort().fields().pagination();

  const brands = await apiFeatures.mongooseQuery.populate('createdBy', 'name email');
  res.status(200).json({message: 'Brands retrieved', page: apiFeatures.paginationData, brands});
});


const getBrand = catchError(async (req, res, next) => {
    const { id } = req.params;
    const brand = await Brand.findById(id).populate('createdBy', 'name email');
    if (!brand) return next(new AppError('Brand not found'));
    res.status(200).json({status: 'Brand retrieved successfully', brand});
});

const updateBrand = catchError(async (req, res, next) => {
    const { id } = req.params;
    const brand = await Brand.findById(id);
    if (!brand) return next(new AppError('Brand not found'));
    const updates = filterObj(req.body, "name")
    if (req.file) {
        if (brand.logo) {
            const oldPath = path.join('uploads', 'brands', brand.logo);
            if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
        }
        updates.logo = req.file.filename;
    }
    Object.assign(brand, updates);
    await brand.save();
    res.status(200).json({status: 'Brand updated successfully', brand});
});

const deleteBrand = catchError(async (req, res, next) => {
    const { id } = req.params;
    const brand = await Brand.findByIdAndDelete(id);
    if (!brand) return next(new AppError('Brand not found'));
    if (brand.logo) {
        const logoPath = path.join('uploads', 'brands', brand.logo);
        if (fs.existsSync(logoPath)) fs.unlinkSync(logoPath);
    }
    res.status(200).json({status: 'Brand deleted successfully', brand});
});

export {
    addBrand,
    getBrands,
    getBrand,
    updateBrand,
    deleteBrand
}