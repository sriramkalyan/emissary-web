const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const webpack = require('webpack');

const root = path.resolve(__dirname, '..');
const dev = process.argv.includes('--dev');
const output = path.join(root, dev ? '.dev' : 'dist');
const port = Number(process.env.PORT || 4173);
const compiler = webpack({
  context: root,
  entry: './src/main.jsx',
  mode: dev ? 'development' : 'production',
  devtool: dev ? 'inline-source-map' : false,
  output: { path: output, filename: 'app.js' },
  resolve: { extensions: ['.js', '.jsx'] },
  module: { rules: [{ test: /\.jsx$/, exclude: /node_modules/, use: {
    loader: 'babel-loader', options: { presets: [['@babel/preset-react', { runtime: 'automatic' }]] }
  } }] },
});

function copyPublic() {
  fs.mkdirSync(output, { recursive: true });
  fs.cpSync(path.join(root, 'public'), output, { recursive: true });
}

copyPublic();
function report(error, stats) {
  if (error || stats.hasErrors()) {
    console.error(error || stats.toString({ all: false, errors: true }));
    if (!dev) process.exitCode = 1;
  } else console.log('Built ' + path.relative(root, path.join(output, 'index.html')));
}

if (dev) {
  fs.watch(path.join(root, 'public'), copyPublic);
  compiler.watch({}, report);
  const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png' };
  http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const pathname = url.pathname === '/' ? '/index.html' : url.pathname;
    if (!/^\/[\w.-]+$/.test(pathname)) { res.writeHead(404).end(); return; }
    const file = path.join(output, pathname.slice(1));
    fs.readFile(file, (err, body) => {
      if (err) { res.writeHead(404).end(); return; }
      res.writeHead(200, { 'Content-Type': (types[path.extname(file)] || 'text/plain') + '; charset=utf-8' }).end(body);
    });
  }).listen(port, '127.0.0.1', () => console.log('Docs at http://127.0.0.1:' + port));
} else {
  compiler.run((err, stats) => {
    report(err, stats);
    compiler.close(error => { if (error) { console.error(error); process.exitCode = 1; } });
  });
}