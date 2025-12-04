#!/usr/bin/env node

/**
 * Auth0 Configuration Checker
 * Run this to verify your Auth0 configuration is correct
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Checking Auth0 Configuration...\n');

// Check frontend .env
const frontendEnvPath = path.join(__dirname, 'frontend', '.env');
console.log('📁 Frontend .env file:');
if (fs.existsSync(frontendEnvPath)) {
  const frontendEnv = fs.readFileSync(frontendEnvPath, 'utf8');
  console.log('✅ Found frontend/.env');
  
  const domain = frontendEnv.match(/REACT_APP_AUTH0_DOMAIN=(.+)/)?.[1];
  const clientId = frontendEnv.match(/REACT_APP_AUTH0_CLIENT_ID=(.+)/)?.[1];
  const audience = frontendEnv.match(/REACT_APP_AUTH0_AUDIENCE=(.+)/)?.[1];
  const apiUrl = frontendEnv.match(/REACT_APP_API_URL=(.+)/)?.[1];
  
  console.log(`   Domain: ${domain || '❌ MISSING'}`);
  console.log(`   Client ID: ${clientId || '❌ MISSING'}`);
  console.log(`   Audience: ${audience || '❌ MISSING'}`);
  console.log(`   API URL: ${apiUrl || '❌ MISSING'}`);
} else {
  console.log('❌ frontend/.env file not found!');
}

console.log('\n📁 Backend .env file:');
const backendEnvPath = path.join(__dirname, 'backend', '.env');
if (fs.existsSync(backendEnvPath)) {
  const backendEnv = fs.readFileSync(backendEnvPath, 'utf8');
  console.log('✅ Found backend/.env');
  
  const domain = backendEnv.match(/AUTH0_DOMAIN=(.+)/)?.[1];
  const audience = backendEnv.match(/AUTH0_AUDIENCE=(.+)/)?.[1];
  const algorithms = backendEnv.match(/AUTH0_ALGORITHMS=(.+)/)?.[1];
  const dbUrl = backendEnv.match(/DATABASE_URL=(.+)/)?.[1];
  
  console.log(`   Domain: ${domain || '❌ MISSING'}`);
  console.log(`   Audience: ${audience || '❌ MISSING'}`);
  console.log(`   Algorithms: ${algorithms || '❌ MISSING'}`);
  console.log(`   Database URL: ${dbUrl || '❌ MISSING'}`);
} else {
  console.log('❌ backend/.env file not found!');
  console.log('   Run: cp backend/.env.example backend/.env');
}

console.log('\n📋 Next Steps:');
console.log('1. Verify Auth0 Dashboard settings:');
console.log('   - Go to https://manage.auth0.com/');
console.log('   - Applications → Your App');
console.log('   - Add to Allowed Callback URLs: http://localhost:3000');
console.log('   - Add to Allowed Logout URLs: http://localhost:3000');
console.log('   - Add to Allowed Web Origins: http://localhost:3000');
console.log('\n2. Start the servers:');
console.log('   Terminal 1: cd backend && wsl uvicorn main:app --reload --log-level debug');
console.log('   Terminal 2: cd frontend && wsl npm start');
console.log('\n3. Check browser console (F12) for errors');
console.log('4. Check backend terminal for authentication logs');
