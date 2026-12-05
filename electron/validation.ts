import { z } from 'zod'

const text = (max: number) => z.string().trim().max(max)
const positiveId = z.number().int().positive()

export const categoryListSchema = z.object({ search: text(100).optional().default('') })
export const categoryInputSchema = z.object({ name: z.string().trim().min(1).max(60), description: text(300).default('') })
export const categoryUpdateSchema = categoryInputSchema.extend({ id: positiveId })
export const categoryDeleteSchema = z.object({ id: positiveId })

export const productListSchema = z.object({
  search: text(100).optional().default(''),
  categoryId: positiveId.optional(),
  stockStatus: z.enum(['all', 'low', 'in-stock']).optional().default('all'),
})
const productFields = z.object({
  name: z.string().trim().min(1).max(120),
  sku: z.string().trim().min(1).max(40),
  barcode: text(80).default(''),
  description: text(500).default(''),
  categoryId: positiveId,
  sellingPrice: z.number().finite().min(0).max(10000000),
  gstRate: z.union([z.literal(0), z.literal(5), z.literal(18), z.literal(40)]),
  unit: z.enum(['kg', 'gram', 'litre', 'ml', 'piece', 'packet', 'box', 'dozen']),
  stockQuantity: z.number().finite().min(0).max(100000000),
  lowStockThreshold: z.number().finite().min(0).max(100000000),
  isActive: z.boolean().optional().default(true),
})
export const productInputSchema = productFields
export const productUpdateSchema = productFields.extend({ id: positiveId })
export const productDeleteSchema = z.object({ id: positiveId })
