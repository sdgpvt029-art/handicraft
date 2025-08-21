// Simple HTTP Server for Static Files
const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = process.env.PORT || 5000;
const HOST = '0.0.0.0';

// MIME type mapping
const mimeTypes = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.ttf': 'font/ttf',
    '.eot': 'application/vnd.ms-fontobject'
};

// Create HTTP server
const server = http.createServer((req, res) => {
    // Parse URL
    const parsedUrl = url.parse(req.url, true);
    let pathname = parsedUrl.pathname;
    
    // Handle root path
    if (pathname === '/') {
        pathname = '/index.html';
    }
    
    // Construct file path
    const filePath = path.join(__dirname, pathname);
    
    // Get file extension
    const ext = path.extname(pathname).toLowerCase();
    
    // Set default content type
    const contentType = mimeTypes[ext] || 'application/octet-stream';
    
    // Check if file exists
    fs.access(filePath, fs.constants.F_OK, (err) => {
        if (err) {
            // File not found - serve 404
            serve404(res);
            return;
        }
        
        // Check if it's a directory
        fs.stat(filePath, (err, stats) => {
            if (err) {
                serve500(res, err);
                return;
            }
            
            if (stats.isDirectory()) {
                // Try to serve index.html from directory
                const indexPath = path.join(filePath, 'index.html');
                fs.access(indexPath, fs.constants.F_OK, (err) => {
                    if (err) {
                        serveDirectoryListing(res, filePath, pathname);
                    } else {
                        serveFile(res, indexPath, 'text/html');
                    }
                });
            } else {
                // Serve the file
                serveFile(res, filePath, contentType);
            }
        });
    });
});

// Serve static file
function serveFile(res, filePath, contentType) {
    fs.readFile(filePath, (err, data) => {
        if (err) {
            serve500(res, err);
            return;
        }
        
        // Set headers
        res.writeHead(200, {
            'Content-Type': contentType,
            'Cache-Control': 'public, max-age=3600', // Cache for 1 hour
            'Access-Control-Allow-Origin': '*', // Allow CORS
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type'
        });
        
        res.end(data);
    });
}

