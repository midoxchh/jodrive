import { z } from 'zod';
const baseDriverSchema = z.object({
    fullName: z.string().min(2).max(100),
    phone: z.string().min(6).max(25),
    email: z.string().email(),
    password: z.string().min(8).max(100),
    nationalIdCardNumber: z.string().min(4).max(40),
    address: z.string().min(3).max(255),
    dateOfBirth: z.string().min(8).max(30),
    driverType: z.enum(['with_car', 'without_car']),
    notes: z.string().max(500).optional().default(''),
    carBrand: z.string().optional().default(''),
    carModel: z.string().optional().default(''),
    carYear: z.string().optional().default(''),
    carPlateNumber: z.string().optional().default(''),
    carColor: z.string().optional().default('')
});
export const driverSignupSchema = baseDriverSchema.superRefine((value, ctx) => {
    if (value.driverType === 'with_car') {
        const fields = [
            ['carBrand', value.carBrand],
            ['carModel', value.carModel],
            ['carYear', value.carYear],
            ['carPlateNumber', value.carPlateNumber],
            ['carColor', value.carColor]
        ];
        for (const [fieldName, fieldValue] of fields) {
            if (!fieldValue || fieldValue.trim().length < 1) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: 'Vehicle information is required for drivers with car.',
                    path: [fieldName]
                });
            }
        }
    }
});
export const customerSignupSchema = z.object({
    fullName: z.string().min(2).max(100),
    phone: z.string().min(6).max(25),
    password: z.string().min(8).max(100),
    idCardNumber: z.string().min(4).max(40)
});
export const loginSchema = z.object({
    role: z.enum(['admin', 'driver', 'customer']),
    identifier: z.string().min(3).max(120),
    password: z.string().min(8).max(100)
});
export const serviceRequestSchema = z.object({
    customerName: z.string().min(2).max(100),
    phone: z.string().min(6).max(25),
    pickupLocation: z.string().min(2).max(200),
    destination: z.string().min(2).max(200),
    dateTime: z.string().min(4).max(50),
    preferredDriverType: z.enum(['with_car', 'without_car']),
    additionalNotes: z.string().max(500).optional().default('')
});
export const driverStatusUpdateSchema = z.object({
    verificationNotes: z.string().max(500).optional().default('')
});
