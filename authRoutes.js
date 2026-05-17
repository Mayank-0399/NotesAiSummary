const express = require('express')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')

const router = express.Router()

const db = require('./db')

router.post('/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({
        error: 'All fields are required',
      })
    }

    if (password.length < 6) {
      return res.status(400).json({
        error: 'Password must be at least 6 characters',
      })
    }

    const existingUser = await db.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    )

    if (existingUser.rows.length > 0) {
      return res.status(400).json({
        error: 'User already exists with this email',
      })
    }

    const hashedPassword = await bcrypt.hash(
      password,
      10
    )

    const result = await db.query(
      `
      INSERT INTO users
      (name, email, password_hash)
      VALUES ($1, $2, $3)
      RETURNING id, name, email
      `,
      [name, email, hashedPassword]
    )

    const user = result.rows[0]

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '7d',
      }
    )

    res.status(201).json({
      token,
      user,
    })
  } catch (err) {
    console.error('Signup error:', err)

    if (err.code === 'ECONNREFUSED') {
      return res.status(500).json({
        error: 'Database connection failed. Please make sure PostgreSQL is running.',
      })
    }

    res.status(500).json({
      error: 'Signup failed. Please try again.',
    })
  }
})

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        error: 'Email and password are required',
      })
    }

    const result = await db.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    )

    if (result.rows.length === 0) {
      return res.status(401).json({
        error: 'Invalid email or password',
      })
    }

    const user = result.rows[0]

    const isMatch = await bcrypt.compare(
      password,
      user.password_hash
    )

    if (!isMatch) {
      return res.status(401).json({
        error: 'Invalid email or password',
      })
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '7d',
      }
    )

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    })
  } catch (err) {
    console.error('Login error:', err)

    if (err.code === 'ECONNREFUSED') {
      return res.status(500).json({
        error: 'Database connection failed. Please make sure PostgreSQL is running.',
      })
    }

    res.status(500).json({
      error: 'Login failed. Please try again.',
    })
  }
})

module.exports = router