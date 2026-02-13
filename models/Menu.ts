import mongoose, { Schema, Document } from 'mongoose';

export interface IMenuItem {
    label: string;
    href: string;
    icon?: string;
    color?: string;
    target?: '_blank' | '_self';
    children?: IMenuItem[];
}

export interface IMenu extends Document {
    name: string;
    location: 'header' | 'footer' | 'sidebar' | 'custom';
    items: IMenuItem[];
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const MenuItemSchema = new Schema<IMenuItem>({
    label: { type: String, required: true },
    href: { type: String, required: true },
    icon: { type: String },
    color: { type: String },
    target: { type: String, enum: ['_blank', '_self'], default: '_self' },
});

// Recursive children for deep menus
MenuItemSchema.add({
    children: [MenuItemSchema]
});

const MenuSchema = new Schema<IMenu>(
    {
        name: { type: String, required: true, unique: true },
        location: {
            type: String,
            enum: ['header', 'footer', 'sidebar', 'custom'],
            required: true
        },
        items: [MenuItemSchema],
        isActive: { type: Boolean, default: true },
    },
    {
        timestamps: true,
    }
);

export default mongoose.models.Menu || mongoose.model<IMenu>('Menu', MenuSchema);
