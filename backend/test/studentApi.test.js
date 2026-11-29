const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const { once } = require("node:events");
const mongoose = require("mongoose");

process.env.NODE_ENV = "test";
process.env.FRONTEND_URL = "https://portal.example.test";

const Student = require("../models/Student");
const legacyStudentImport = require("../Student");
const app = require("../app");

const records = [];
const originalMethods = {
    find: Student.find,
    findById: Student.findById,
    create: Student.create,
    findByIdAndUpdate: Student.findByIdAndUpdate,
    findByIdAndDelete: Student.findByIdAndDelete
};
let server;
let baseUrl;

const findRecord = (id) =>
    records.find((student) => String(student._id) === String(id));

Student.find = async () => records;
Student.findById = async (id) => findRecord(id) || null;
Student.create = async (data) => {
    const document = new Student(data);
    await document.validate();
    document.createdAt = new Date();
    document.updatedAt = document.createdAt;

    const record = document.toObject();
    records.push(record);
    return record;
};
Student.findByIdAndUpdate = async (id, updates) => {
    const current = findRecord(id);
    if (!current) return null;

    const document = new Student({ ...current, ...updates });
    document._id = current._id;
    document.createdAt = current.createdAt;
    document.updatedAt = new Date();
    await document.validate();

    const updated = document.toObject();
    records[records.indexOf(current)] = updated;
    return updated;
};
Student.findByIdAndDelete = async (id) => {
    const current = findRecord(id);
    if (!current) return null;

    records.splice(records.indexOf(current), 1);
    return current;
};

before(async () => {
    server = app.listen(0, "127.0.0.1");
    await once(server, "listening");
    baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
    Object.assign(Student, originalMethods);
    if (server) {
        await new Promise((resolve, reject) => {
            server.close((error) => error ? reject(error) : resolve());
        });
    }
});

async function request(path, options) {
    const response = await fetch(`${baseUrl}${path}`, options);
    const body = await response.json();
    return { response, body };
}

function jsonOptions(method, data) {
    return {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    };
}

test("student API validates CRUD, goals, CORS, and JSON errors", async (t) => {
    assert.equal(legacyStudentImport, Student);

    await t.test("reports health and JSON not-found responses", async () => {
        const health = await request("/health");
        assert.equal(health.response.status, 503);
        assert.deepEqual(health.body, {
            success: false,
            status: "database unavailable"
        });

        const missing = await request("/missing-route");
        assert.equal(missing.response.status, 404);
        assert.deepEqual(missing.body, {
            success: false,
            message: "Route not found"
        });
    });

    await t.test("allows configured frontend CORS and rejects unknown origins", async () => {
        const allowed = await request("/api/students", {
            headers: { Origin: "https://portal.example.test" }
        });
        assert.equal(allowed.response.headers.get("access-control-allow-origin"), "https://portal.example.test");

        const denied = await request("/api/students", {
            headers: { Origin: "https://untrusted.example.test" }
        });
        assert.equal(denied.response.status, 403);
        assert.equal(denied.body.message, "This origin is not allowed to access the API");
    });

    await t.test("supports GET, POST, PUT, and DELETE with validated goalMarks", async () => {
        let result = await request("/api/students");
        assert.equal(result.response.status, 200);
        assert.deepEqual(result.body.students, []);
        assert.equal(result.body.count, 0);

        result = await request("/api/students", jsonOptions("POST", {
            name: "API Test Student",
            age: 19,
            className: "CSE-Test",
            marks: 74,
            goalMarks: 82,
            status: "Present",
            admin: true
        }));
        assert.equal(result.response.status, 201);
        assert.equal(result.body.student.goalMarks, 82);
        assert.equal(result.body.student.admin, undefined);
        const studentId = result.body.student._id;
        assert.ok(mongoose.isObjectIdOrHexString(studentId));

        result = await request(`/api/students/${studentId}`);
        assert.equal(result.response.status, 200);
        assert.equal(result.body.student.name, "API Test Student");

        result = await request(`/api/students/${studentId}`, jsonOptions("PUT", {
            marks: 88,
            goalMarks: 90,
            updatedAt: "2000-01-01T00:00:00.000Z"
        }));
        assert.equal(result.response.status, 200);
        assert.equal(result.body.student.marks, 88);
        assert.equal(result.body.student.goalMarks, 90);
        assert.notEqual(result.body.student.updatedAt, "2000-01-01T00:00:00.000Z");

        result = await request(`/api/students/${studentId}`);
        assert.equal(result.body.student.goalMarks, 90);

        result = await request(`/api/students/${studentId}`, jsonOptions("PUT", {
            goalMarks: 101
        }));
        assert.equal(result.response.status, 400);
        assert.deepEqual(result.body.errors.map((error) => error.field), ["goalMarks"]);
        assert.equal((await request(`/api/students/${studentId}`)).body.student.goalMarks, 90);

        result = await request(`/api/students/${studentId}`, jsonOptions("PUT", {
            age: 19.5
        }));
        assert.equal(result.response.status, 400);
        assert.deepEqual(result.body.errors.map((error) => error.field), ["age"]);

        result = await request(`/api/students/${studentId}`, jsonOptions("PUT", {
            status: "Excused"
        }));
        assert.equal(result.response.status, 400);
        assert.deepEqual(result.body.errors.map((error) => error.field), ["status"]);

        result = await request(`/api/students/${studentId}`, jsonOptions("PUT", {
            admin: true
        }));
        assert.equal(result.response.status, 400);
        assert.equal(result.body.message, "Provide at least one valid student field to update");

        result = await request(`/api/students/${studentId}`, jsonOptions("PUT", {
            goalMarks: null
        }));
        assert.equal(result.response.status, 200);
        assert.equal(result.body.student.goalMarks, null);

        result = await request(`/api/students/${studentId}`, { method: "DELETE" });
        assert.equal(result.response.status, 200);
        assert.equal(result.body.success, true);

        result = await request(`/api/students/${studentId}`);
        assert.equal(result.response.status, 404);
        assert.equal((await request("/api/students")).body.count, 0);
    });

    await t.test("returns JSON for invalid input and IDs", async () => {
        const malformed = await request("/api/students", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: "{"
        });
        assert.equal(malformed.response.status, 400);
        assert.equal(malformed.body.message, "Request body must contain valid JSON");

        const invalidId = await request("/api/students/not-an-object-id");
        assert.equal(invalidId.response.status, 400);
        assert.equal(invalidId.body.message, "Invalid student ID");
    });
});
