import { Brand } from "../../../database/models/brand.model.js";
import { Category } from "../../../database/models/category.model.js";
import { SubCategory } from "../../../database/models/subcategory.model.js";
import { catchError } from "../../middleware/catchError.js";
import { AppError } from "../../utils/appError.js";
import { Product } from "../../../database/models/product.model.js";
import fs from "fs";
import path from "path";
import { ApiFeatures } from "../../utils/apiFeatures.js";
import { filterObj } from "../../utils/filterObj.js";



const addProduct = catchError(async (req, res, next) => {
    let {title, description, price, priceAfterDiscount, stock, category, subcategories, brand} = req.body;
    
    if (!(await Category.findById(category)))  return next(new AppError("Category not found", 404));
    if (brand && !(await Brand.findById(brand)))  return next(new AppError("Brand not found", 404));
    const subCats = Array.isArray(subcategories) 
        ? subcategories : subcategories 
            ? [subcategories] : [];
    if (subCats?.length) {
        const count = await SubCategory.countDocuments({_id: { $in: subCats }, category});
        if (count !== subCats.length) 
            return next(new AppError("One or more subcategories are invalid", 400));
    }
    if (!req.files?.imageCover)  return next(new AppError("Product cover image is required", 400));
  
    const productData = {
        title, description, price, priceAfterDiscount, stock, category, subcategories, brand,
        imageCover: req.files.imageCover[0].filename,
        images: req.files.images?.map(img => img.filename) || [],
        createdBy: req.user._id,
    };

    const product = await Product.create(productData);
    res.status(201).json({message: "Product created", product});
});


const getProducts = catchError(async (req, res, next) => {
    const apiFeatures = new ApiFeatures(Product.find(), req.query)
        .filter().search(["title"]).sort().fields().pagination();
    const products = await apiFeatures.mongooseQuery
       .populate('category', 'name')
       .populate('subcategories', 'name')
       .populate('brand', 'name')
    res.status(200).json({ message: 'Products retrieved', page: apiFeatures.paginationData, products });
});


const getProduct = catchError(async (req, res, next) => {
    const { id } = req.params;
    const product = await Product.findById(id)
        .populate("category", "name")
        .populate("subcategories", "name")
        .populate("brand", "name")
        .populate("reviews");
    if (!product) return next(new AppError('Product not found', 404));
    res.status(200).json({ message: 'success', product });
});


const updateProduct = catchError(async (req, res, next) => {
    const product = await Product.findById(req.params.id);
    if (!product)  return next(new AppError("Product not found", 404));
    
    const updates = filterObj(req.body, "title", "description", "price", "priceAfterDiscount",
        "stock", "category", "subcategories", "brand");

    if (req.files?.imageCover) {
        const oldCoverPath = path.join("uploads", "products", product.imageCover);
        if (fs.existsSync(oldCoverPath))  fs.unlinkSync(oldCoverPath);    
        updates.imageCover = req.files.imageCover[0].filename;
    }
    if (req.files?.images?.length) {
        product.images.forEach(img => {
            const imgPath = path.join("uploads", "products", img);
            if (fs.existsSync(imgPath))  fs.unlinkSync(imgPath);
        });
        updates.images = req.files.images.map(img => img.filename);
    }

    Object.assign(product, updates);
    await product.save();
    res.status(200).json({message: "Product updated", product});
});


const deleteProduct = catchError(async (req, res, next) => {
    const { id } = req.params;
    const product = await Product.findByIdAndDelete(id);
    if (!product) return next(new AppError('Product not found', 404));
    if (product.imageCover) {
        const coverPath = path.join("uploads", "products", product.imageCover);
        if (fs.existsSync(coverPath)) fs.unlinkSync(coverPath);
    }
    product.images.forEach(img => {
        const imgPath = path.join("uploads", "products", img);
        if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    });
    res.status(200).json({ message: 'Product deleted', product });
});


export {
    addProduct,
    getProducts,
    getProduct,
    updateProduct,
    deleteProduct
}