// Serve 404 error
function serve404(res) {
    const html404 = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>404 - Page Not Found</title>
            <style>
                body { 
                    font-family: Arial, sans-serif; 
                    text-align: center; 
                    padding: 50px;
                    background: linear-gradient(135deg, #e51414, #ff4757);
                    color: white;
                    margin: 0;
                    min-height: 100vh;
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                }
                .container {
                    max-width: 600px;
                    margin: 0 auto;
                    background: rgba(255, 255, 255, 0.1);
                    padding: 40px;
                    border-radius: 20px;
                    backdrop-filter: blur(10px);
                }
                h1 { 
                    font-size: 4rem; 
                    margin: 0 0 20px 0;
                    text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
                }
                p { 
                    font-size: 1.2rem; 
                    margin-bottom: 30px;
                    opacity: 0.9;
                }
                a { 
                    color: white; 
                    background: rgba(255, 255, 255, 0.2);
                    padding: 12px 24px;
                    border-radius: 25px;
                    text-decoration: none;
                    display: inline-block;
                    transition: all 0.3s ease;
                    border: 2px solid rgba(255, 255, 255, 0.3);
                }
                a:hover {
                    background: rgba(255, 255, 255, 0.3);
                    transform: translateY(-2px);
                }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>404</h1>
                <p>Oops! The page you're looking for doesn't exist.</p>
                <a href="/">← Back to Home</a>
            </div>
        </body>
        </html>
    `;
    
    res.writeHead(404, { 'Content-Type': 'text/html' });
    res.end(html404);
}

// Serve 500 error
function serve500(res, error) {
    const html500 = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>500 - Server Error</title>
            <style>
                body { 
                    font-family: Arial, sans-serif; 
                    text-align: center; 
                    padding: 50px;
                    background: linear-gradient(135deg, #ff6b35, #f7931e);
                    color: white;
                    margin: 0;
                    min-height: 100vh;
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                }
                .container {
                    max-width: 600px;
                    margin: 0 auto;
                    background: rgba(255, 255, 255, 0.1);
                    padding: 40px;
                    border-radius: 20px;
                    backdrop-filter: blur(10px);
                }
                h1 { 
                    font-size: 4rem; 
                    margin: 0 0 20px 0;
                    text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
                }
                p { 
                    font-size: 1.2rem; 
                    margin-bottom: 30px;
                    opacity: 0.9;
                }
                a { 
                    color: white; 
                    background: rgba(255, 255, 255, 0.2);
                    padding: 12px 24px;
                    border-radius: 25px;
                    text-decoration: none;
                    display: inline-block;
                    transition: all 0.3s ease;
                    border: 2px solid rgba(255, 255, 255, 0.3);
                }
                a:hover {
                    background: rgba(255, 255, 255, 0.3);
                    transform: translateY(-2px);
                }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>500</h1>
                <p>Internal Server Error. Please try again later.</p>
                <a href="/">← Back to Home</a>
            </div>
        </body>
        </html>
    `;
    
    console.error('Server Error:', error);
    res.writeHead(500, { 'Content-Type': 'text/html' });
    res.end(html500);
}

// Serve directory listing
function serveDirectoryListing(res, dirPath, urlPath) {
    fs.readdir(dirPath, (err, files) => {
        if (err) {
            serve500(res, err);
            return;
        }
        
        const htmlListing = `
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Directory Listing - ${urlPath}</title>
                <style>
                    body { 
                        font-family: Arial, sans-serif; 
                        padding: 20px;
                        background: #f8f9fa;
                        margin: 0;
                    }
                    .container {
                        max-width: 800px;
                        margin: 0 auto;
                        background: white;
                        padding: 30px;
                        border-radius: 10px;
                        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                    }
                    h1 { 
                        color: #e51414;
                        border-bottom: 2px solid #e51414;
                        padding-bottom: 10px;
                    }
                    ul { 
                        list-style: none; 
                        padding: 0; 
                    }
                    li { 
                        padding: 10px; 
                        border-bottom: 1px solid #eee;
                        transition: background-color 0.2s;
                    }
                    li:hover {
                        background-color: #f8f9fa;
                    }
                    a { 
                        color: #333; 
                        text-decoration: none;
                        display: block;
                        padding: 5px 0;
                    }
                    a:hover { 
                        color: #e51414; 
                    }
                    .icon {
                        margin-right: 10px;
                        width: 16px;
                        display: inline-block;
                    }
                    .parent {
                        background-color: #e8f4fd;
                        border-radius: 5px;
                        margin-bottom: 10px;
                    }
                </style>
            </head>
            <body>
                <div class="container">
                    <h1>📁 Directory: ${urlPath}</h1>
                    <ul>
                        ${urlPath !== '/' ? '<li class="parent"><a href="../"><span class="icon">⬆️</span>.. (Parent Directory)</a></li>' : ''}
                        ${files.map(file => {
                            const filePath = path.join(dirPath, file);
                            const isDirectory = fs.statSync(filePath).isDirectory();
                            const icon = isDirectory ? '📁' : getFileIcon(file);
                            return `<li><a href="${urlPath === '/' ? '' : urlPath}/${file}"><span class="icon">${icon}</span>${file}${isDirectory ? '/' : ''}</a></li>`;
                        }).join('')}
                    </ul>
                </div>
            </body>
            </html>
        `;
        
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(htmlListing);
    });
}

// Get file icon based on extension
function getFileIcon(filename) {
    const ext = path.extname(filename).toLowerCase();
    const iconMap = {
        '.html': '🌐',
        '.css': '🎨',
        '.js': '📜',
        '.json': '📋',
        '.png': '🖼️',
        '.jpg': '🖼️',
        '.jpeg': '🖼️',
        '.gif': '🖼️',
        '.svg': '🎭',
        '.ico': '🖼️',
        '.txt': '📄',
        '.md': '📝',
        '.pdf': '📕'
    };
    return iconMap[ext] || '📄';
}

// Handle server shutdown gracefully
process.on('SIGINT', () => {
    console.log('\n👋 Shutting down server gracefully...');
    server.close(() => {
        console.log('✅ Server closed successfully');
        process.exit(0);
    });
});

process.on('SIGTERM', () => {
    console.log('👋 Received SIGTERM, shutting down gracefully...');
    server.close(() => {
        console.log('✅ Server closed successfully');
        process.exit(0);
    });
});

// Start server
server.listen(PORT, HOST, () => {
    console.log('🚀 Artisan Crafts E-commerce Server Started');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`📍 Server running at: http://${HOST}:${PORT}`);
    console.log(`🌐 Access your site at: http://localhost:${PORT}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📁 Serving files from:', __dirname);
    console.log('⏰ Server started at:', new Date().toLocaleString());
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Press Ctrl+C to stop the server');
});

// Log requests
server.on('request', (req, res) => {
    const timestamp = new Date().toISOString();
    const method = req.method;
    const url = req.url;
    const userAgent = req.headers['user-agent'] || 'Unknown';
    
    console.log(`[${timestamp}] ${method} ${url} - ${userAgent.substring(0, 50)}${userAgent.length > 50 ? '...' : ''}`);
});

// Handle server errors
server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`❌ Port ${PORT} is already in use. Please try a different port.`);
        console.error('💡 You can set a different port using: PORT=3000 node server.js');
    } else {
        console.error('❌ Server error:', err);
    }
    process.exit(1);
});

module.exports = server;

