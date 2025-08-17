import { PartialType } from '@nestjs/mapped-types';
import { Note } from '../schemas/note.schema';
import { IsString } from 'class-validator';

export class UpdateNoteDto extends PartialType(Note) {
  @IsString()
  title: string;

  @IsString()
  description: string;
}

export class updateNoteStatusDto {
  @IsString()
  status: string;
}
