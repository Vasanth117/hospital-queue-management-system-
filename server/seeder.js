const fs = require('fs');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load env vars
dotenv.config({ path: './.env' });

// Load models
const User = require('./models/User');
const Doctor = require('./models/Doctor');

// Connect to DB
mongoose.connect(process.env.MONGO_URI);

// Import into DB
const importData = async () => {
  try {
    // 1. Create ADMIN
    const adminExists = await User.findOne({ email: 'admin@healqueue.com' });
    if (!adminExists) {
        await User.create({
            name: 'Main Admin',
            email: 'admin@healqueue.com',
            password: 'password123',
            role: 'admin',
            phone: '9999999999',
            ageGroup: 'adult'
        });
        console.log('✅ Admin Created: admin@healqueue.com / password123');
    } else {
        console.log('ℹ️ Admin already exists.');
    }

    // 2. Create Core DOCTORS Roster
    const doctorList = [
        { name: 'Dr. Vikram Sharma', email: 'general@healqueue.com', specialization: 'General Physician', dept: 'General', phone: '8888888881' },
        { name: 'Dr. Ananya Reddy', email: 'cardiology@healqueue.com', specialization: 'Cardiology', dept: 'Cardiology', phone: '8888888882' },
        { name: 'Dr. Sameer Kapoor', email: 'ent@healqueue.com', specialization: 'Otolaryngology', dept: 'ENT', phone: '8888888883' },
        { name: 'Dr. Rajiv Nair', email: 'orthopedics@healqueue.com', specialization: 'Orthopedics', dept: 'Orthopedics', phone: '8888888884' },
        { name: 'Dr. Meera Gupta', email: 'pediatrics@healqueue.com', specialization: 'Pediatrician', dept: 'Pediatrics', phone: '8888888885' }
    ];

    for (const doc of doctorList) {
        let doctorUser = await User.findOne({ email: doc.email });
        if (!doctorUser) {
            doctorUser = await User.create({
                name: doc.name,
                email: doc.email,
                password: 'password123',
                role: 'doctor',
                phone: doc.phone,
                ageGroup: 'adult'
            });
            console.log(`✅ Doctor User Created: ${doc.email}`);
        }

        const doctorProfile = await Doctor.findOne({ user: doctorUser._id });
        if (!doctorProfile) {
            await Doctor.create({
                user: doctorUser._id,
                name: doc.name,
                specialization: doc.specialization,
                department: doc.dept,
                status: 'active'
            });
            console.log(`✅ Doctor Profile Linked: ${doc.name} [${doc.dept}]`);
        }
    }

    console.log('--- Data Imported Successfully ---');
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

// Delete data
const deleteData = async () => {
  try {
    await User.deleteMany();
    await Doctor.deleteMany();
    console.log('--- Data Destroyed ---');
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

if (process.argv[2] === '-i') {
  importData();
} else if (process.argv[2] === '-d') {
  deleteData();
} else {
    console.log('Usage: node seeder.js -i (import) or -d (delete)');
    process.exit();
}
