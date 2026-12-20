/**
 * Generates a seat ID from a sequential seat number (0-indexed).
 * Uses 20 seats per row: A1-A20, B1-B20, ... Z1-Z20, AA1-AA20, etc.
 *
 * @param seatIndex - 0-based seat index (0 = A1, 19 = A20, 20 = B1, etc.)
 * @returns Seat ID (e.g., "A1", "Z20", "AA15")
 *
 * @example
 * getSeatIdFromIndex(0)   // "A1"
 * getSeatIdFromIndex(19)  // "A20"
 * getSeatIdFromIndex(20)  // "B1"
 * getSeatIdFromIndex(519) // "Z20"
 * getSeatIdFromIndex(520) // "AA1"
 */
export function getSeatIdFromIndex(seatIndex: number): string {
  const SEATS_PER_ROW = 20;
  const rowIndex = Math.floor(seatIndex / SEATS_PER_ROW);
  const seatNumber = (seatIndex % SEATS_PER_ROW) + 1;

  // Generate row label: A, B, ..., Z, AA, AB, ..., AZ, BA, ...
  let rowLabel = '';
  let tempRowIndex = rowIndex;

  do {
    rowLabel = String.fromCharCode(65 + (tempRowIndex % 26)) + rowLabel;
    tempRowIndex = Math.floor(tempRowIndex / 26) - 1;
  } while (tempRowIndex >= 0);

  return `${rowLabel}${seatNumber}`;
}

/**
 * Generates an array of seat IDs for a tier with the given capacity.
 * Seats are generated sequentially: A1, A2, ..., A20, B1, B2, etc.
 *
 * @param maxCapacity - Maximum number of seats to generate
 * @returns Array of seat IDs in sequential order
 *
 * @example
 * generateSeatsForTier(5)   // ["A1", "A2", "A3", "A4", "A5"]
 * generateSeatsForTier(25)  // ["A1", ..., "A20", "B1", ..., "B5"]
 */
export function generateSeatsForTier(maxCapacity: number): string[] {
  const seats: string[] = [];
  for (let i = 0; i < maxCapacity; i++) {
    seats.push(getSeatIdFromIndex(i));
  }
  return seats;
}

/**
 * Extracts the row label from a seat ID.
 *
 * @param seatId - Seat ID (e.g., "A1", "AA23", "Z100")
 * @returns Row label (e.g., "A", "AA", "Z")
 *
 * @example
 * extractSeatRow("A1")   // "A"
 * extractSeatRow("AA23") // "AA"
 * extractSeatRow("Z100") // "Z"
 */
export function extractSeatRow(seatId: string): string {
  return seatId.match(/^([A-Z]+)/)?.[1] || '';
}

/**
 * Extracts the seat number from a seat ID.
 *
 * @param seatId - Seat ID (e.g., "A1", "AA23", "Z100")
 * @returns Seat number (e.g., "1", "23", "100")
 *
 * @example
 * extractSeatNumber("A1")   // "1"
 * extractSeatNumber("AA23") // "23"
 * extractSeatNumber("Z100") // "100"
 */
export function extractSeatNumber(seatId: string): string {
  return seatId.match(/(\d+)$/)?.[1] || '';
}
