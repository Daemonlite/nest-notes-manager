import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document } from 'mongoose';

export enum NoteStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  ARCHIVED = 'archived',
}

@Schema({ timestamps: true }) // Enable automatic timestamps
export class Note extends Document {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  description: string;

  @Prop({
    required: false,
    default: NoteStatus.PENDING,
    enum: NoteStatus,
  })
  status: NoteStatus;

  @Prop({ required: true })
  userId: mongoose.Schema.Types.ObjectId;
}

export const NotesSchema = SchemaFactory.createForClass(Note);
