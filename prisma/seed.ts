import { PrismaClient } from '@prisma/client'
import bcrypt from "bcryptjs"
const prisma = new PrismaClient()

async function main() {
  console.log('--- Cleaning Database ---')
  // Order matters for deletion due to Foreign Keys
  await prisma.statusLog.deleteMany()
  await prisma.assignment.deleteMany()
  await prisma.shipmentItem.deleteMany()
  await prisma.shipment.deleteMany()
  await prisma.vehicle.deleteMany()
  await prisma.driver.deleteMany()
  await prisma.operator.deleteMany()
  await prisma.user.deleteMany()
  await prisma.warehouse.deleteMany()

  console.log('--- Seeding Warehouses ---')
  const kyiv = await prisma.warehouse.create({ data: { name: 'Kyiv Central Hub', city: 'Kyiv', address: '12 Industrial Way' } })
  const warsaw = await prisma.warehouse.create({ data: { name: 'Warsaw Depot', city: 'Warsaw', address: 'Bialostocka 44' } })
  const berlin = await prisma.warehouse.create({ data: { name: 'Berlin Terminal', city: 'Berlin', address: 'Hauptstrasse 1' } })
  const lviv = await prisma.warehouse.create({ data: { name: 'Lviv Branch', city: 'Lviv', address: 'Stepana Bandery 10' } })

  console.log('--- Seeding Staff ---')

  // Inside your main() function:
  const hashedPassword = await bcrypt.hash("password123", 10);

  const admin = await prisma.user.create({
    data: {
      email: "admin@logitrack.pro",
      passwordHash: hashedPassword,
      firstName: "Anhelina",
      lastName: "Bondarenko",
      userType: "Admin", // Update types: Admin, Dispatcher, Driver
      operator: { create: { department: "HQ", level: "Senior" } }
    }
  });

  
  // Create 4 Drivers for different scenarios
  const drivers = await Promise.all([
    // Tier 1: On-site in Kyiv
    prisma.user.create({ 
      data: { 
        email: 'driver1@pro.com', 
        passwordHash: 'simulated_hash', // Added missing field
        firstName: 'Ivan', 
        lastName: 'OnSite', 
        userType: 'Driver', 
        driver: { create: { licenseNumber: 'UA1', expiryDate: new Date('2030-01-01'), status: 'Available' } } 
      } 
    }),
    // Tier 2: Inbound to Kyiv
    prisma.user.create({ 
      data: { 
        email: 'driver2@pro.com', 
        passwordHash: 'simulated_hash', // Added missing field
        firstName: 'Petro', 
        lastName: 'Inbound', 
        userType: 'Driver', 
        driver: { create: { licenseNumber: 'UA2', expiryDate: new Date('2030-01-01'), status: 'On Trip' } } 
      } 
    }),
    // Tier 3: Available in Berlin
    prisma.user.create({ 
      data: { 
        email: 'driver3@pro.com', 
        passwordHash: 'simulated_hash', // Added missing field
        firstName: 'Hans', 
        lastName: 'Remote', 
        userType: 'Driver', 
        driver: { create: { licenseNumber: 'DE3', expiryDate: new Date('2030-01-01'), status: 'Available' } } 
      } 
    }),
    // Tier 4: Busy elsewhere
    prisma.user.create({ 
      data: { 
        email: 'driver4@pro.com', 
        passwordHash: 'simulated_hash', // Added missing field
        firstName: 'Marco', 
        lastName: 'Busy', 
        userType: 'Driver', 
        driver: { create: { licenseNumber: 'PL4', expiryDate: new Date('2030-01-01'), status: 'On Trip' } } 
      } 
    }),
  ])

  console.log('--- Seeding Vehicles ---')
  const vehicles = await Promise.all([
    // Tier 1: In Kyiv Yard
    prisma.vehicle.create({ data: { plateNumber: 'AA-0001-AA', type: 'Semi', capacity: 20000, status: 'Available', warehouseId: kyiv.id } }),
    // Tier 2: In Transit to Kyiv
    prisma.vehicle.create({ data: { plateNumber: 'AA-0002-BB', type: 'Van', capacity: 5000, status: 'In Transit', warehouseId: lviv.id } }),
    // Tier 3: In Berlin
    prisma.vehicle.create({ data: { plateNumber: 'BER-999', type: 'Box Truck', capacity: 10000, status: 'Available', warehouseId: berlin.id } }),
    // Tier 4: Maintenance (Should trigger error if selected)
    prisma.vehicle.create({ data: { plateNumber: 'FIX-ME', type: 'Semi', capacity: 20000, status: 'Maintenance', warehouseId: kyiv.id } }),
  ])

  console.log('--- Seeding Shipments (Scenarios) ---')
  // Scenario A: The Target Shipment (We want to dispatch this from Kyiv -> Warsaw)
  const targetShipment = await prisma.shipment.create({
    data: { 
      status: 'Pending', 
      originId: kyiv.id, 
      destinationId: warsaw.id, 
      estimatedDelivery: new Date(Date.now() + 172800000),
      // ADD THIS BLOCK:
      items: {
        create: [
          { description: 'Heavy Machinery', weight: 4500.0 },
          { description: 'Electronic Parts', weight: 1200.5 }
        ]
      }
    }
  })

  // Scenario B: Active Shipments that create the "Inbound" (Tier 2) status
  // Shipment moving Lviv -> Kyiv (Arriving in 5 hours)
  const inboundShipment = await prisma.shipment.create({
    data: { 
      status: 'In Transit', 
      originId: lviv.id, 
      destinationId: kyiv.id, 
      estimatedDelivery: new Date(Date.now() + 5 * 60 * 60 * 1000) // 5 hours from now
    }
  })

  // Scenario C: Shipment moving Warsaw -> Berlin (Busy driver)
  const remoteShipment = await prisma.shipment.create({
    data: { status: 'In Transit', originId: warsaw.id, destinationId: berlin.id, estimatedDelivery: new Date(Date.now() + 86400000) }
  })

  console.log('--- Connecting Inbound Resources (Tier 2) ---')
  // Assign Inbound Driver and Vehicle to the shipment heading to Kyiv
  await prisma.assignment.create({
    data: {
      shipmentId: inboundShipment.id,
      driverId: drivers[1].id, // Petro Inbound
      vehicleId: vehicles[1].id, // AA-0002-BB
      operatorId: admin.id
    }
  })

  // Assign the Busy Driver elsewhere
  await prisma.assignment.create({
    data: {
      shipmentId: remoteShipment.id,
      driverId: drivers[3].id, // Marco Busy
      vehicleId: vehicles[2].id, // Random truck
      operatorId: admin.id
    }
  })

  console.log('Seed Complete!')
}

main().catch(e => { console.error(e); process.exit(1) }).finally(() => prisma.$disconnect())