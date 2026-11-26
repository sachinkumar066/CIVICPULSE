// Handle Not Found Routes
export const notFound = (req, res, next) => {
  const error = new Error(`Route Not Found: ${req.originalUrl}`);

  res.status(404);
  next(error);
};

// Centralized Error Handler
export const errorHandler = (err, req, res, next) => {
  const statusCode =
    res.statusCode === 200 ? 500 : res.statusCode;

  res.status(statusCode).json({
    success: false,
    message:
      statusCode === 500 && process.env.NODE_ENV === "production"
        ? "Internal Server Error"
        : err.message || "Something went wrong"
  });
};