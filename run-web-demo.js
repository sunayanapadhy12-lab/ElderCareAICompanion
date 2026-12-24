// Simple HTTP server to run the ElderCare AI Companion Web Demo
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 8080;

// MIME types for different file extensions
const mimeTypes = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
};

// Create HTTP server
const server = http.createServer((req, res) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    
    // Parse URL
    let filePath = req.url === '/' ? '/index.html' : req.url;
    
    // Security: prevent directory traversal
    if (filePath.includes('..')) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
    }
    
    // Construct full file path
    const fullPath = path.join(__dirname, 'web-demo', filePath);
    
    // Get file extension for MIME type
    const ext = path.extname(filePath).toLowerCase();
    const contentType = mimeTypes[ext] || 'application/octet-stream';
    
    // Check if file exists
    fs.access(fullPath, fs.constants.F_OK, (err) => {
        if (err) {
            // File not found
            res.writeHead(404, { 'Content-Type': 'text/html' });
            res.end(`
                <!DOCTYPE html>
                <html>
                <head>
                    <title>404 - Not Found</title>
                    <style>
                        body { 
                            font-family: Arial, sans-serif; 
                            text-align: center; 
                            padding: 50px;
                            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                            color: white;
                            min-height: 100vh;
                            margin: 0;
                            display: flex;
                            flex-direction: column;
                            justify-content: center;
                        }
                        h1 { font-size: 3rem; margin-bottom: 1rem; }
                        p { font-size: 1.2rem; margin-bottom: 2rem; }
                        a { 
                            color: white; 
                            text-decoration: none; 
                            background: rgba(255,255,255,0.2);
                            padding: 1rem 2rem;
                            border-radius: 8px;
                            display: inline-block;
                        }
                        a:hover { background: rgba(255,255,255,0.3); }
                    </style>
                </head>
                <body>
                    <h1>🏥 404 - Page Not Found</h1>
                    <p>The requested page could not be found.</p>
                    <a href="/">← Back to ElderCare AI Companion</a>
                </body>
                </html>
            `);
            return;
        }
        
        // Read and serve the file
        fs.readFile(fullPath, (err, data) => {
            if (err) {
                res.writeHead(500, { 'Content-Type': 'text/html' });
                res.end(`
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <title>500 - Server Error</title>
                        <style>
                            body { 
                                font-family: Arial, sans-serif; 
                                text-align: center; 
                                padding: 50px;
                                background: linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%);
                                color: white;
                                min-height: 100vh;
                                margin: 0;
                                display: flex;
                                flex-direction: column;
                                justify-content: center;
                            }
                            h1 { font-size: 3rem; margin-bottom: 1rem; }
                            p { font-size: 1.2rem; margin-bottom: 2rem; }
                            a { 
                                color: white; 
                                text-decoration: none; 
                                background: rgba(255,255,255,0.2);
                                padding: 1rem 2rem;
                                border-radius: 8px;
                                display: inline-block;
                            }
                            a:hover { background: rgba(255,255,255,0.3); }
                        </style>
                    </head>
                    <body>
                        <h1>🚨 500 - Server Error</h1>
                        <p>An internal server error occurred.</p>
                        <a href="/">← Back to ElderCare AI Companion</a>
                    </body>
                    </html>
                `);
                return;
            }
            
            // Serve the file
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(data);
        });
    });
});

// Start the server
server.listen(PORT, () => {
    console.log('🏥 ElderCare AI Companion - Web Demo Server');
    console.log('==========================================');
    console.log(`✅ Server running at: http://localhost:${PORT}`);
    console.log(`📱 Open this URL in your browser to test the app`);
    console.log(`🔧 Press Ctrl+C to stop the server`);
    console.log('');
    console.log('📋 Demo Features Available:');
    console.log('   🤖 AI Companion Chat');
    console.log('   💊 Medication Management');
    console.log('   📊 Health Monitoring');
    console.log('   🚨 Emergency Response');
    console.log('   🎨 Elderly-Friendly Interface');
    console.log('');
    console.log('👤 Demo Login Credentials:');
    console.log('   Email: demo@eldercare.com');
    console.log('   Password: demo123');
    console.log('');
});

// Handle server shutdown gracefully
process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down ElderCare Web Demo Server...');
    server.close(() => {
        console.log('✅ Server stopped successfully');
        process.exit(0);
    });
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
    console.error('❌ Uncaught Exception:', err);
    process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
    process.exit(1);
});

module.exports = server;