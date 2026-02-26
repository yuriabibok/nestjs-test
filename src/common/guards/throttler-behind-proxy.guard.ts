/**
 * CONCEPT: Extending a built-in guard
 *
 * When behind a reverse proxy (nginx, etc.), the client IP is in
 * X-Forwarded-For header, not req.ip. This guard overrides the
 * default ThrottlerGuard to extract the correct IP.
 */
import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

@Injectable()
export class ThrottlerBehindProxyGuard extends ThrottlerGuard {
  protected async getTracker(req: Record<string, unknown>): Promise<string> {
    return (req['ips'] as string[])?.length
      ? (req['ips'] as string[])[0]
      : (req['ip'] as string);
  }
}
