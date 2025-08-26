import 'koa';

declare module 'koa' {
  interface Request {
    body: object;
    files?: any;
    rawBody?: any;
  }
}
