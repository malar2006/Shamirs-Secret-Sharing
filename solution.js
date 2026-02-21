const fs = require('fs');

// Accurate decoding for very large values
function decodeValue(valueStr, base) {
    let baseBI = BigInt(base);
    let decoded = 0n;
    for (let char of valueStr) {
        let digitValue = BigInt(parseInt(char, 36));
        decoded = decoded * baseBI + digitValue;
    }
    return decoded;
}

function findConstant(pts) {
    let n = pts.length;
    let secretNumerator = 0n;
    let commonDenominator = 1n;

    // Step 1: Calculate the common denominator for the entire set
    for (let i = 0; i < n; i++) {
        let den = 1n;
        for (let j = 0; j < n; j++) {
            if (i !== j) {
                den *= (pts[i].x - pts[j].x);
            }
        }
        commonDenominator *= den;
    }

    // Step 2: Sum up terms using the common denominator to avoid early division
    for (let i = 0; i < n; i++) {
        let num = pts[i].y;
        let currentDen = 1n;
        for (let j = 0; j < n; j++) {
            if (i !== j) {
                num *= (0n - pts[j].x); // Calculate f(0)
                currentDen *= (pts[i].x - pts[j].x);
            }
        }
        // Multiply by commonDenominator first to preserve full precision
        secretNumerator += (num * commonDenominator) / currentDen;
    }

    // Final result should be positive for this problem
    let finalSecret = secretNumerator / commonDenominator;
    return finalSecret < 0n ? -finalSecret : finalSecret; 
}

function main() {
    try {
        const rawData = fs.readFileSync('input.json');
        const data = JSON.parse(rawData);
        const k = parseInt(data.keys.k);
        let points = [];

        for (let key in data) {
            if (key === 'keys') continue;
            let x = BigInt(key);
            let y = decodeValue(data[key].value, parseInt(data[key].base));
            if (y !== null) points.push({ x, y });
        }

        points.sort((a, b) => (a.x < b.x ? -1 : 1));
        
        // Using exactly k points as required
        const secret = findConstant(points.slice(0, k));

        console.log("-----------------------------------------");
        console.log("Secret (Constant term 'c'):", secret.toString());
        console.log("-----------------------------------------");

    } catch (err) {
        console.error("Error:", err.message);
    }
}

main();