import { pool } from '../helper/db.js'

const actionSignUp = (email, pw) => {
    return pool.query(
        'INSERT INTO account (email, password) VALUES ($1, $2) RETURNING *', [email, pw]
    )
}

const actionSignIn = (email) => {
    return pool.query(
        'SELECT * FROM account WHERE email = $1', [email]
    )
}

export { actionSignUp, actionSignIn }