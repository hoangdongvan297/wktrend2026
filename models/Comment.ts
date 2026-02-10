import mongoose, { Document, Schema } from 'mongoose';

export interface IComment extends Document {
    videoId: string;
    content: string;
    createdAt: Date;
}

const CommentSchema = new Schema<IComment>({
    videoId: {
        type: String,
        required: true,
        index: true,
    },
    content: {
        type: String,
        required: true,
        maxlength: 500,
        validate: {
            validator: function (v: string) {
                // Reject comments containing URLs
                const urlPattern = /(https?:\/\/|www\.|\w+\.\w{2,})/i;
                return !urlPattern.test(v);
            },
            message: 'Comments cannot contain links or URLs'
        }
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

// Index for efficient querying
CommentSchema.index({ videoId: 1, createdAt: -1 });

export default mongoose.models.Comment || mongoose.model<IComment>('Comment', CommentSchema);
