// src/lib/db.ts
import { PrismaClient } from '@prisma/client'
import { PrismaMsSql } from '@prisma/adapter-mssql'
import { connect } from 'tedious'

const globalForPrisma = global as unknown as { prisma: PrismaClient }

const connectionString = process.env.DATABASE_URL || ""

// Helper to create the client with the new adapter
const createPrismaClient = () => {
  // For migrations/local dev, if you just want it to work simply:
  return new PrismaClient({
    datasourceUrl: connectionString
  })
}

export const db = globalForPrisma.prisma || createPrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db