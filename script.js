const canvas = document.getElementById('myCanvas');
const ctx = canvas.getContext('2d');

class ball { 
    constructor(r, startx, starty, dx, dy, color="#ffffff") {
        this.r = r;
        this.startx = startx;
        this.starty = starty - r;
        this.dx = dx; 
        this.dy = dy; 
        this.color = color;
        this.prevX = startx;
        this.prevY = starty - r;
    }

    draw(ctx, dx, dy) {
        const clearSize = this.r * 2 + 2; 
        //ctx.clearRect(this.prevX - this.r - 1, this.prevY - this.r - 1, clearSize, clearSize);

        ctx.globalCompositeOperation = 'destination-out';
        
        ctx.beginPath();
        ctx.arc(this.prevX, this.prevY, this.r, 0, Math.PI * 2);
        ctx.closePath();

        ctx.globalCompositeOperation = 'source-over';

        if (this.startx + dx > canvas.width - this.r || this.startx + dx < this.r) {
            this.dx = -this.dx;
        };
        
        if (this.starty + dy > canvas.height - this.r || this.starty + dy < this.r) {
            this.dy = -this.dy;
        };

        this.startx += this.dx;
        this.starty += this.dy;

        ctx.beginPath();
        ctx.arc(this.startx, this.starty, this.r, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.closePath();

        this.prevX = this.startx;
        this.prevY = this.starty;

    }

    shade(ctx, pixelSize, lightpos){
        const lightPosition = lightpos;

        const bayer4x4 = [
            [0.0/16,  8.0/16,  2.0/16, 10.0/16],
            [12.0/16, 4.0/16, 14.0/16,  6.0/16],
            [3.0/16, 11.0/16,  1.0/16,  9.0/16],
            [15.0/16, 7.0/16, 13.0/16,  5.0/16]
        ];

        const ditherSpread = 0.4;

        for (let y = -(this.r)-4; y <= (this.r); y += pixelSize) {
            for (let x = -(this.r)-2; x <= (this.r)+2; x += pixelSize) {
                let check, brightness, ditherBrightness;

                screenX = Math.floor(this.startx + x / pixelSize);
                screenY = Math.floor(this.starty + y / pixelSize);

                const bayerX = ((screenX % 4) + 4) % 4;
                const bayerY = ((screenY % 4) + 4) % 4;

                const ditherValue = (bayer4x4[bayerY][bayerX] - 0.5) * ditherSpread;

                const d2 = x*x + y*y;
                
                if (d2 > ((this.r)*(this.r) + 340)) {
                    continue;
                } else if (d2 > (this.r)*(this.r)) {
                    check = false;
                    const d = Math.sqrt(d2);
                    const px = x * (this.r) / d;
                    const py = y * (this.r) / d;
                    const pz = Math.sqrt(Math.max(0, (this.r)*(this.r) - px*px - py*py));
                    const outline_vector = normalizeVector([px, py, pz], this.r);
                    const worldX = this.startx + px;
                    const worldY = this.starty + py;
                    const worldZ = pz;
                    const lightVector = [
                        lightPosition[0] - worldX,
                        lightPosition[1] - worldY,
                        lightPosition[2] - worldZ
                    ];
                    const lightMagnitude = Math.sqrt(
                        lightVector[0]**2 +
                        lightVector[1]**2 +
                        lightVector[2]**2
                    );
                    const lightDir = normalizeVector(lightVector, lightMagnitude); 
                    brightness = (outline_vector[0] * lightDir[0]) + (outline_vector[1] * lightDir[1]) + (outline_vector[2] * lightDir[2]);
                } else {
                    check = true;
                    const z = Math.sqrt((this.r)*(this.r) - x*x - y*y);
                    const surface_vector = normalizeVector([x, y, z], this.r);
                    const worldX = this.startx + x;
                    const worldY = this.starty + y;
                    const worldZ = z;
                    const lightVector = [
                        lightPosition[0] - worldX,
                        lightPosition[1] - worldY,
                        lightPosition[2] - worldZ
                    ];
                    const lightMagnitude = Math.sqrt(
                        lightVector[0]**2 +
                        lightVector[1]**2 +
                        lightVector[2]**2
                    );
                    const lightDir = normalizeVector(lightVector, lightMagnitude); 
                    brightness = (surface_vector[0] * lightDir[0]) + (surface_vector[1] * lightDir[1]) + (surface_vector[2] * lightDir[2]);
                }
                ditherBrightness = brightness + ditherValue;

                let shade;
                if (!check) { 
                    if (ditherBrightness >= 0.9) { 
                        shade = "white"; 
                    } else if (ditherBrightness >= 0.5) {
                        shade = "lightgray"; 
                    } else if (ditherBrightness >= 0) { 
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
                ctx.fillRect(this.startx + x, this.starty + y, pixelSize, pixelSize);

            }
        }
    }

    shadow(ctx, lightpos) {
        const d = Math.sqrt((lightpos[0] - this.startx)**2 + (lightpos[1] - this.starty)**2);
        console.log(`d = ${d}`)
        const theta = Math.atan2(lightpos[1] - this.starty, lightpos[0] - this.startx);
        const alpha = Math.asin(this.r / d)
        console.log(`theta = ${theta}`)

        const y1 = lightpos[1] - lightpos[0] * Math.tan(theta + alpha);
        const y2 = lightpos[1] - lightpos[0] * Math.tan(theta - alpha);
        console.log(`y1 = ${y1}, y2 = ${y2}`)
        console.log(`cc: ${Math.tan(theta + alpha)} hh: ${Math.tan(theta - alpha)}`)

        const a = Math.abs(y1 - y2) / 2;
        const b = (this.r * lightpos[0]) / Math.sqrt((lightpos[0] - this.startx)**2 - this.r**2);
        console.log(`a = ${a}, b = ${b}`)

        const area = Math.PI * a * b;
        console.log(area);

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

const lightpos = [innerWidth/2, -30, 250];
const title = new text("Ball", "serif", "160px", "bold", 20, 130, "#ffffff",true, 25, 135);
const ct_start = new text("click anywhere to start", "Arial", "20px", "", innerWidth/2, innerHeight - 50, "#e2e2e2", true, innerWidth/2 + 2, innerHeight-47);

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

function updateAni() {

}

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let canvasX = canvas.width / 2;
let canvasY = canvas.height - 60;
let dx = 2;
let dy = -2;

//circle1.shade(ctx, 2, lightpos);
//circle2.shade(ctx, 2, lightpos);
title.draw(ctx);
ct_start.draw(ctx)

repeating_gradient(20, 150, 300, 15, topGlitchBar);
repeating_gradient(20, 165, 300, 7, bottomGlitchBar);

function update() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    console.log(lightpos)

    title.draw(ctx);
    repeating_gradient(20, 150, 300, 15, topGlitchBar);
    repeating_gradient(20, 165, 300, 7, bottomGlitchBar);

    circle1.draw(ctx, dx, dy);
    circle1.shade(ctx, 2, lightpos);
    circle1.shadow(ctx, lightpos);

}

canvas.addEventListener("click", (event)=>{
    setInterval(update, 10);
})

function init() {
    const title = new text("Ball", "serif", "160px", "bold", 20, 130, "#ffffff",true, 25, 135);
    const ct_start = new text("click anywhere to start", "Arial", "20px", "", innerWidth/2, innerHeight - 50, "#e2e2e2", true, innerWidth/2 + 2, innerHeight-47);
    const lightpos = [innerWidth/2, -30, 250];

    const circle1 = new ball(60, 60, 120, 2, -2);
}

function animate() {
    requestAnimationFrame(animate);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    console.log(lightpos)

    title.draw(ctx);
    repeating_gradient(20, 150, 300, 15, topGlitchBar);
    repeating_gradient(20, 165, 300, 7, bottomGlitchBar);

    circle1.draw(ctx, dx, dy);
    circle1.shade(ctx, 2, lightpos);
    circle1.shadow(ctx, lightpos);
}

init();
canvas.addEventListener("click", (event)=>{
    animate();
});
