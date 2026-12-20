import { getCacheStats } from '../lib/cache';
import { verifyArtist } from '../lib/providers/artist.provider';
import { fetchTaxRate } from '../lib/providers/taxRate.provider';
import { verifyVenue } from '../lib/providers/venue.provider';
import { getOracleAddress, signTaxData } from '../lib/signer';
import { getAvailableRegions } from '../lib/validation';
import type {
  ArtistVerificationDataDAO,
  CacheStatsDAO,
  OracleInfoDAO,
  RegionsListDAO,
  TaxRateDataDAO,
  VenueVerificationDataDAO,
} from '../entity/oracle.dao';
import type { VerifyArtistDTO, VerifyVenueDTO } from '../entity/oracle.dto';
import { oracleRepository } from '../repository/oracle.repository';

export class OracleService {
  async getTaxRate(region: string): Promise<TaxRateDataDAO> {
    try {
      const taxRatePercentage = await fetchTaxRate(region);
      // Convert to basis points (7.5% -> 750) for blockchain compatibility
      const taxRate = Math.round(taxRatePercentage * 100);
      const timestamp = Math.floor(Date.now() / 1000);

      const payload = {
        taxRate,
        region,
        timestamp,
      };

      const signature = await signTaxData(payload);

      await oracleRepository.createLog({
        requestType: 'TAX_RATE',
        parameters: { region },
        region,
        result: 'SUCCESS',
        responseData: { taxRate, timestamp },
        signature,
        timestamp: new Date(),
      });

      return {
        ...payload,
        signature,
      };
    } catch (error) {
      await oracleRepository.createLog({
        requestType: 'TAX_RATE',
        parameters: { region },
        region,
        result: 'FAILURE',
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date(),
      });

      throw error;
    }
  }

  async getAvailableRegions(): Promise<RegionsListDAO> {
    return {
      regions: getAvailableRegions(),
    };
  }

  async verifyVenue(dto: VerifyVenueDTO): Promise<VenueVerificationDataDAO> {
    try {
      const result = await verifyVenue(dto.venueName, dto.location);

      await oracleRepository.createLog({
        requestType: 'VENUE_VERIFICATION',
        parameters: { venueName: dto.venueName, location: dto.location },
        result: result.verified ? 'SUCCESS' : 'FAILURE',
        responseData: result as unknown as Record<string, unknown>,
        timestamp: new Date(),
      });

      return result;
    } catch (error) {
      await oracleRepository.createLog({
        requestType: 'VENUE_VERIFICATION',
        parameters: { venueName: dto.venueName, location: dto.location },
        result: 'FAILURE',
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date(),
      });

      throw error;
    }
  }

  async verifyArtist(dto: VerifyArtistDTO): Promise<ArtistVerificationDataDAO> {
    try {
      const result = await verifyArtist(dto.artistName);

      await oracleRepository.createLog({
        requestType: 'ARTIST_VERIFICATION',
        parameters: { artistName: dto.artistName },
        result: result.verified ? 'SUCCESS' : 'FAILURE',
        responseData: result as unknown as Record<string, unknown>,
        timestamp: new Date(),
      });

      return result;
    } catch (error) {
      await oracleRepository.createLog({
        requestType: 'ARTIST_VERIFICATION',
        parameters: { artistName: dto.artistName },
        result: 'FAILURE',
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date(),
      });

      throw error;
    }
  }

  getOracleInfo(): OracleInfoDAO {
    return {
      service: 'Oracle Service',
      version: '1.0.0',
      status: 'running',
      oracleAddress: getOracleAddress(),
      endpoints: {
        taxRate: '/api/oracle/tax-rate?region=DKI_Jakarta',
        taxRateRegions: '/api/oracle/tax-rate/regions',
        verifyVenue: '/api/oracle/verify-venue (POST)',
        verifyArtist: '/api/oracle/verify-artist (POST)',
        health: '/health',
        stats: '/api/oracle/stats',
      },
    };
  }

  getCacheStats(): CacheStatsDAO {
    const stats = getCacheStats();
    return {
      cache: {
        keys: stats.keys,
        hits: stats.hits,
        misses: stats.misses,
        hitRate: stats.hits / (stats.hits + stats.misses) || 0,
      },
      uptime: process.uptime(),
    };
  }
}

export const oracleService = new OracleService();
