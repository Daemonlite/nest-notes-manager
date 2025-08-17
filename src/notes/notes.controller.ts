import {
  Controller,
  UseGuards,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
} from '@nestjs/common';
import { NotesService } from './notes.service';
import * as authGuard from 'src/auth/guards/auth.guard';
import { CreateNoteDto } from './dtos/createNote.dto';
import { UpdateNoteDto, updateNoteStatusDto } from './dtos/updateNote.dto';

@UseGuards(authGuard.AuthGuard)
@Controller('notes')
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  @Get()
  async getAllNotes() {
    return this.notesService.getAllNotes();
  }

  @Get('usernotes/:id')
  async getUserNotes(@Param('id') userId: string) {
    // Get userId from authenticated user (handled by AuthGuard)
    return this.notesService.getUserNotes(userId);
  }

  @Get(':noteId')
  async getNoteById(@Param('noteId') noteId: string) {
    return this.notesService.getNoteById(noteId);
  }

  @Post('create')
  async createNote(@Body() noteData: CreateNoteDto) {
    return this.notesService.createNote(noteData);
  }

  @Patch(':noteId')
  async updateNote(
    @Param('noteId') noteId: string,
    @Body() noteData: UpdateNoteDto,
  ) {
    return this.notesService.updateNote(noteId, noteData);
  }

  @Patch(':noteId/status')
  async updateNoteStatus(
    @Param('noteId') noteId: string,
    @Body() noteData: updateNoteStatusDto,
  ) {
    return this.notesService.updateNoteStatus(noteId, noteData);
  }

  @Delete(':noteId')
  async deleteNote(@Param('noteId') noteId: string) {
    return this.notesService.deleteNote(noteId);
  }
}
