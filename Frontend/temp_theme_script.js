const fs = require('fs');
const path = require('path');

const dir = './src/Pages';

function fixTheme(filePath) {
    if (filePath.includes('LandingPage')) return;
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Theme mapping
    content = content.replace(/#2d2d2d/g, 'var(--surface-color)');
    content = content.replace(/#3BB4A1/g, 'var(--primary)');
    content = content.replace(/#3bb4a1/g, 'var(--primary)');
    content = content.replace(/#028477/g, 'var(--primary)');
    content = content.replace(/#013e38/g, 'var(--bg-color)');
    content = content.replace(/#fbf1a4/g, 'var(--primary)');
    content = content.replace(/#f56664/g, 'var(--warm-pop)');
    content = content.replace(/#fcaaa8/g, 'var(--primary)');
    content = content.replace(/#f2f2f2/g, 'var(--glass-bg)');
    content = content.replace(/#00211e/g, 'var(--bg-color)');
    content = content.replace(/lightgrey/g, 'rgba(255,255,255,0.05)');
    
    content = content.replace(/fontFamily: "Oswald"/g, 'fontFamily: "var(--font-hero)"');
    content = content.replace(/fontFamily: "Josefin Sans, sans-serif"/g, 'fontFamily: "var(--font-hero)"');
    content = content.replace(/fontFamily: "Montserrat"/g, 'fontFamily: "var(--font-body)"');
    
    // Add page-container if applicable
    content = content.replace(/<div className="discover-page">/g, '<div className="discover-page page-container">');
    
    fs.writeFileSync(filePath, content);
}

function traverse(currentDir) {
    const files = fs.readdirSync(currentDir);
    for (const file of files) {
        const fullPath = path.join(currentDir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            traverse(fullPath);
        } else if (fullPath.endsWith('.jsx') || fullPath.endsWith('.css')) {
            fixTheme(fullPath);
            console.log("Fixed", fullPath);
        }
    }
}

traverse(dir);
