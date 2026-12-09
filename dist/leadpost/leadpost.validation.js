import { AppError } from "../middlewares/app-error.js";
export function validateLead(req, _res, next) {
    try {
        const { customerName, mobile, alternateMobile, email, whatsapp, category, service, state, city, pincode, consent, closingDate, interest, } = req.body;
        // Required fields
        if (!customerName?.trim()) {
            throw new AppError("Customer name is required.", 400);
        }
        if (!mobile?.trim()) {
            throw new AppError("Mobile number is required.", 400);
        }
        if (!/^[6-9]\d{9}$/.test(mobile)) {
            throw new AppError("Invalid Indian mobile number.", 400);
        }
        if (alternateMobile &&
            !/^[6-9]\d{9}$/.test(alternateMobile)) {
            throw new AppError("Invalid alternate mobile number.", 400);
        }
        if (whatsapp &&
            !/^[6-9]\d{9}$/.test(whatsapp)) {
            throw new AppError("Invalid WhatsApp number.", 400);
        }
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            throw new AppError("Invalid email address.", 400);
        }
        if (!category?.trim()) {
            throw new AppError("Lead category is required.", 400);
        }
        if (!service?.trim()) {
            throw new AppError("Service requirement is required.", 400);
        }
        if (!state?.trim()) {
            throw new AppError("State is required.", 400);
        }
        if (!city?.trim()) {
            throw new AppError("City is required.", 400);
        }
        if (pincode &&
            !/^\d{6}$/.test(pincode)) {
            throw new AppError("Invalid PIN code.", 400);
        }
        // Consent validation
        if (consent !== "true") {
            throw new AppError("Customer information consent is required.", 400);
        }
        // Interest validation
        const allowedInterests = ["Hot", "Warm", "Cold"];
        if (interest &&
            !allowedInterests.includes(interest)) {
            throw new AppError("Invalid interest level.", 400);
        }
        // Closing date validation
        if (closingDate) {
            const parsedDate = new Date(`${closingDate}T00:00:00.000Z`);
            if (Number.isNaN(parsedDate.getTime()) ||
                parsedDate.toISOString().slice(0, 10) !== closingDate) {
                throw new AppError("Invalid closing date.", 400);
            }
        }
        next();
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=leadpost.validation.js.map