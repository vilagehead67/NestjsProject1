import { Controller, Get, Param, Query } from '@nestjs/common';
import { HelloService } from './hello.service';

// express ->
// server.js -> routes, controllers, services
// routes A-> controllers A-> services A
// controllers A-> services A
// services A-> db
// services A-> business logic, db

// localhost:3000/hello

@Controller('hello')
export class HelloController {
  //  Dependency injection

  constructor(private readonly helloService: HelloService) {}

  @Get('first-route')
  getHello(): string {
    return this.helloService.getHello();
  }

  @Get('user/:name')
  getHelloWithName(@Param('name') name: string): string {
    return this.helloService.getHelloWithName(name);
  }

  // hello/query? name=john
  @Get('query')
  getHellowWithQuery(@Query('name') name: string): string {
    return this.helloService.getHelloWithName(name);
  }
}
