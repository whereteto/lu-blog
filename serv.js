const http = require('http');
const fs = require('fs');
const path = require('path');
const setTerminalTitle = require('set-terminal-title');
const colors = require('colors');
import "./rcp.ts";
import gradient from "gradient-string";
process.stdout.write('\x1Bc');
import { existsSync, unlinkSync } from "fs";
import { convertProcessSignalToExitCode } from "util";
const below = `███████████████████████████████████████████`.trim();

const asciiArt = `
█████                     ███████████  ████                        █████████
░░███                     ░░███░░░░░███░░███                       ███░░░░░███
 ░███        █████ ████    ░███    ░███ ░███   ██████   ███████   ░███    ░░░   ██████  ████████  █████ █████  ██████  ████████
 ░███       ░░███ ░███     ░██████████  ░███  ███░░███ ███░░███   ░░█████████  ███░░███░░███░░███░░███ ░░███  ███░░███░░███░░███
 ░███        ░███ ░███     ░███░░░░░███ ░███ ░███ ░███░███ ░███    ░░░░░░░░███░███████  ░███ ░░░  ░███  ░███ ░███████  ░███ ░░░
 ░███      █ ░███ ░███     ░███    ░███ ░███ ░███ ░███░███ ░███    ███    ░███░███░░░   ░███      ░░███ ███  ░███░░░   ░███
 ███████████ ░░████████    ███████████  █████░░██████ ░░███████   ░░█████████ ░░██████  █████      ░░█████   ░░██████  █████
░░░░░░░░░░░   ░░░░░░░░    ░░░░░░░░░░░  ░░░░░  ░░░░░░   ░░░░░███    ░░░░░░░░░   ░░░░░░  ░░░░░        ░░░░░     ░░░░░░  ░░░░░
                                                       ███ ░███
                                                      ░░██████
                                                       ░░░░░░
`.trim();

// PLS NO TOUCH
const PID_FILE = ".server.pid";
const args = Bun.argv;

async function stopServer() {
  if (!existsSync(PID_FILE)) {
    console.log("Hey Not im a ghost ohh shit");
    return false;
  }

  const pid = Number(await Bun.file(PID_FILE).text());
  try {
    process.kill(pid); // Cierra el proceso exacto
    console.log(`Server stopped (PID: ${pid})`);
  } catch {
    console.log("Process was already closed.");
  }

  unlinkSync(PID_FILE);
  return true;
}
if (args.includes("--stop")) {
  await stopServer();
  process.exit(0);
}
if (args.includes("--restart")) {
  await stopServer();
  const cleanArgs = args.slice(1).filter((a) => a !== "--restart");
  
  const subprocess = Bun.spawn([args[0], ...cleanArgs], {
    detached: true,
    stdio: ["ignore", "ignore", "ignore"],
  });
  
  subprocess.unref();
  console.log("rebbotingngngn");
  process.exit(0);
}
if (args.includes("--background")) {
  if (existsSync(PID_FILE)) {
    console.log("Hey is running dumb.");
    process.exit(1);
  }

  const cleanArgs = args.slice(1).filter((a) => a !== "--background");
  
  const subprocess = Bun.spawn([args[0], ...cleanArgs], {
    detached: true,
    stdio: ["ignore", "ignore", "ignore"],
  });
  
  subprocess.unref();
  console.log("MOTHERFOCKER IM AM LIVE");
  process.exit(0);
}
// COMMANDS

const customGradient = gradient(["#CCCB81", "#FFAE7C"])
const server = http.createServer((req, res) => {
    if (req.method !== 'GET') {
        res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
        console.log("lol")
        res.end('Method Not Allowed');
        return;
    }

    let safeUrl = req.url === '/' ? 'web/dark.html' : req.url;
    safeUrl = safeUrl.split('?')[0].split('#')[0];
    let filePath = path.normalize(path.join(__dirname, safeUrl));

    if (!filePath.startsWith(path.normalize(__dirname))) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
        console.log("no found a link")
        res.end('Forbidden');
        return;
    }

    fs.stat(filePath, (err, stats) => {
        if (err || !stats.isFile()) {
            if (path.extname(safeUrl) === '.html') {
                const webPath = path.join(__dirname, 'web', safeUrl);
                fs.stat(webPath, (errWeb, statsWeb) => {
                    if (!errWeb && statsWeb.isFile()) {
                        filePath = webPath;
                        sendFile(filePath, res);
                        return;
                    }
                    filePath = path.join(__dirname, '404.html');
                    fs.stat(filePath, (err404, stats404) => {
                        if (err404 || !stats404.isFile()) {
                            filePath = path.join(__dirname, 'web', '404.html');
                            fs.stat(filePath, (err404Web, stats404Web) => {
                                if (err404Web || !stats404Web.isFile()) {
                                    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
                                    res.end('404 Not Found');
                                    console.error(colors.red("Error : 404 "));
                                    return;
                                }
                                sendFile(filePath, res);
                            });
                            return;
                        }
                        sendFile(filePath, res);
                    });
                });
                return;
            }
            filePath = path.join(__dirname, '404.html');
            fs.stat(filePath, (err404, stats404) => {
                if (err404 || !stats404.isFile()) {
                    filePath = path.join(__dirname, 'web', '404.html');
                    fs.stat(filePath, (err404Web, stats404Web) => {
                        if (err404Web || !stats404Web.isFile()) {
                            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
                            res.end('404 Not Found');
                            return;
                        }
                        sendFile(filePath, res);
                    });
                    return;
                }
                sendFile(filePath, res);
            });
        } else {
            sendFile(filePath, res);
        }
    });
});

function sendFile(filePath, res) {
    const extname = path.extname(filePath).toLowerCase();
    let contentType = 'text/plain; charset=utf-8';
    switch (extname) {
        case '.html': contentType = 'text/html; charset=utf-8'; break;
        case '.css': contentType = 'text/css; charset=utf-8'; break;
        case '.js': contentType = 'application/javascript; charset=utf-8'; break;
        case '.json': contentType = 'application/json; charset=utf-8'; break;
        case '.png': contentType = 'image/png'; break;
        case '.jpg':
        case '.jpeg': contentType = 'image/jpeg'; break;
        case '.gif': contentType = 'image/gif'; break;
        case '.svg': contentType = 'image/svg+xml'; break;
        case '.ico': contentType = 'image/x-icon'; break;
    }

    fs.readFile(filePath, (err, data) => {
        if (err) {
            res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('Internal Server Error');
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(data);
        }
    });
}

process.on('SIGINT', () => {
    console.log(colors.red('Closed server'));
    console.log(colors.green(below));
    process.exit(0);
});

process.on('SIGTERM', () => {
    console.log(colors.green(below));
    process.exit(0);
});

const serverStartTime = Date.now();

async function updateDiscordStatus(details, state) {

  await fetch("http://127.0.0.1:8301", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      details,
      state,
      startTimestamp: serverStartTime,
    }),
  }).catch(() => {});
}


function lol() {
    console.log(colors.yellow("join to the lu Blog Discord server : https://discord.gg/ae7jjswEEV"))
    console.log(colors.white("lol"))
    console.log("made in \ued0d with \uf08a");
    console.log(colors.green(below));
}
server.listen(8300, "::", () => {
    setTerminalTitle(`Lu Blog Server`);
    console.log(customGradient.multiline(asciiArt))
    console.log(colors.green(below));
    console.log(colors.gray("port eeh 8300"))
    console.log(colors.bold("=> The server is open now"));
    lol()

});