const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting NMS Development Environment\n');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  blue: '\x1b[34m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

// Check if docker is running
const dockerCheck = spawn('docker', ['info'], { stdio: 'ignore' });
dockerCheck.on('error', () => {
  log('❌ Docker is not running. Please start Docker first.', 'red');
  process.exit(1);
});

// Start docker services
log('📦 Starting Docker services...', 'blue');
const dockerCompose = spawn('docker-compose', ['up', '-d'], {
  cwd: path.join(__dirname, '../tools/docker'),
  stdio: 'inherit',
});

dockerCompose.on('close', (code) => {
  if (code !== 0) {
    log('❌ Failed to start Docker services', 'red');
    process.exit(1);
  }

  log('⏳ Waiting for services to be ready...', 'yellow');
  setTimeout(() => {
    log('🔧 Starting backend services with hot reload...', 'blue');
    log('   - API Gateway (port 3000)', 'green');
    log('   - User Service (NATS)', 'green');
    log('   - Device Service (NATS)', 'green');
    log('', 'reset');

    // Start backend services
    const backend = spawn('npm', ['run', 'start:dev:all'], {
      cwd: path.join(__dirname, '..'),
      stdio: 'inherit',
      shell: true,
    });

    // Start frontend
    log('🌐 Starting frontend with hot reload (port 3001)...', 'blue');
    const frontend = spawn('npm', ['run', 'dev'], {
      cwd: path.join(__dirname, '../frontend'),
      stdio: 'inherit',
      shell: true,
    });

    log('', 'reset');
    log('✅ All services started!', 'green');
    log('', 'reset');
    log('📍 Services:', 'blue');
    log('   - API Gateway: http://localhost:3000', 'green');
    log('   - Frontend: http://localhost:3001', 'green');
    log('   - Dozzle (Logs): http://localhost:8080', 'green');
    log('', 'reset');
    log('Press Ctrl+C to stop all services', 'yellow');

    // Handle cleanup
    process.on('SIGINT', () => {
      log('\n🛑 Stopping all services...', 'yellow');
      backend.kill();
      frontend.kill();
      process.exit(0);
    });
  }, 5000);
});

