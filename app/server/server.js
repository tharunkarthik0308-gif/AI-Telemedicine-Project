const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");
require("dotenv").config();

const User = require("./models/User");
const ScanReport = require("./models/ScanReport");
const bcrypt = require("bcryptjs");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "http://localhost:3000",
        methods: ["GET", "POST"]
    }
});
const multer = require("multer");

const Appointment = require("./models/Appointment");
const Patient = require("./models/Patient");
const Report = require("./models/Report");

app.use(cors());
app.use(express.json());

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "uploads/reports");
    },

    filename: function (req, file, cb) {
        cb(
            null,
            Date.now() + "-" + file.originalname
        );
    },
});

const upload = multer({
    storage: storage,
});

app.use(
    "/reports",
    express.static("uploads/reports")
);

app.get("/", (req, res) => {
    res.json({
        message: "AI Pulse Backend Running Successfully 🚀",
    });
});

// REGISTER
app.post("/register", async (req, res) => {
    try {
        const { name, email, password, role, specialization, hospital } =
            req.body;

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.json({
                success: false,
                message: "User already exists",
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = new User({
            name,
            email,
            password: hashedPassword,
            role,
            specialization,
            hospital,
        });

        await user.save();

        res.json({
            success: true,
            message: "Registration successful",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
});

// LOGIN
app.post("/login", async (req, res) => {
    console.log("LOGIN HIT", req.body);

    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.json({
                success: false,
                message: "User not found",
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.json({
                success: false,
                message: "Invalid password",
            });
        }

        res.json({
            success: true,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
                specialization: user.specialization,
                hospital: user.hospital,
            },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
});

// PATIENTS
app.get("/patients", async (req, res) => {
    try {
        const patients = await Patient.find();

        res.json({
            success: true,
            patients,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
});

app.get("/patient-reports/:email", async (req, res) => {
    try {
        const reports = await Report.find({
            patientEmail: req.params.email,
        }).sort({ createdAt: -1 });

        res.json({
            success: true,
            reports,
        });
    } catch (error) {
        console.log(error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch reports",
        });
    }
});

app.post(
    "/upload-report",
    upload.single("report"),
    async (req, res) => {
        try {
            const { patientEmail, doctorEmail } = req.body;

            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: "Please upload a file",
                });
            }

            const report = new Report({
                patientEmail,
                doctorEmail,
                reportName: req.file.originalname,
                filePath: req.file.filename,
            });

            await report.save();

            res.json({
                success: true,
                message: "Report uploaded successfully",
            });
        } catch (err) {
            console.log(err);

            res.status(500).json({
                success: false,
                message: err.message,
            });
        }
    }
);

app.get("/reports/:email", async (req, res) => {
    try {
        const reports = await Report.find({
            patientEmail: req.params.email,
        });

        res.json(reports);
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
});

app.get("/download/:file", (req, res) => {
    const path = require("path");

    const filePath = path.join(
        __dirname,
        "uploads",
        "reports",
        req.params.file
    );

    res.download(filePath);
});

app.post(
    "/book-appointment",
    async (req, res) => {
        try {
            const {
                patientName,
                patientEmail,

                doctorName,
                doctorEmail,

                date,
                time,
            } = req.body;

            const appointment = new Appointment({
                patientName,
                patientEmail,
                doctorName,
                doctorEmail,
                date,
                time,
                status: "pending"
            });

            await appointment.save();

            res.json({
                success: true,
                message:
                    "Appointment booked successfully",
            });

        } catch (err) {

            res.status(500).json({
                success: false,
                message: err.message,
            });

        }
    }
);

mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected ✅");
    })
    .catch((err) => {
        console.log("Mongo Error:");
        console.log(err);
    });

app.post("/save-scan-report", async (req, res) => {
    console.log("REQ BODY:", req.body);
    try {
        const {
            userId,
            heartRate,
            stressLevel,
            faceQuality,
        } = req.body;

        const report = new ScanReport({
            userId,
            heartRate,
            stressLevel,
            faceQuality,
        });

        await report.save();

        res.status(201).json({
            success: true,
            message: "Scan report saved successfully",
            report,
        });
    } catch (error) {
        console.log("Save Scan Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to save report",
        });
    }
});

app.get("/scan-reports/:userId", async (req, res) => {
    try {
        const reports = await ScanReport.find({
            userId: req.params.userId,
        }).sort({ createdAt: -1 });

        res.json({
            success: true,
            reports,
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch reports",
        });
    }
});


app.get(
    "/my-appointments/:email",
    async (req, res) => {
        try {

            const appointments =
                await Appointment.find({
                    patientEmail: req.params.email,
                }).sort({ createdAt: -1 });

            res.json(appointments);

        } catch (err) {

            res.status(500).json({
                message: err.message,
            });

        }
    }
);

app.get("/appointments/:email", async (req, res) => {
    try {
        const appointments = await Appointment.find({
            patientEmail: req.params.email
        });

        res.json(appointments);

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
});

app.get("/doctor-appointments/:email", async (req, res) => {
    try {

        const appointments = await Appointment.find({
            doctorEmail: req.params.email
        }).sort({ createdAt: -1 });

        res.json(appointments);

    } catch (err) {

        res.status(500).json({
            message: err.message
        });

    }
});

app.get("/all-scan-reports", async (req, res) => {
    try {

        const reports = await ScanReport.find()
            .populate("userId", "name email")
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            reports,
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch reports",
        });

    }
});

app.delete("/delete-report/:id", async (req, res) => {
    try {

        const { id } = req.params;

        await Report.findByIdAndDelete(id);

        res.json({
            success: true,
            message: "Report deleted successfully"
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            success: false,
            message: "Error deleting report"
        });

    }
});


app.get("/dashboard-stats/:email", async (req, res) => {
    try {
        const doctorEmail = req.params.email;

        const totalAppointments = await Appointment.countDocuments({
            doctorEmail,
        });

        const totalReports = await Report.countDocuments();

        const totalPatients = await Patient.countDocuments();

        const totalScans = await ScanReport.countDocuments();

        res.json({
            totalReports,
            totalAppointments,
            totalPatients,
            totalScans
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Server Error",
        });
    }
});

io.on("connection", (socket) => {

    console.log("User Connected:", socket.id);

    socket.on("send_message", (data) => {

        console.log("MESSAGE:", data);

        io.emit("receive_message", data);

    });

    socket.on("disconnect", () => {

        console.log("User Disconnected:", socket.id);

    });

});


app.put("/appointment-status/:id", async (req, res) => {
    try {
        console.log("Appointment ID:", req.params.id);
        console.log("New Status:", req.body.status);
        let { status } = req.body;

        status = status.toLowerCase();

        if (status === "accepted")
            status = "confirmed";

        if (status === "rejected")
            status = "cancelled";

        const updateData = {
            status: status
        };

        if (status === "confirmed") {
            updateData.videoEnabled = true;
        } else {
            updateData.videoEnabled = false;
        }

        const appointment = await Appointment.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true }
        );

        res.json({
            success: true,
            appointment,
        });

    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
});

server.listen(5000, () => {
    console.log("Server running on port 5000");
});