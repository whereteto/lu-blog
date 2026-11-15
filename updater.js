const https = require('https');
const { execSync } = require('child_process');
const { simpleGit } = require('simple-git');
const colors = require('colors');
const fs = require('fs');
const path = require('path');

const GITHUB_REPO = 'whereteto/lu-blog'; 
const GITHUB_API = `https://github.com/whereteto/lu-blog/releases/latest`;

function getCurrentVersion() {
    try {
        const packageJsonPath = path.resolve(__dirname, 'package.json');
        const packageJsonRaw = fs.readFileSync(packageJsonPath, 'utf8');
        const packageJson = JSON.parse(packageJsonRaw);
        return packageJson.version || '1.0.0';
    } catch (error) {
        console.error(colors.red('error btw'), error.message);
        return '1.0.0';
    }
}

function isNewerVersion(oldVer, newVer) {
    if (!oldVer || !newVer) return false;
    const cleanOld = String(oldVer).replace(/^v/, '');
    const cleanNew = String(newVer).replace(/^v/, '');
    const a = cleanOld.split('.').map(Number);
    const b = cleanNew.split('.').map(Number);
    if (a.some(isNaN) || b.some(isNaN)) return false;
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
        const numA = a[i] || 0;
        const numB = b[i] || 0;
        if (numB > numA) return true;
        if (numB < numA) return false;
    }
    return false;
}

function getLatestVersionFromGitHub() {
    return new Promise((resolve, reject) => {
        https.get(GITHUB_API, { headers: { 'User-Agent': 'Node.js' } }, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => {
                if (!data || data.trim() === "") {
                    return resolve(null);
                }
                try {
                    const latestRelease = JSON.parse(data);
                    if (latestRelease && (latestRelease.tag_name || latestRelease.name)) {
                        resolve(latestRelease.tag_name || latestRelease.name);
                    } else {
                        resolve(null);
                    }
                } catch (error) {
                    reject(error);
                }
            });
        }).on('error', (error) => {
            reject(error);
        });
    });
}

async function updateApp() {
    console.log(colors.yellow('\ncheck...'));
    try {
        const currentVersion = getCurrentVersion();
        const latestVersion = await getLatestVersionFromGitHub();
        if (!latestVersion) {
            console.log(colors.red('opps'));
            return false;
        }
        console.log(colors.blue(`actual version ${currentVersion}`));
        console.log(colors.blue(`ultimate version ${latestVersion}`));

        if (isNewerVersion(currentVersion, latestVersion)) {
            console.log(colors.green('\nI have a new update'));
            console.log(colors.green(`updating from  ${currentVersion} to ${latestVersion}...`));
            const git = simpleGit();
            await git.pull();
            console.log(colors.green('\ncomplete reboot and nor'));
            return true;
        } else {
            console.log(colors.green('\nPerfect have all updating :)'));
            return false;
        }
    } catch (error) {
        console.error(colors.red('error for check updates'), error.message);
        return false;
    }
}

module.exports = {
    updateApp,
    getCurrentVersion,
    getLatestVersionFromGitHub,
};
