import mongoose, { Schema, Document } from 'mongoose';

export interface IVariant {
  _id?: mongoose.Types.ObjectId;
  name: string;
  sellingPrice: number;
  costPrice?: number;
  quantity: number;
  properties?: Record<string, string>;
}

export interface IItem extends Document {
  name: string;
  brand?: string;
  category?: string;
  productCode?: string;
  branchId: string;
  variants: IVariant[];
}

const VariantSchema = new Schema<IVariant>({
  name: { type: String, required: true },
  sellingPrice: { type: Number, required: true },
  costPrice: { type: Number },
  quantity: { type: Number, required: true, default: 0 },
  properties: { type: Schema.Types.Mixed, default: {} }
}, { _id: true });

const ItemSchema = new Schema<IItem>({
  name: { type: String, required: true, index: true },
  brand: { type: String },
  category: { type: String },
  productCode: { type: String, index: true },
  branchId: { type: String, required: true, index: true },
  variants: { type: [VariantSchema], default: [] }
}, { timestamps: true });

export default mongoose.model<IItem>('Item', ItemSchema);
