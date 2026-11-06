import 'dotenv/config'
import mongoose from 'mongoose'

if (!process.env.MONGODB_URI) {
  console.error('MONGODB_URI is not set')
  process.exitCode = 1
} else {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    })
    console.log('MongoDB connection successful')
    } catch (error) {
      console.error({
        name: error.name,
        code: error.code,
        message: error.message,
        cause: error.cause?.message,
    })
    console.dir(error.reason, { depth: 4 })
    process.exitCode = 1
  } finally {
    await mongoose.disconnect()
  }
}
