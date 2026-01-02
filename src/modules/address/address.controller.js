import { User } from "../../../database/models/user.model.js";
import { catchError } from "../../middleware/catchError.js";
import { AppError } from "../../utils/appError.js";



const getAddresses = catchError(async (req, res, next) => {
    const user = await User.findById(req.user._id);
    res.status(200).json({ message: "Addresses retrieved", results: user.addresses.length, addresses: user.addresses });
});


const addAddress = catchError(async (req, res, next) => {
    const user = await User.findById(req.user._id);
    const newAddress = req.body;
    if (user.addresses.length === 0)  newAddress.isDefault = true;
    if (newAddress.isDefault) {
        user.addresses.forEach(addr => {
            addr.isDefault = false;
        });
    }
    user.addresses.push(newAddress);
    await user.save();
    res.status(201).json({ message: "Address added", addresses: user.addresses });
});


const updateAddress = catchError(async (req, res, next) => {
    const { addressId } = req.params;
    const user = await User.findById(req.user._id);
    const address = user.addresses.id(addressId);
    if (!address) return next(new AppError("Address not found", 404));
    if (req.body.isDefault) {
        user.addresses.forEach(addr => {
            addr.isDefault = false;
        });
    }
    Object.assign(address, req.body);
    await user.save();
    res.status(200).json({ message: "Address updated", addresses: user.addresses });
});


const deleteAddress = catchError(async (req, res, next) => {
    const { addressId } = req.params;
    const user = await User.findById(req.user._id);
    const address = user.addresses.id(addressId);
    if (!address) return next(new AppError("Address not found", 404));
    address.deleteOne();
    await user.save();
    res.status(200).json({ message: "Address deleted", addresses: user.addresses });
});


const setDefaultAddress = catchError(async (req, res, next) => {
    const { addressId } = req.params;
    const user = await User.findById(req.user._id);
    if (!user.addresses.id(addressId)) return next(new AppError("Address not found", 404));
    user.addresses.forEach(address => {
        address.isDefault = false;
    });
    user.addresses.id(addressId).isDefault = true;
    await user.save();
    res.status(200).json({ message: "Default address set", addresses: user.addresses });
});

export {
    getAddresses,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress
}
