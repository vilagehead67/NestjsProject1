import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { RolesGuard } from './dto/guards/roles-guard';
import { jwtStrategy } from './strategies/jwt.strategy';
import { EventsModule } from 'src/events/events.module';
import { MailModule } from 'src/mail/mail.module';

@Module({
  imports: [
    //this will make thge user repository  available for injection
    //available for the current
    //scope
    TypeOrmModule.forFeature([User]),
    //passport module
    PassportModule,
    // mail module
    //importing mail module to use mail service in auth service
    //for sending verification and password reset emails
    //whenever required
    //like during registration or password reset request
    //this allows us to keep the mail related logic separate
    //and reusable across different modules
    //promotes modularity and separation of concerns
    //by encapsulating mail functionality within its own module
    //and making it available for injection where needed
    //without tightly coupling mail logic with auth logic
    //enhances maintainability and scalability of the application
    //as mail functionality can evolve independently
    //while still being accessible to auth module
    MailModule,
    //Configure JWT
    JwtModule.register({}),
    EventsModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, jwtStrategy, RolesGuard], // we are going to implement jwt strategy and role guard
  exports: [AuthService, RolesGuard],
})
export class AuthModule {}
