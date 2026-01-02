import { Product } from "../../../database/models/product.model.js";
import { Review } from "../../../database/models/review.model.js";
import { catchError } from "../../middleware/catchError.js";
import { ApiFeatures } from "../../utils/apiFeatures.js";
import { AppError } from "../../utils/appError.js";



const addReview = catchError(async (req, res, next) => {
    const { comment, rating, product } = req.body;

    const productExists = await Product.findById(product);
    if (!productExists) return next(new AppError("Product not found", 404));

    const reviewExists = await Review.findOne({ user: req.user._id, product });
    if (reviewExists) return next(new AppError("You already reviewed this product", 400));

    const review = new Review({comment, rating, product, user: req.user._id});
    await review.save();
    res.status(201).json({ message: "Review added", review });
});

const getReviews = catchError(async (req, res, next) => {
    const filter = req.query.product ? { product: req.query.product } : {};
    const reviews = await Review.find(filter);
    res.status(200).json({ message: "Reviews retrieved", results: reviews.length, reviews });
});


const getReview = catchError(async (req, res, next) => {
    const { id } = req.params;
    const review = await Review.findById(id);
    if (!review) return next(new AppError("Review not found", 404));
    res.status(200).json({ review });
});


const getProductReviews = catchError(async (req, res, next) => {
    const { productId } = req.params;
    
    const mongooseQuery = Review.find({ product: productId })
        .populate("user", "name email")
        .populate("product", "title price");

    const features = new ApiFeatures(mongooseQuery, req.query)
        .filter()
        .search(["comment"]) 
        .sort()
        .fields()
        .pagination(10); 
    
    const reviews = await features.mongooseQuery;
    const total = await Review.countDocuments({ product: productId });
    res.status(200).json({reviews, count: reviews.length, total, ...features.paginationData});
});



const updateReview = catchError(async (req, res, next) => {
    const { id } = req.params;
    const review = await Review.findById(id);
    if (!review) return next(new AppError("Review not found", 404));

    if (!review.user.equals(req.user._id))  return next(new AppError("You are not allowed to update this review", 403));
    Object.assign(review, req.body);
    await review.save();
    res.status(200).json({ message: "Review updated", review });
});


const deleteReview = catchError(async (req, res, next) => {
    const { id } = req.params;
    const review = await Review.findById(id);
    if (!review) return next(new AppError("Review not found", 404));

    if (!review.user.equals(req.user._id) && req.user.role !== "admin")
        return next(new AppError("Forbidden: You can't delete this review", 403));

    await review.deleteOne();
    res.status(200).json({ message: "Review deleted" });
});




export {
    addReview,
    getReviews,
    getReview,
    getProductReviews,
    updateReview,
    deleteReview
}
