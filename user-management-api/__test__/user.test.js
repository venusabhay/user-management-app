import request from "supertest";
import { app, server } from "../server.js";
import mongoose from "mongoose";
import User from "../models/userModel.js";
import { MongoMemoryServer } from "mongodb-memory-server";

let mongoServer;

beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();

    await mongoose.connect(uri, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
    });
}, 30000); // Increase timeout to 30 seconds

afterEach(async () => {
    await User.deleteMany();
});

afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
    await mongoServer.stop();
    if (server) server.close();
});

describe("POST /api/users/register", () => {
    it("should register a new user successfully", async () => {
        const res = await request(app)
            .post("/api/users/register")
            .send({
                firstName: "John",
                lastName: "Doe",
                email: "john@example.com",
                password: "password123"
            });

        expect(res.status).toBe(201);
        expect(res.body).toHaveProperty("token");
        expect(res.body.firstName).toBe("John");
        expect(res.body.lastName).toBe("Doe");
    });

    it("should not register duplicate email", async () => {
        await request(app)
            .post("/api/users/register")
            .send({
                firstName: "John",
                lastName: "Doe",
                email: "john@example.com",
                password: "password123"
            });

        const res = await request(app)
            .post("/api/users/register")
            .send({
                firstName: "John",
                lastName: "Doe",
                email: "john@example.com",
                password: "password123"
            });

        expect(res.status).toBe(400);
        expect(res.body.message).toMatch(/already exists/i);
    });

    it("should register user with default role", async () => {
        const res = await request(app)
            .post("/api/users/register")
            .send({
                firstName: "Jane",
                lastName: "Smith",
                email: "jane@example.com",
                password: "password123"
            });

        expect(res.status).toBe(201);
        expect(res.body.role).toBe("user");
    });

    it("should register admin user", async () => {
        const res = await request(app)
            .post("/api/users/register")
            .send({
                firstName: "Admin",
                lastName: "User",
                email: "admin@example.com",
                password: "password123",
                role: "admin"
            });

        expect(res.status).toBe(201);
        expect(res.body.role).toBe("admin");
    });
});

describe("POST /api/users/login", () => {
    beforeEach(async () => {
        await request(app)
            .post("/api/users/register")
            .send({
                firstName: "John",
                lastName: "Doe",
                email: "john@example.com",
                password: "password123"
            });
    });

    it("should login with valid credentials", async () => {
        const res = await request(app)
            .post("/api/users/login")
            .send({
                email: "john@example.com",
                password: "password123"
            });

        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty("token");
        expect(res.body.firstName).toBe("John");
        expect(res.body.email).toBe("john@example.com");
    });

    it("should not login with invalid email", async () => {
        const res = await request(app)
            .post("/api/users/login")
            .send({
                email: "wrong@example.com",
                password: "password123"
            });

        expect(res.status).toBe(401);
        expect(res.body.message).toMatch(/invalid/i);
    });

    it("should not login with invalid password", async () => {
        const res = await request(app)
            .post("/api/users/login")
            .send({
                email: "john@example.com",
                password: "wrongpassword"
            });

        expect(res.status).toBe(401);
        expect(res.body.message).toMatch(/invalid/i);
    });
});

describe("GET /api/users/profile", () => {
    let token;

    beforeEach(async () => {
        const res = await request(app)
            .post("/api/users/register")
            .send({
                firstName: "John",
                lastName: "Doe",
                email: "john@example.com",
                password: "password123"
            });
        token = res.body.token;
    });

    it("should get user profile with valid token", async () => {
        const res = await request(app)
            .get("/api/users/profile")
            .set("Authorization", `Bearer ${token}`);

        expect(res.status).toBe(200);
        expect(res.body.firstName).toBe("John");
        expect(res.body.lastName).toBe("Doe");
        expect(res.body.email).toBe("john@example.com");
        expect(res.body).not.toHaveProperty("password");
    });

    it("should not get profile without token", async () => {
        const res = await request(app)
            .get("/api/users/profile");

        expect(res.status).toBe(401);
        expect(res.body.message).toMatch(/not authorized/i);
    });

    it("should not get profile with invalid token", async () => {
        const res = await request(app)
            .get("/api/users/profile")
            .set("Authorization", "Bearer invalidtoken");

        expect(res.status).toBe(401);
        expect(res.body.message).toMatch(/token failed/i);
    });
});

