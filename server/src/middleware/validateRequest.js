import { validationResult } from "express-validator";
import ApiError from "../utils/ApiError.js";

const validateRequest = (req, _res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(new ApiError(errors.array().map((error) => error.msg).join(", "), 422));
  }
  next();
};

export default validateRequest;
