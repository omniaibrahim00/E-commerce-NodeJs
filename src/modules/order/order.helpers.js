import { Product } from "../../../database/models/product.model.js";
import { AppError } from "../../utils/appError.js";



const buildOrderItems = async (cartItems) => {
    const orderItems = [];
    for (const item of cartItems) {
        const product = await Product.findById(item.product);
        if (!product) throw new AppError("Product no longer exists", 404);
        if (item.quantity > product.stock)
            return next(new AppError(`Only ${product.stock} items available for ${product.title}`, 400));
        orderItems.push({ product: product._id, title: product.title, imageCover: product.imageCover, 
            price: item.price, quantity: item.quantity});
    }
    return orderItems;
};

const decrementStock = async (session, cartItems) => {
    for (const item of cartItems) {
        const result = await Product.updateOne(
            { _id: item.product, stock: { $gte: item.quantity } },
            { $inc: { stock: -item.quantity, sold: item.quantity } },
            { session }
        );
        if (result.modifiedCount === 0)  
            return next(new AppError("Product out of stock during checkout", 400));
   
    }  
};

const rollbackStock = async order => {
    for (const item of order.orderItems) {
        await Product.updateOne(
            { _id: item.product },
            {$inc: {
                stock: item.quantity,
                sold: -item.quantity,
            }}
        )
    }
}

export {
    buildOrderItems,
    decrementStock,
    rollbackStock
}