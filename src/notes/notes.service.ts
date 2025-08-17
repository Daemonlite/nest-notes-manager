import { CreateNoteDto } from './dtos/createNote.dto';
import { UpdateNoteDto, updateNoteStatusDto } from './dtos/updateNote.dto';
import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { Model } from 'mongoose';
import { Note } from './schemas/note.schema';
import { InjectModel } from '@nestjs/mongoose';
import { User } from 'src/auth/schemas/user.schemas';
import { NoteStatus } from './schemas/note.schema';

@Injectable()
export class NotesService {
  constructor(
    @InjectModel(Note.name) private noteModel: Model<Note>,
    @InjectModel(User.name) private userModel: Model<User>,
  ) {}

  async getAllNotes() {
    const notes = await this.noteModel.find();
    return notes;
  }

  async getUserNotes(userId: string) {
    const notes = await this.noteModel.find({ userId });
    return notes;
  }

  async getNoteById(noteId: string) {
    try {
      const note = await this.noteModel.findById(noteId).populate({
        path: 'userId',
        select: 'id name',
      });

      if (!note) {
        throw new NotFoundException('Note not found');
      }

      return note;
    } catch (error) {
      Logger.error(error);
      throw new InternalServerErrorException(
        'An error occurred while fetching the note',
      );
    }
  }

  async createNote(noteData: CreateNoteDto) {
    const { title, description, userId } = noteData;

    const userExists = await this.userModel.findById(userId);

    if (!userExists) {
      throw new NotFoundException('User not found');
    }

    const newNote = await this.noteModel.create({
      title,
      description,
      userId,
    });
    return newNote;
  }

  async updateNote(noteId: string, noteData: UpdateNoteDto) {
    const note = await this.noteModel.findById(noteId);

    if (!note) {
      throw new NotFoundException('Note not found');
    }

    const updatedNote = await this.noteModel.findByIdAndUpdate(
      noteId,
      noteData,
      { new: true },
    );
    return updatedNote;
  }

  async updateNoteStatus(noteId: string, noteData: updateNoteStatusDto) {
    const { status } = noteData;
    const note = await this.noteModel.findById(noteId);

    if (!note) {
      throw new NotFoundException('Note not found');
    }

    if (!Object.values(NoteStatus).includes(status as NoteStatus)) {
      throw new BadRequestException('Invalid note status');
    }

    const updatedNote = await this.noteModel.findByIdAndUpdate(
      noteId,
      noteData,
      { new: true },
    );
    return updatedNote;
  }

  async deleteNote(noteId: string) {
    const deletedNote = await this.noteModel.findByIdAndDelete(noteId);
    if (!deletedNote) {
      throw new NotFoundException('Note not found');
    }
    return deletedNote;
  }
}
