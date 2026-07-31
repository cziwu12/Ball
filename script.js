const canvas = document.getElementById('myCanvas');
const ctx = canvas.getContext('2d');

class ball {
    constructor(radius, startx, starty, color="#ffffff") {
        this.radius = radius;
        this.startx = startx;
        this.starty = starty - radius;
        this.color = color;
    }

    draw(ctx) {
        ctx.beginPath();
        ctx.arc(this.startx, this.starty, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.closePath();
    }
};

class text {
    constructor(tText, tfont, tsize, tType, tX, tY, tcolor="#ffffff", tshadow=false, tshadowX, tshadowY) {
        this.tText = tText;
        this.tfont = tfont;
        this.tsize = tsize;
        this.tType =tType;
        this.tX = tX;
        this.tY = tY;
        this.tcolor = tcolor;
        this.tshadow = tshadow;
        this.tshadowX = tshadowX;
        this.tshadowY = tshadowY;
    }

    draw(ctx) {
        if (this.tshadow) {
            ctx.font = `${this.tType} ${this.tsize} ${this.tfont}`;
            ctx.fillStyle = "rgb(26,25,25)"
            ctx.fillText(this.tText, this.tshadowX, this.tshadowY);
        }
        ctx.font = `${this.tType} ${this.tsize} ${this.tfont}`;
        ctx.fillStyle = this.tcolor;
        ctx.fillText(this.tText, this.tX, this.tY);
    }
};

function repeating_gradient(startX, startY, width, height, pattern) {
    ctx.beginPath();
    ctx.rect(startX, startY, width, height);
    console.log(startX, startY, width, height);

    ctx.shadowColor = 'rgb(26, 25, 25)';
    ctx.shadowOffsetX = 5;
    ctx.shadowOffsetY = 5;

    let currentX = 0;
    let last_pixel_x = 0;

    while (currentX < width) {
        for (let p of pattern) {
            let sliceWidth = p.end - p.start;
            if (currentX + sliceWidth > width) {
                sliceWidth = width - currentX;
            }
            
            ctx.fillStyle = p.color;
            ctx.fillRect(startX + currentX, startY, sliceWidth, height);
            
            currentX += sliceWidth;
            if (currentX >= width) break;
        }
    }

    ctx.shadowColor = 'transparent';
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
};

function normalizeVector(vector, magnitude) {
    normalized_vector =  [(vector[0] / magnitude), (vector[1] / magnitude), (vector[2] / magnitude)];
    return normalized_vector;
};
// "white"; "lightgray"; "rgb(110, 110, 110)"; "rgb(62, 62, 62)";
function shade3dBall(ctx, cx, cy, r, pixelSize){
    const lightPosition = [60, -70, 50];

    const bayer4x4 = [
        [0.0/16,  8.0/16,  2.0/16, 10.0/16],
        [12.0/16, 4.0/16, 14.0/16,  6.0/16],
        [3.0/16, 11.0/16,  1.0/16,  9.0/16],
        [15.0/16, 7.0/16, 13.0/16,  5.0/16]
    ];

    const lightMagnitude = Math.sqrt(lightPosition[0]**2 + lightPosition[1]**2 + lightPosition[2]**2 );
    const lightDir = normalizeVector(lightPosition, lightMagnitude); 

    const ditherSpread = 0.3;

    for (let y = -r-4; y <= r; y += pixelSize) {
        for (let x = -r-2; x <= r+2; x += pixelSize) {
            let check, brightness, ditherBrightness;

            screenX = Math.floor(cy + x / pixelSize);
            screenY = Math.floor((cy - r) + y / pixelSize);

            const bayerX = ((screenX % 4) + 4) % 4;
            const bayerY = ((screenY % 4) + 4) % 4;

            const ditherValue = (bayer4x4[bayerY][bayerX] - 0.5) * ditherSpread;

            const d2 = x*x + y*y;
            
            if (d2 > (r*r + 340)) {
                continue;
            } else if (d2 > r*r) {
                check = false;
                const d = Math.sqrt(d2);
                const px = x * r / d;
                const py = y * r / d;
                const pz = Math.sqrt(Math.max(0, r*r - px*px - py*py));
                const outline_vector = normalizeVector([px, py, pz], r);
                brightness = (outline_vector[0] * lightDir[0]) + (outline_vector[1] * lightDir[1]) + (outline_vector[2] * lightDir[2]);
            } else {
                check = true;
                const z = Math.sqrt(r*r - x*x - y*y);
                const surface_vector = normalizeVector([x, y, z], r);
                brightness = (surface_vector[0] * lightDir[0]) + (surface_vector[1] * lightDir[1]) + (surface_vector[2] * lightDir[2]);
            }
            ditherBrightness = brightness + ditherValue;

            let shade;
            if (!check) { 
                if (ditherBrightness >= 0.6) { 
                    shade = "white"; 
                } else if (ditherBrightness >= 0.1) {
                    shade = "lightgray"; 
                } else if (ditherBrightness >= -0.2) { 
                    shade = "rgb(110, 110, 110)"; 
                } else { 
                    shade = "rgb(62, 62, 62)"; 
                }; 
            } else { 
                if (ditherBrightness >= 0.45) { 
                    shade = "white"; 
                } else if (ditherBrightness >= 0.05) {
                    shade = "lightgray"; 
                } else if (ditherBrightness >= -0.3) { 
                    shade = "rgb(110, 110, 110)"; 
                } else { 
                    shade = "rgb(62, 62, 62)"; } 
            };
            ctx.fillStyle = shade;
            ctx.fillRect(cx + x, (cy-r) + y, pixelSize, pixelSize);

        }
    }
}

shade3dBall(ctx, 100, innerHeight, 60, 2);

const circle = new ball(60, 600, innerHeight);
const title = new text("Ball", "serif", "160px", "bold", 20, 130, "#ffffff",true, 25, 135);

const topGlitchBar = [
  { color: 'white', start: 0, end: 20 },
  { color: 'yellow', start: 20, end: 40 },
  { color: 'cyan', start: 40, end: 60 },
  { color: 'lime', start: 60, end: 80 },
  { color: 'magenta', start: 80, end: 100 },
  { color: 'red', start: 100, end: 120 },
  { color: 'rgb(76,0,255)', start: 120, end: 140 },
  { color: 'black', start: 140, end: 142 }
];

const bottomGlitchBar = [
  { color: 'rgb(55, 7, 169)', start: 0, end: 13 },
  { color: 'black', start: 13, end: 33 },
  { color: 'rgb(248, 3, 223)', start: 33, end: 53 },
  { color: 'rgb(250, 250, 2)', start: 53, end: 73 },
  { color: 'rgb(0, 247, 255)', start: 73, end: 93 },
  { color: 'black', start: 93, end: 113 },
  { color: 'white', start: 113, end: 133 }
];

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

circle.draw(ctx);
title.draw(ctx);


repeating_gradient(20, 150, 300, 15, topGlitchBar);
repeating_gradient(20, 165, 300, 7, bottomGlitchBar);

shade3dBall(ctx, 100, innerHeight, 60, 2);

