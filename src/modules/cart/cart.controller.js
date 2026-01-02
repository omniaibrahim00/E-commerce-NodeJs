import { Cart } from "../../../database/models/cart.model.js";
import { Coupon } from "../../../database/models/coupon.model.js";
import { Product } from "../../../database/models/product.model.js";
import { catchError } from "../../middleware/catchError.js";
import { AppError } from "../../utils/appError.js";

const calculateCartTotals = cart => {
    const total = cart.cartItems.reduce(
        (sum, item) => sum + item.price * item.quantity, 
        0
    );
    cart.totalCartPrice = total;
    if (cart.discount) {
        cart.totalCartPriceAfterDiscount = total - (total * cart.discount) / 100;
    } else {
        cart.totalCartPriceAfterDiscount = undefined;
    }
};


const getLoggedUserCart = catchError(async (req, res, next) => {
    const cart = await Cart.findOne({ user: req.user._id }).populate("cartItems.product", "name price image");
    if (!cart) return res.status(200).json({ message: "Cart is empty", cart: { cartItems: []} });
    res.status(200).json({ cart });
});


const addItemToCart = catchError(async (req, res, next) => {
    const { productId } = req.params;
    const quantity = Number(req.body.quantity) || 1;
    const product = await Product.findById(productId);
    if (!product) return next(new AppError("Product not found", 404));
    if (quantity > product.stock) return next(new AppError(`Only ${product.stock} items in stock`, 400));

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
        cart = await Cart.create({
            user: req.user._id,
            cartItems: [{ product: productId, quantity, price: product.price }]
        });
    } else {
        const item = cart.cartItems.find(item => item.product.toString() === productId);
        if (item) {
            if ( (item.quantity + quantity) > product.stock )  
                return next(new AppError(`Only ${product.stock} items available in stock`, 400));
            item.quantity += quantity;
        } else {
            cart.cartItems.push({ product: productId, quantity, price: product.price });
        } 
    }
    calculateCartTotals(cart);
    await cart.save();
    await cart.populate("cartItems.product", "name price image");
    res.status(200).json({ message: "Added to cart", cart });
});

const updateQuantity = catchError( async (req, res, next) => {
    const { itemId } = req.params;
    const { quantity } =  req.body;
    if (quantity < 1)  return next(new AppError("Quantity must be at least 1", 400));
    const cart = await Cart.findOne({ user: req.user._id })
    if (!cart) return next(new AppError('Cart not found', 404))
    const item = cart.cartItems.id(itemId)
    if (!item) return next(new AppError('Cart item not found', 404))
    const product = await Product.findById(item.product);
    if (!product)  return next(new AppError("Product not found", 404));
    if (quantity > product.stock)  return next(new AppError(`Only ${product.stock} items available in stock`, 400));
    item.quantity = quantity
    calculateCartTotals(cart)
    await cart.save()
    res.json({ messsage: "Cart item updated", cart: cart})
})


const removeItemFromCart = catchError(async (req, res, next) => {
    const { itemId } = req.params;
    const cart = await Cart.findOne({ user: req.user._id })
    if (!cart) return next(new AppError("Cart not found", 404));
    const item = cart.cartItems.id(itemId);
    if (!item) return next(new AppError("Product not found in cart", 404));
    item.deleteOne();
    calculateCartTotals(cart)
    await cart.save();
    await cart.populate("cartItems.product", "name price image");
    res.status(200).json({ message: "Product removed from cart", cart });
});


const clearUserCart = catchError(async (req, res, next) => {
    const cart = await Cart.findOneAndDelete({ user: req.user._id });
    res.status(200).json({ message: "Cart cleared", cart });
});


const applyCoupon = catchError(async (req, res, next) => {
    const { code } = req.body;
    const coupon = await Coupon.findOne({code, expires: { $gt: Date.now() } })
    if (!coupon) return next(new AppError('Opps coupon invalid', 404));

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return next(new AppError("Cart not found", 404));

    cart.discount = coupon.discount;
    calculateCartTotals(cart);
    await cart.save();
    res.status(200).json({ message: "Discount applied", discount: cart.discount, cart });
});


export {
    getLoggedUserCart,
    addItemToCart,
    updateQuantity,
    removeItemFromCart,
    clearUserCart,
    applyCoupon
}



