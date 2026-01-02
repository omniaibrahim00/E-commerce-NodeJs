import { Coupon } from "../../../database/models/coupon.model.js";
import { catchError } from "../../middleware/catchError.js";
import { AppError } from "../../utils/appError.js";



const createCoupon = catchError(async (req, res, next) => {
    const { code, expires, discount } = req.body;
    const existing = await Coupon.findOne({ code });
    if (existing) return next(new AppError("Coupon code already exists", 400));
    const coupon = new Coupon({code: code.toUpperCase(), expires, discount, createdBy: req.user._id,});
    await coupon.save();
    res.status(201).json({ message: "Coupon created", coupon });
});


const getCoupons = catchError(async (req, res, next) => {
    const coupons = await Coupon.find().populate("createdBy", "name email");
    res.status(200).json({ coupons });
});


const getCoupon = catchError(async (req, res, next) => {
    const { id } = req.params;
    const coupon = await Coupon.findById(id).populate("createdBy", "name email");
    if (!coupon) return next(new AppError("Coupon not found", 404));
    res.status(200).json({ coupon });
});


const updateCoupon = catchError(async (req, res, next) => {
    const { id } = req.params;
    if (req.body.code)  req.body.code = req.body.code.toUpperCase();
    const coupon = await Coupon.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
    if (!coupon) return next(new AppError("Coupon not found", 404));
    res.status(200).json({ message: "Coupon updated", coupon });
});


const deleteCoupon = catchError(async (req, res, next) => {
    const { id } = req.params;
    const coupon = await Coupon.findByIdAndDelete(id);
    if (!coupon) return next(new AppError("Coupon not found", 404));
    res.status(200).json({ message: "Coupon deleted" });
});



export {
    createCoupon,
    getCoupon,
    getCoupons,
    updateCoupon,
    deleteCoupon
}