describe("GET /api/users", () => {
    let adminToken;
    let userToken;

    beforeEach(async () => {
        const adminRes = await request(app)
            .post("/api/users/register")
            .send({
                firstName: "Admin",
                lastName: "User",
                email: "admin@example.com",
                password: "password123",
                role: "admin"
            });
        adminToken = adminRes.body.token;

        const userRes = await request(app)
            .post("/api/users/register")
            .send({
                firstName: "Regular",
                lastName: "User",
                email: "user@example.com",
                password: "password123"
            });
        userToken = userRes.body.token;
    });

    it("should get all users as admin", async () => {
        const res = await request(app)
            .get("/api/users")
            .set("Authorization", `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBe(2);
        expect(res.body[0]).not.toHaveProperty("password");
    });

    it("should not get all users as regular user", async () => {
        const res = await request(app)
            .get("/api/users")
            .set("Authorization", `Bearer ${userToken}`);

        expect(res.status).toBe(403);
        expect(res.body.message).toMatch(/forbidden/i);
    });

    it("should not get all users without token", async () => {
        const res = await request(app)
            .get("/api/users");

        expect(res.status).toBe(401);
        expect(res.body.message).toMatch(/not authorized/i);
    });
});

describe("PATCH /api/users/:id/role", () => {
    let adminToken;
    let userId;

    beforeEach(async () => {
        const adminRes = await request(app)
            .post("/api/users/register")
            .send({
                firstName: "Admin",
                lastName: "User",
                email: "admin@example.com",
                password: "password123",
                role: "admin"
            });
        adminToken = adminRes.body.token;

        const userRes = await request(app)
            .post("/api/users/register")
            .send({
                firstName: "Regular",
                lastName: "User",
                email: "user@example.com",
                password: "password123"
            });
        userId = userRes.body._id;
    });

    it("should update user role as admin", async () => {
        const res = await request(app)
            .patch(`/api/users/${userId}/role`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send({ role: "admin" });

        expect(res.status).toBe(200);
        expect(res.body.message).toMatch(/updated/i);
        expect(res.body.user.role).toBe("admin");
    });

    it("should not update role without authorization", async () => {
        const res = await request(app)
            .patch(`/api/users/${userId}/role`)
            .send({ role: "admin" });

        expect(res.status).toBe(401);
    });
});

describe("DELETE /api/users/:id", () => {
    let adminToken;
    let userId;

    beforeEach(async () => {
        const adminRes = await request(app)
            .post("/api/users/register")
            .send({
                firstName: "Admin",
                lastName: "User",
                email: "admin@example.com",
                password: "password123",
                role: "admin"
            });
        adminToken = adminRes.body.token;

        const userRes = await request(app)
            .post("/api/users/register")
            .send({
                firstName: "Regular",
                lastName: "User",
                email: "user@example.com",
                password: "password123"
            });
        userId = userRes.body._id;
    });

    it("should delete user as admin", async () => {
        const res = await request(app)
            .delete(`/api/users/${userId}`)
            .set("Authorization", `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(res.body.message).toMatch(/deleted/i);

        const users = await User.find();
        expect(users.length).toBe(1);
    });

    it("should not delete user without authorization", async () => {
        const res = await request(app)
            .delete(`/api/users/${userId}`);

        expect(res.status).toBe(401);
    });

    it("should return 404 for non-existent user", async () => {
        const fakeId = new mongoose.Types.ObjectId();
        const res = await request(app)
            .delete(`/api/users/${fakeId}`)
            .set("Authorization", `Bearer ${adminToken}`);

        expect(res.status).toBe(404);
        expect(res.body.message).toMatch(/not found/i);
    });
});