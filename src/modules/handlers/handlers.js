

export const deleteOne = (Model, modelName) => {
    return catchError( async (req, res, next) => {
        const { id } = req.params;
        const document = await Model.findByIdAndDelete(id);
        if (!document)  return next(new AppError(`${modelName} not found`, 404));
        res.status(200).json({ message: `${modelName} deleted`, document });
    });
}
