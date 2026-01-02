import Joi from "joi";


const addSubCategoryValidation = Joi.object({
    name: Joi.string().trim().min(2).max(50).required().messages({
        "string.empty": "Subcategory name is required",
        "string.min": "Subcategory name must be at least 2 characters",
        "any.required": "Subcategory name is required",
    }),
})
.options({ allowUnknown: false });

const updateSubCategoryValidation = Joi.object({
  name: Joi.string().trim().min(2).max(50),
}).options({ allowUnknown: false });

export{
    addSubCategoryValidation,
    updateSubCategoryValidation
}
