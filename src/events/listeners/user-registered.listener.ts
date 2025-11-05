import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import type { UserRegisteredEvent } from '../user-events.service';

//event listeners => respond to the event emitted by eventEmitter
@Injectable()
export class UserRegisteredListener {
  private readonly logger = new Logger(UserRegisteredListener.name);
  @OnEvent('user.registered')
  handleUserRegisteredEvent(event: UserRegisteredEvent): void {
    const { user, timeStamp } = event;

    //real app -> you will mainly do action here
    // send a verify email to customers
    this.logger.log(
      `Welcome, ${user.email}! Your account has been created at ${timeStamp.toISOString()}`,
    );
  }
}
