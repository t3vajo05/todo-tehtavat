import { expect } from "chai"
import jwt from 'jsonwebtoken'
import { hash } from 'bcrypt'
import dotenv from 'dotenv'
import fs from 'fs'
import path from 'path'
import { pool } from './helper/db.js'
import { auth } from './helper/auth.js'

dotenv.config()

let token

const initializeTestDb = async () => {
    const __dirname = import.meta.dirname
    const sql = fs.readFileSync(path.resolve(__dirname, '../db.sql'), 'utf8')
    pool.query(sql, (err) => {
    if (err) {
        console.error('Error initializing test database:', err)
    } else {
        console.log('Test database initialized successfully')
    }
    })
}

describe("Testing basic database functionality", () => {

    before(async () => {
        await initializeTestDb()
        const testUser = { email: "foo@foo.com", password: "password123"}
        token = getToken(testUser)
    })    

    it("should get all tasks", async () => {
        const response = await fetch("http://localhost:3001/")
        const data = await response.json()
        expect(response.status).to.equal(200)
        expect(data).to.be.an("array").that.is.not.empty
        expect(data[0]).to.include.all.keys(["id", "description"])
    })
})

it("should create a new task", async () => {
    const testUser = { email: "foo@foo.com", password: "password123"}
    let token = getToken(testUser)
    const newTask = { description: "Test task" }
    const response = await fetch("http://localhost:3001/create", {
        method: "post",
        headers: {
            "Content-Type": "application/json",
            Authorization: token
        },
        body: JSON.stringify({ task: newTask })
    })

    const data = await response.json()
    expect(response.status).to.equal(201)
    expect(data).to.include.all.keys(["id", "description"])
    expect(data.description).to.equal(newTask.description)
})

it("should delete task 1", async () => {
    const testUser = { email: "foo@foo.com", password: "password123"}
    let token = getToken(testUser)
    const response = await fetch("http://localhost:3001/delete/1", {
        method: "DELETE",
        headers: {
            "Content-Type": "application/json",
            Authorization: token
        }
    });

    const data = await response.json();
    expect(response.status).to.equal(200);
    expect(data).to.include.all.keys("id");
});

const insertTestUser = ({email, password}) => {
    hash(password, 10, (err, hashedPassword) => {
    if (err) {
        console.error('Error hashing password:', err)
        return
    }
    pool.query('INSERT INTO account (email, password) VALUES ($1, $2)',
    [email, hashedPassword],
    (err, result) => {
        if (err) {
        console.error('Error inserting test user:', err)
        }
        else {
        console.log('Test user inserted successfully')
        }
        })
    })
}

const getToken = (user) => {
    return jwt.sign({ email: user.email }, process.env.JWT_SECRET_KEY)
}

describe("Testing user management", () => {

    const user = { email: "foo@foo.com", password: "password123"}
    before(() => {
        insertTestUser(user)
    })

    it("should sign up", async () => {
        const newUser = { email: "foo@2foo.com" ,password: "password123" }
        const response = await fetch("http://localhost:3001/user/signup", {
        method: "post",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user: newUser })
    })
        const data = await response.json()
        expect(response.status).to.equal(201)
        expect(data).to.include.all.keys(["id", "email"])
        expect(data.email).to.equal(newUser.email)
    })

    it ('should log in', async () => {
        const response = await fetch("http://localhost:3001/user/signin", {
            method: "post",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ user })
        })
        const data = await response.json()
        expect(response.status).to.equal(200)
        expect(data).to.include.all.keys(["id", "email", "token"])
        expect(data.email).to.equal(user.email)
    })
})