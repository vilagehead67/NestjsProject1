import { Injectable } from '@nestjs/common';

@Injectable()
export class HelloService {
  getHello(): string {
    return 'Hello Nest JS!';
  }

  getHelloWithName(name: string): string {
    return `Welcome on board ${name}!`;
  }
}
