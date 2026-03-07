const { exec } = require('child_process');

if (process.platform === 'win32') {
    exec('netstat -ano | findstr :3001', (err, stdout) => {
        if (stdout) {
            console.log('⚠️  Porta 3001 ocupada. Encerrando processo...');
            exec('FOR /F "tokens=5" %P IN (\'netstat -ano ^| findstr :3001\') DO @taskkill /PID %P /F');
        }
    });
} else {
    exec('lsof -ti:3001', (err, stdout) => {
        if (stdout.trim()) {
            console.log('⚠️  Porta 3001 ocupada. Encerrando processo...');
            exec(`kill -9 ${stdout.trim()}`);
        }
    });
}
