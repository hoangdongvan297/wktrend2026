import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IBillionaire extends Document {
    rank: number;
    name: string;
    netWorth: string;
    change: string;
    age: string;
    source: string;
    country: string;
    image?: string;
    lastUpdated: Date;
}

const BillionaireSchema: Schema = new Schema({
    rank: { type: Number, required: true, index: true },
    name: { type: String, required: true, index: true },
    netWorth: { type: String, required: true },
    change: { type: String, required: true },
    age: { type: String, required: true },
    source: { type: String, required: true },
    country: { type: String, required: true, index: true },
    image: { type: String },
    lastUpdated: { type: Date, default: Date.now },
}, {
    timestamps: true
});

// Ensure unique entries by name (optional, but good for stability)
BillionaireSchema.index({ name: 1 }, { unique: true });

const Billionaire: Model<IBillionaire> = mongoose.models.Billionaire || mongoose.model<IBillionaire>('Billionaire', BillionaireSchema);

export default Billionaire;
