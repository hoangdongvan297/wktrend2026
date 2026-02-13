import mongoose, { Schema, Model, Document } from 'mongoose';

export interface IActivityLog extends Document {
    action: string;
    description: string;
    level: 'info' | 'warning' | 'error' | 'success';
    metadata?: any;
    createdAt: Date;
}

const ActivityLogSchema = new Schema<IActivityLog>(
    {
        action: {
            type: String,
            required: true,
            index: true
        },
        description: {
            type: String,
            required: true
        },
        level: {
            type: String,
            enum: ['info', 'warning', 'error', 'success'],
            default: 'info'
        },
        metadata: {
            type: Schema.Types.Mixed
        }
    },
    {
        timestamps: { createdAt: true, updatedAt: false } // Only createdAt needed
    }
);

// Index for latest logs
ActivityLogSchema.index({ createdAt: -1 });

const ActivityLog: Model<IActivityLog> =
    mongoose.models.ActivityLog ||
    mongoose.model<IActivityLog>('ActivityLog', ActivityLogSchema);

export default ActivityLog;
