import {
  Injectable,
  type NestInterceptor,
  type ExecutionContext,
  type CallHandler,
} from '@nestjs/common';
import type { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import * as JSONBig from 'json-bigint';

@Injectable()
export class BigintInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    if (context.getType() !== 'http') {
      return next.handle();
    }
    return next.handle().pipe(
      map((data) => {
        if (!data) {
          return data;
        }
        try {
          return JSONBig({ storeAsString: true }).parse(
            JSONBig.stringify(data),
          );
        } catch (err) {
          const error = new Error('Failed to parse JSON-Bigint');
          // @ts-expect-error no-original-field
          error.original = err;
          throw error;
        }
      }),
    );
  }
}
