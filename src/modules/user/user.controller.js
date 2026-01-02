import { User } from '../../../database/models/user.model.js';
import { catchError } from '../../middleware/catchError.js';
import { ApiFeatures } from '../../utils/apiFeatures.js';
import { AppError } from '../../utils/appError.js';


const addUser = catchError(async (req, res, next) => {
    const adminExists = await User.exists({ role: 'admin' });
    if (adminExists)  return next(new AppError('Admin user already exists. Please use admin panel.', 403));
    const user = new User({...req.body, confirmEmail: true, role: 'admin' });
    await user.save();
    res.status(201).json({ message: 'User added', user });
});


const getUsers = catchError(async (req, res, next) => {
    let mongooseQuery = User.find().populate('wishlist', 'title price slug');
    const apiFeatures = new ApiFeatures(mongooseQuery, req.query)
        .search(['name', 'email']).filter().sort().fields().pagination(10);
    const users = await apiFeatures.mongooseQuery;
    res.status(200).json({ message: 'success', results: users.length, page: apiFeatures.paginationData, users });
});


const getUser = catchError(async (req, res, next) => {
    const { id } = req.params;
    const user = await User.findById(id).populate('wishlist', 'title price slug');
    if (!user) return next(new AppError('User not found', 404));
    res.status(200).json({ message: 'success', user });
});


const deleteUser = catchError(async (req, res, next) => {
    const { id } = req.params;
    const user = await User.findByIdAndDelete(id);
    if (!user) return next(new AppError('User not found', 404));
    res.status(200).json({ message: 'User deleted', user });
});

const updateUserByAdmin = catchError(async (req, res, next) => {
  const { id } = req.params;
  const user = await User.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
  if (!user) return next(new AppError('User not found', 404));
  res.status(200).json({ message: 'User updated', user });
});

const createUserByAdmin = catchError(async (req, res, next) => {
    if (req.body.role === 'admin')  return next(new AppError('Cannot create another admin user', 403));
    const user = new User({
        ...req.body,
        confirmEmail: true // Admins created by other admins are pre-confirmed
    });
    await user.save();
    res.status(201).json({ message: "User created by admin", user });
});




export { 
    addUser, 
    getUsers, 
    getUser, 
    deleteUser ,
    updateUserByAdmin,
    createUserByAdmin
};

