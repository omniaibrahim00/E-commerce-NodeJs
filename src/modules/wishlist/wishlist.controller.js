import { Product } from "../../../database/models/product.model.js";
import { User } from "../../../database/models/user.model.js";
import { catchError } from "../../middleware/catchError.js";
import { AppError } from "../../utils/appError.js";


const getLoggedUserWishlist = catchError(async (req, res, next) => {
    const user = await User.findById(req.user._id)
        .populate('wishlist', 'title price image category');
    res.status(200).json({ results: user.wishlist.length, wishlist: user.wishlist });
});


const addToWishlist = catchError(async (req, res, next) => {
    const { productId } = req.params;

    const product = await Product.findById(productId);
    if (!product) return next(new AppError("Product not found", 404));
 
    const user = await User.findByIdAndUpdate(
        req.user._id,
        { $addToSet: { wishlist: productId } }, // $addToSet prevents duplicates
        { new: true }
    ).populate('wishlist', 'title price image category');

    res.status(200).json({ message: 'Product added to wishlist', wishlist: user.wishlist });
});


const removeFromWishlist = catchError(async (req, res, next) => {
    const { productId } = req.params;
    const user = await User.findByIdAndUpdate(
        req.user._id,
        { $pull: { wishlist: productId } },
        { new: true }
    ).populate('wishlist', 'title price image category');

    res.status(200).json({ message: 'Product removed from wishlist', wishlist: user.wishlist });
});


export {
    getLoggedUserWishlist as getWishlist,
    addToWishlist,
    removeFromWishlist,

}
