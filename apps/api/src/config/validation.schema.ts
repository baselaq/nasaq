import Joi from "joi";

export const validationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid("development", "production", "test")
    .default("development"),
  PORT: Joi.number().default(3000),
  DB_HOST: Joi.string().required(),
  DB_PORT: Joi.number().default(5432),
  DB_USERNAME: Joi.string().required(),
  DB_PASSWORD: Joi.string().required(),
  DB_NAME: Joi.string().required(),
  JWT_SECRET: Joi.string().min(32).required(),
  JWT_ACCESS_TTL: Joi.string().default("7d"),
  OWNER_PHONE: Joi.string().default("+962780001878"),
  OWNER_PASSWORD: Joi.string().min(8).required(),
  OTP_FIXED_CODE: Joi.string()
    .pattern(/^\d{6}$/)
    .allow("")
    .optional()
    .custom((value, helpers) => {
      if (value && process.env.NODE_ENV === "production") {
        return helpers.error("any.invalid");
      }

      return value;
    })
    .messages({
      "any.invalid": "OTP_FIXED_CODE cannot be set in production",
    }),
  CORS_ORIGINS: Joi.string().optional().allow(""),
  SWAGGER_ENABLED: Joi.boolean().truthy("true").falsy("false").default(false),
  PROVISIONING_EXTERNAL: Joi.boolean()
    .truthy("true")
    .falsy("false")
    .default(false),
});
