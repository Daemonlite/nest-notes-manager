import { Module } from '@nestjs/common';
import { NotesService } from './notes.service';
import { NotesController } from './notes.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Note, NotesSchema } from './schemas/note.schema';
import { User, UserSchema } from 'src/auth/schemas/user.schemas';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Note.name, schema: NotesSchema },
      { name: User.name, schema: UserSchema },
    ]),
  ],
  controllers: [NotesController],
  providers: [NotesService],
})
export class NotesModule {}
