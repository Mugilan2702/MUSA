// MUSA Static Audio Server
// Zero dependencies. Supports HTML, CSS, JS, Images, and HTTP Range Requests (206 Partial Content) for seamless MP3 seeking/scrubbing.

const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 3000;

const MIME_TYPES = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".mp3": "audio/mpeg",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

const server = http.createServer((req, res) => {
  console.log(`${req.method} ${req.url}`);
  
  // Clean request URL to match local filesystem
  let filePath = path.join(__dirname, decodeURIComponent(req.url));
  
  // Default to index.html for directory paths
  if (req.url === "/" || req.url.endsWith("/")) {
    filePath = path.join(filePath, "index.html");
  }
  
  // Check if file exists
  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("404 Not Found");
      return;
    }
    
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";
    
    // Handle Range Requests for Audio/Video seeking (essential for scrubbing MP3s)
    const range = req.headers.range;
    if (range && ext === ".mp3") {
      const totalSize = stats.size;
      const parts = range.replace(/bytes=/, "").split("-");
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : totalSize - 1;
      
      if (start >= totalSize || end >= totalSize) {
        res.writeHead(416, { "Content-Range": `bytes */${totalSize}` });
        return res.end();
      }
      
      const chunksize = (end - start) + 1;
      const fileStream = fs.createReadStream(filePath, { start, end });
      
      res.writeHead(206, {
        "Content-Range": `bytes ${start}-${end}/${totalSize}`,
        "Accept-Ranges": "bytes",
        "Content-Length": chunksize,
        "Content-Type": contentType
      });
      
      fileStream.pipe(res);
    } else {
      // Standard response for HTML, CSS, JS, etc.
      res.writeHead(200, {
        "Content-Length": stats.size,
        "Content-Type": contentType
      });
      
      const fileStream = fs.createReadStream(filePath);
      fileStream.pipe(res);
    }
  });
});

server.listen(PORT, () => {
  console.log(`\n======================================================`);
  console.log(`   MUSA (Spotify Clone) Server running successfully!`);
  console.log(`   URL: http://localhost:${PORT}`);
  console.log(`   Stop Server: Ctrl + C in terminal`);
  console.log(`======================================================\n`);
});
