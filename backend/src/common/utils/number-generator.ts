import { PrismaService } from '../../database/prisma.service';

/**
 * Extracts an abbreviation from the business name (nombre_negocio).
 * Takes the first letter of each word (max 4), uppercase, no accents.
 * e.g. "TechFix Reparaciones" → "TFR"
 */
export async function getBusinessAbbrev(prisma: PrismaService, empresaId: string): Promise<string> {
  const info = await prisma.businessInfo.findUnique({
    where: { empresa_id: empresaId },
    select: { nombre_negocio: true },
  });
  const name = info?.nombre_negocio || 'NEG';
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 4)
    .map((w) => w[0].toUpperCase())
    .join('')
    .slice(0, 4);
}

/**
 * Generates a sequential number using a PostgreSQL sequence.
 * Format: {PREFIX}-{ABBREV}-{SEQ}
 * e.g. REP-TFR-01, PRES-TFR-01, VTA-TFR-01
 */
export async function generateSequentialNumber(
  prisma: PrismaService,
  empresaId: string,
  prefix: string,
): Promise<string> {
  const abbrev = await getBusinessAbbrev(prisma, empresaId);
  const seqName = `${prefix.toLowerCase()}_seq_${empresaId}`.replace(/-/g, '_');

  await prisma.$executeRawUnsafe(
    `CREATE SEQUENCE IF NOT EXISTS "${seqName}" START WITH 1`,
  );

  const result = await prisma.$queryRawUnsafe<{ nextval: bigint }[]>(
    `SELECT nextval('${seqName}') AS nextval`,
  );

  const sequence = Number(result[0].nextval);
  return `${prefix}-${abbrev}-${sequence.toString().padStart(2, '0')}`;
}
