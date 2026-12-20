import { createRoute, OpenAPIHono } from "@hono/zod-openapi";
import {
  CommonResponses,
  errorResponse,
  successResponse,
} from "../../../core/response";
import { validationHook } from "../../../lib/validation";
import {
  ArtistVerificationApiResponseSchema,
  CacheStatsApiResponseSchema,
  OracleInfoApiResponseSchema,
  RegionsListApiResponseSchema,
  TaxRateApiResponseSchema,
  VenueVerificationApiResponseSchema,
} from "../entity/oracle.dao";
import {
  TaxRateQuerySchema,
  VerifyArtistSchema,
  VerifyVenueSchema,
} from "../entity/oracle.dto";
import {
  validateArtistName,
  validateLocation,
  validateRegion,
  validateVenueName,
} from "../lib/validation";
import { oracleService } from "../service/oracle.service";

const oracleInfoRoute = createRoute({
  method: "get",
  path: "/info",
  tags: ["Oracle"],
  responses: {
    200: {
      content: { "application/json": { schema: OracleInfoApiResponseSchema } },
      description: "Oracle service information",
    },
  },
});

const taxRateRoute = createRoute({
  method: "get",
  path: "/tax-rate",
  tags: ["Oracle"],
  request: {
    query: TaxRateQuerySchema,
  },
  responses: {
    200: {
      content: { "application/json": { schema: TaxRateApiResponseSchema } },
      description: "Signed tax rate data",
    },
    400: CommonResponses.BadRequest,
    500: CommonResponses.InternalServerError,
  },
});

const regionsRoute = createRoute({
  method: "get",
  path: "/tax-rate/regions",
  tags: ["Oracle"],
  responses: {
    200: {
      content: { "application/json": { schema: RegionsListApiResponseSchema } },
      description: "List of available regions",
    },
  },
});

const verifyVenueRoute = createRoute({
  method: "post",
  path: "/verify-venue",
  tags: ["Oracle"],
  request: {
    body: { content: { "application/json": { schema: VerifyVenueSchema } } },
  },
  responses: {
    200: {
      content: {
        "application/json": { schema: VenueVerificationApiResponseSchema },
      },
      description: "Venue verification result",
    },
    400: CommonResponses.BadRequest,
    500: CommonResponses.InternalServerError,
  },
});

const verifyArtistRoute = createRoute({
  method: "post",
  path: "/verify-artist",
  tags: ["Oracle"],
  request: {
    body: { content: { "application/json": { schema: VerifyArtistSchema } } },
  },
  responses: {
    200: {
      content: {
        "application/json": { schema: ArtistVerificationApiResponseSchema },
      },
      description: "Artist verification result",
    },
    400: CommonResponses.BadRequest,
    500: CommonResponses.InternalServerError,
  },
});

const statsRoute = createRoute({
  method: "get",
  path: "/stats",
  tags: ["Oracle"],
  responses: {
    200: {
      content: { "application/json": { schema: CacheStatsApiResponseSchema } },
      description: "Cache statistics and uptime",
    },
  },
});

const app = new OpenAPIHono({ defaultHook: validationHook });

app.openapi(oracleInfoRoute, (c) => {
  const info = oracleService.getOracleInfo();
  return c.json(successResponse(info), 200);
});

app.openapi(taxRateRoute, async (c) => {
  const { region } = c.req.valid("query");

  if (!validateRegion(region)) {
    return c.json(errorResponse("Invalid or missing region parameter"), 400);
  }

  try {
    const data = await oracleService.getTaxRate(region);
    return c.json(successResponse(data), 200);
  } catch (error) {
    console.error("[Tax Rate Endpoint] Error:", error);
    return c.json(errorResponse("Failed to fetch tax rate"), 500);
  }
});

app.openapi(regionsRoute, async (c) => {
  const regions = await oracleService.getAvailableRegions();
  return c.json(successResponse(regions), 200);
});

app.openapi(verifyVenueRoute, async (c) => {
  const dto = c.req.valid("json");

  if (!validateVenueName(dto.venueName) || !validateLocation(dto.location)) {
    return c.json(errorResponse("Invalid venue name or location"), 400);
  }

  try {
    const data = await oracleService.verifyVenue(dto);
    return c.json(successResponse(data), 200);
  } catch (error) {
    console.error("[Verify Venue Endpoint] Error:", error);
    return c.json(errorResponse("Venue verification failed"), 500);
  }
});

app.openapi(verifyArtistRoute, async (c) => {
  const dto = c.req.valid("json");

  if (!validateArtistName(dto.artistName)) {
    return c.json(errorResponse("Invalid artist name"), 400);
  }

  try {
    const data = await oracleService.verifyArtist(dto);
    return c.json(successResponse(data), 200);
  } catch (error) {
    console.error("[Verify Artist Endpoint] Error:", error);
    return c.json(errorResponse("Artist verification failed"), 500);
  }
});

app.openapi(statsRoute, (c) => {
  const stats = oracleService.getCacheStats();
  return c.json(successResponse(stats), 200);
});

export default app;

