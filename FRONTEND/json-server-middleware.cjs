
module.exports = (req, res, next) => {
  // Enable CORS
  res.header('Access-Control-Allow-Origin', '*')
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS')
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization')

  if (req.method === 'OPTIONS') {
    return res.sendStatus(200)
  }

  // Handle authentication endpoint
  if (req.path === '/auth/login' && req.method === 'POST') {
    const { email, password } = req.body

    // Mock authentication - in real app, this would check against database
    const db = require('./db.json')
    const users = db.users
    const user = users.find((u) => u.email === email && u.password === password)

    if (user) {
      // Generate mock JWT token
      const token = Buffer.from(JSON.stringify({ userId: user.id, email: user.email })).toString('base64')
      
      return res.json({
        token: `mock-jwt-${token}`,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
      })
    }

    return res.status(401).json({ message: 'Credenciais inválidas' })
  }

  // Allow public GET requests for events (listing and details)
  // All other requests require authentication
  const isPublicGet = (req.path === '/events' && req.method === 'GET') || 
                      (req.path.match(/^\/events\/\d+$/) && req.method === 'GET')
  
  if (!isPublicGet) {
    const authHeader = req.headers.authorization
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Token de autenticação não fornecido' })
    }

    // In a real app, you would verify the JWT token here
    // For mock purposes, we just check if it exists
    const token = authHeader.replace('Bearer ', '')
    if (!token || !token.startsWith('mock-jwt-')) {
      return res.status(401).json({ message: 'Token inválido' })
    }
  }

  next()
}
