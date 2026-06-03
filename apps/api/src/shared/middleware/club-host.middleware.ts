import { Inject, Injectable, NestMiddleware } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { NextFunction, Request, Response } from "express";
import { InjectRepository } from "@nestjs/typeorm";
import type { AppConfig } from "../../config/app.config.js";
import { Repository } from "typeorm";
import { ClubEntity } from "../../clubs/entities/club.entity.js";
import type {
  ClubContext,
  RequestWithClubContext,
} from "../types/club-context.types.js";

const PLATFORM_HOSTS = new Set([
  "localhost",
  "127.0.0.1",
  "app.nasaq.com",
  "nasaq.com",
]);

@Injectable()
export class ClubHostMiddleware implements NestMiddleware {
  constructor(
    @InjectRepository(ClubEntity)
    private readonly clubsRepository: Repository<ClubEntity>,
    @Inject(ConfigService) private readonly configService: ConfigService,
  ) {}

  async use(
    request: Request & RequestWithClubContext,
    _response: Response,
    next: NextFunction,
  ): Promise<void> {
    const devSlugHeader = request.headers["x-club-slug"];
    const devSlug = Array.isArray(devSlugHeader)
      ? devSlugHeader[0]
      : devSlugHeader;

    const appConfig = this.configService.get<AppConfig>("app", { infer: true });

    if (!appConfig?.isProduction && devSlug) {
      await this.attachClubContext(request, devSlug);
      request.isPlatformHost = false;
      next();
      return;
    }

    const hostname = (request.headers.host ?? "").split(":")[0]?.toLowerCase();
    const slug = extractSlugFromHost(hostname);

    if (!slug || PLATFORM_HOSTS.has(hostname)) {
      request.isPlatformHost = true;
      next();
      return;
    }

    await this.attachClubContext(request, slug);
    request.isPlatformHost = false;
    next();
  }

  private async attachClubContext(
    request: Request & RequestWithClubContext,
    slug: string,
  ): Promise<void> {
    const club = await this.clubsRepository.findOne({ where: { slug } });
    if (!club?.databaseName) {
      return;
    }

    const clubContext: ClubContext = {
      clubId: club.id,
      slug: club.slug,
      status: club.status,
      databaseName: club.databaseName,
    };

    request.clubContext = clubContext;
  }
}

export function extractSlugFromHost(hostname: string): string | null {
  if (!hostname) {
    return null;
  }

  if (hostname.endsWith(".localhost")) {
    return hostname.replace(/\.localhost$/, "");
  }

  if (hostname.endsWith(".nasaq.com")) {
    const slug = hostname.replace(/\.nasaq\.com$/, "");
    return slug && slug !== "www" && slug !== "app" ? slug : null;
  }

  return null;
}
